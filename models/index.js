/**
 * Watch Together - MongoDB architecture (Mongoose)
 *
 * Collections:
 *   users        - registered accounts (email/password, Google, Facebook)
 *   rooms        - room settings, permissions, current media + playback state
 *   roommembers  - who is in / has been in a room (registered users AND guests)
 *   messages     - chat history (auto-expires via TTL)
 *   playlists    - queued media items per room
 *
 * Install:  npm i mongoose bcryptjs
 * Usage:    const { User, Room, RoomMember, Message, Playlist } = require('./models');
 */
const mongoose = require('mongoose');
const crypto = require('crypto');
const { Schema, Types } = mongoose;

/* ------------------------------------------------------------------ */
/* USERS  (Component A: Authentication)                                */
/* ------------------------------------------------------------------ */
const userSchema = new Schema(
  {
    displayName: { type: String, required: true, trim: true, maxlength: 40 },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      // sparse unique: lets OAuth users without an email coexist
      unique: true,
      sparse: true,
    },
    // Null for OAuth-only accounts. Store a bcrypt hash, never plain text.
    passwordHash: { type: String, select: false },
    avatarUrl: { type: String, default: '' },

    // One entry per linked login provider
    providers: [
      {
        _id: false,
        name: { type: String, enum: ['google', 'facebook', 'apple'], required: true },
        providerId: { type: String, required: true },
      },
    ],

    // Refresh-token store so logins can be revoked (hash the token before saving)
    refreshTokens: [
      {
        _id: false,
        tokenHash: { type: String, required: true },
        expiresAt: { type: Date, required: true },
        userAgent: String,
      },
    ],

    lastSeenAt: Date,
  },
  { timestamps: true }
);
// Fast OAuth lookup: "find user by provider + providerId"
userSchema.index({ 'providers.name': 1, 'providers.providerId': 1 }, { unique: true, sparse: true });
// Auto-clean expired refresh tokens is done in app code; keep array small (<10).

/* ------------------------------------------------------------------ */
/* ROOMS  (Components B, C, E)                                         */
/* ------------------------------------------------------------------ */
const permissionFlags = {
  canChat: { type: Boolean, default: true },
  canUseWebcam: { type: Boolean, default: true },
  canChangeContent: { type: Boolean, default: false }, // change video / source
  canControlPlayback: { type: Boolean, default: true }, // play / pause / seek
  canEditPlaylist: { type: Boolean, default: false },
};

