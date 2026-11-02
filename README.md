# 🎓 UniTogether — "Watch Together" Web Application

<div align="center">

![UniTogether Logo](./images/Web%20site%20mainLogo.png)

**A real-time collaborative web platform for university students to study, stream, and connect together.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat&logo=socketdotio&logoColor=white)

</div>

---

## 📋 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Development Timeline](#-development-timeline)
- [Team](#-team)
- [License](#-license)

---

## 🧐 About the Project

**UniTogether** is a real-time web application designed for university students to **watch videos together**, **collaborate in study groups**, and **communicate** in a shared digital space — no matter where they are.

> 🗓 **Project Start:** November 03, 2025
> 🎯 **Target Completion:** November 22, 2025 *(3-Week Rapid Development Cycle)*

---

## ✨ Key Features

### 🔐 Authentication & Entry
- User **Login / Registration** system
- Option to **"Create a Room"** or **Join an existing room**

### 🖥 Room Layout & Media Selection
- Clean, **light-dark mode** toggle on a central video consumer with a sidebar
- YouTube, **YouTube link browsing**, screen sharing, and interactive games
- **Toast Panel**: A small movable box displaying everyone's video feed

### ⚡ Real-Time Synchronization Engine
- **Video Player**: Every user's click (play/pause/seek) broadcasts to all members instantly
- **Screen Sharing** via WebRTC
- **WebSockets** (`Socket.io`) for real-time event sync

### 💬 Group Member System
- Member **Profile Picture** display (Design mockups & complete HTML/CSS/JS)
- **Member List** panel
- **Admin Controls** for the room creator to manage members
- **Session Persistence** via `localStorage`

---

## 🛠 Tech Stack

| Layer      | Technology                       |
|------------|----------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript  |
| Backend    | Node.js, Express.js              |
| Database   | MongoDB (via Mongoose)           |
| Real-Time  | Socket.io (WebSockets)           |
| Env Config | dotenv                           |
| VCS        | Git & GitHub                     |
| Dev Tools  | Figma, VS Code, MongoDB Compass  |

---

## 📁 Project Structure

```
UniTogether/
├── backend/                    # Node.js + Express server
│   ├── config/                 # Database & app configuration
│   ├── controllers/            # Route handler logic
│   ├── models/                 # Mongoose data models
│   ├── routes/                 # API route definitions
│   ├── server.js               # Main server entry point
│   └── package.json
│
├── frontend/                   # Vanilla HTML/CSS/JS client
│   ├── assets/                 # Static assets (fonts, icons)
│   ├── css/
│   │   └── style.css           # Global styles
│   ├── js/
│   │   └── app.js              # Main client-side JS
│   └── index.html              # Main entry point
│
├── images/                     # Project logos & branding assets
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or later)
- [MongoDB](https://www.mongodb.com/) (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/UniTogether.git
cd UniTogether
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` folder (see [Environment Variables](#-environment-variables)):

```bash
cp .env.example .env
```

Start the backend server:

```bash
node server.js
```

The server will run at **http://localhost:5000** (or your configured port).

### 3. Open the Frontend

Simply open `frontend/index.html` in your browser, **or** serve it using a local server:

```bash
# Using VS Code Live Server extension, or:
npx serve frontend
```

---

## 🔐 Environment Variables

Create a `.env` file inside `backend/` with the following variables:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=mongodb://localhost:27017/unitogether

# (Future) JWT Secret
JWT_SECRET=your_super_secret_key_here
```

> ⚠️ **Never commit your `.env` file to Git!** It is already listed in `.gitignore`.

---

## 📅 Development Timeline

| Week | Focus Area | Key Deliverables |
|------|-----------|-----------------|
| **Week 1** (Nov 3–9) | Foundation & Auth | Project setup, Login/Register UI & backend, MongoDB connection, basic room creation |
| **Week 2** (Nov 10–16) | Core Features | Video sync engine (Socket.io), screen sharing (WebRTC), room layout, member list |
| **Week 3** (Nov 17–22) | Polish & Deployment | Admin controls, dark/light mode, final testing, bug fixes, deployment |

---

## 👥 Team

| Role | Responsibilities |
|------|----------------|
| **Frontend Developers** | HTML/CSS/JS UI, Figma mockups, complete page designs |
| **Backend Developers** | Express API, MongoDB models, Socket.io integration |
| **Full-Stack / Integration** | WebRTC, session management, testing & QA |

---

## 📄 License

This project is developed as part of a university Web Application Programming module.

---

<div align="center">
Made with ❤️ by the UniTogether Team
</div>
