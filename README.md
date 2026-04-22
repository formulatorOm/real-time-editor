# Collabio

A real-time collaborative editor built with **React**, **Node.js**, **Socket.IO**, **Quill.js**, and **CodeMirror 6**.

## Features

- **Dual Mode Editor** - Switch between Rich Text and Code editing
- **Rich Text Editing** - Full formatting with Quill.js (headers, bold, lists, links, images)
- **Code Editing** - Syntax highlighting for JavaScript, Python, Java, C++, Rust
- **Real-time Collaboration** - All edits sync instantly across all users
- **Shareable Rooms** - Create a room and share the ID with collaborators
- **Live Presence** - See who's in the room with color-coded avatars
- **In-room Chat** - Message collaborators without leaving the editor
- **Responsive Design** - Works on desktop and mobile devices

## Project Structure

```
realtime-code-editor/
├── client/          # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Chat.js / Chat.css
│       │   ├── CodeEditor.js / CodeEditor.css
│       │   └── Sidebar.js / Sidebar.css
│       ├── pages/
│       │   ├── Home.js / Home.css
│       │   └── Editor.js / Editor.css
│       ├── socket.js
│       ├── App.js
│       └── index.js
└── server/          # Node.js + Socket.IO backend
    ├── index.js
    └── package.json
```

## Getting Started

### Prerequisites
- Node.js 16+
- npm

### 1. Start the Server

```bash
cd server
npm install
npm run dev        # development (nodemon)
# or
npm start          # production
```

Server runs on **http://localhost:5000**

### 2. Start the Client

```bash
cd client
npm install
npm start
```

Client runs on **http://localhost:3000**

### 3. Use it

1. Open http://localhost:3000
2. Enter your name and click **Create New Room**
3. Share the Room ID with a friend
4. They enter the Room ID + their name and click **Join Room**
5. Start coding together in real-time!

## Environment Variables

### Client (`client/.env`)
```
REACT_APP_SERVER_URL=http://localhost:5000
```

### Server (optional `server/.env`)
```
PORT=5000
```

## Socket Events

| Event | Direction | Description |
|---|---|---|
| `join-room` | client → server | Join a room with username |
| `room-state` | server → client | Initial code, language, clients |
| `user-joined` | server → client | Broadcast when user joins |
| `user-left` | server → client | Broadcast when user disconnects |
| `code-change` | client → server | Code edit by this client |
| `code-update` | server → client | Code update from another client |
| `language-change` | client → server | Language switched |
| `language-update` | server → client | Language changed by another client |
| `send-message` | client → server | Send chat message |
| `receive-message` | server → client | Receive chat message |

## Tech Stack

- **Frontend**: React 18, React Router v6, CodeMirror 6, Socket.IO Client, react-hot-toast
- **Backend**: Node.js, Express, Socket.IO, uuid