const roomSchema = new Schema(
  {
    // Short code used in the shareable URL: https://app.com/room/a1b2c3d4
    code: {
      type: String,
      unique: true,
      index: true,
      default: () => crypto.randomBytes(4).toString('hex'),
    },
    name: { type: String, default: 'Untitled Room', trim: true, maxlength: 60 },

    // Room owner (must be a registered user; guests can join but not own rooms)
    owner: { type: Types.ObjectId, ref: 'User', required: true, index: true },

    isPrivate: { type: Boolean, default: false },
    passwordHash: { type: String, select: false }, // optional room password
    maxMembers: { type: Number, default: 20, min: 2, max: 50 },

    /** Permissions applied to everyone who is NOT the owner (Component E).
     *  Per-member overrides live in RoomMember.permissionOverrides. */
    defaultPermissions: permissionFlags,

    /** What is currently on the big screen (Media Picker, Component B) */
    media: {
      type: {
        type: String,
        enum: ['none', 'youtube', 'browser', 'screenshare', 'game'],
        default: 'none',
      },
      sourceId: String, // YouTube video ID, or game id
      url: String, // for the "web browsing" source
      title: String,
      sharerSocketUserId: { type: Types.ObjectId }, // who is screen sharing
    },

    /** Last known playback state (Component C).
     *  Hot updates should be held in memory / Socket.io and written here
     *  throttled (e.g. on pause, seek, source change, or every ~10s) so that
     *  late joiners can sync without hammering the database. */
    playback: {
      isPlaying: { type: Boolean, default: false },
      positionSec: { type: Number, default: 0 }, // position at `updatedAt`
      rate: { type: Number, default: 1 },
      updatedAt: { type: Date, default: Date.now },
      updatedBy: { type: Types.ObjectId },
    },

    isActive: { type: Boolean, default: true },
    // Rooms with no activity get deleted automatically after 7 days (TTL below)
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
roomSchema.index({ lastActivityAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

/* ------------------------------------------------------------------ */
/* ROOM MEMBERS  (Components D, E)                                     */
/* Separate collection so rooms stay small and per-user permission     */
/* overrides / presence can be updated without rewriting the room doc. */
/* ------------------------------------------------------------------ */
const roomMemberSchema = new Schema(
  {
    room: { type: Types.ObjectId, ref: 'Room', required: true },

    // Registered user OR guest (exactly one identity)
    user: { type: Types.ObjectId, ref: 'User' },
    guestId: { type: String }, // random id stored in the guest's localStorage
    displayName: { type: String, required: true, maxlength: 40 },
    avatarUrl: String,

    role: { type: String, enum: ['owner', 'moderator', 'member'], default: 'member' },

    /** Only set the flags that differ from room.defaultPermissions.
     *  Effective permission = override ?? room default (owner = always true). */
    permissionOverrides: {
      canChat: Boolean,
      canUseWebcam: Boolean,
      canChangeContent: Boolean,
      canControlPlayback: Boolean,
      canEditPlaylist: Boolean,
    },
    isBanned: { type: Boolean, default: false },

    // Presence (Component D) - socket layer updates these on connect/disconnect
    isOnline: { type: Boolean, default: false },
    socketId: String,
    isMuted: { type: Boolean, default: false },
    webcamOn: { type: Boolean, default: false },
    joinedAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
// A user (or guest) can only appear once per room
roomMemberSchema.index({ room: 1, user: 1 }, { unique: true, partialFilterExpression: { user: { $type: 'objectId' } } });
roomMemberSchema.index({ room: 1, guestId: 1 }, { unique: true, partialFilterExpression: { guestId: { $type: 'string' } } });
roomMemberSchema.index({ room: 1, isOnline: 1 }); // "who is online right now"
roomMemberSchema.pre('validate', function (next) {
  if (!this.user && !this.guestId) return next(new Error('Member needs a user or guestId'));
  next();
});

/** Helper: compute effective permissions for a member (use in Socket.io middleware) */
roomMemberSchema.methods.effectivePermissions = function (room) {
  if (this.role === 'owner') {
    return { canChat: true, canUseWebcam: true, canChangeContent: true, canControlPlayback: true, canEditPlaylist: true };
  }
  const base = room.defaultPermissions.toObject ? room.defaultPermissions.toObject() : room.defaultPermissions;
  const o = this.permissionOverrides || {};
  const out = {};
  for (const k of Object.keys(base)) out[k] = o[k] !== undefined && o[k] !== null ? o[k] : base[k];
  return out;
};

/* ------------------------------------------------------------------ */
/* MESSAGES  (Component B: chat)                                       */
/* ------------------------------------------------------------------ */
const messageSchema = new Schema({
  room: { type: Types.ObjectId, ref: 'Room', required: true },
  sender: { type: Types.ObjectId, ref: 'RoomMember', required: true },
  // Denormalised so history renders without joins
  senderName: { type: String, required: true },
  senderAvatar: String,
  text: { type: String, required: true, maxlength: 1000 },
  type: { type: String, enum: ['text', 'system'], default: 'text' }, // system = "X joined"
  createdAt: { type: Date, default: Date.now },
});
// Load latest N messages of a room quickly
messageSchema.index({ room: 1, createdAt: -1 });
// Chat history auto-deleted after 30 days (keeps DB small on free-tier hosting)
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

/* ------------------------------------------------------------------ */
/* PLAYLISTS  (Component E: "edit playlists")                          */
/* ------------------------------------------------------------------ */
const playlistSchema = new Schema(
  {
    room: { type: Types.ObjectId, ref: 'Room', required: true, unique: true }, // one queue per room
    items: [
      {
        type: { type: String, enum: ['youtube', 'web'], default: 'youtube' },
        sourceId: String, // YouTube video ID
        url: String,
        title: String,
        thumbnail: String,
        durationSec: Number,
        addedBy: { type: Types.ObjectId, ref: 'RoomMember' },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    currentIndex: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model('User', userSchema),
  Room: mongoose.model('Room', roomSchema),
  RoomMember: mongoose.model('RoomMember', roomMemberSchema),
  Message: mongoose.model('Message', messageSchema),
  Playlist: mongoose.model('Playlist', playlistSchema),
};
