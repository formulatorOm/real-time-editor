const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// roomId -> { code, language, text, editorMode, clients: Map<socketId, { username, color }> }
const rooms = new Map();

const COLORS = [
  "#e74c3c", "#3498db", "#2ecc71", "#f39c12",
  "#9b59b6", "#1abc9c", "#e67e22", "#34495e",
];

function getColorForIndex(idx) {
  return COLORS[idx % COLORS.length];
}

// REST: create a new room
app.post("/api/rooms", (req, res) => {
  const roomId = uuidv4().slice(0, 8);
  rooms.set(roomId, {
    code: "// Start coding here...\n",
    language: "javascript",
    text: "<p>Start writing your rich text here...</p>",
    editorMode: "text",
    clients: new Map(),
  });
  res.json({ roomId });
});

// REST: check if room exists
app.get("/api/rooms/:roomId", (req, res) => {
  const { roomId } = req.params;
  if (rooms.has(roomId)) {
    const room = rooms.get(roomId);
    res.json({
      exists: true,
      language: room.language,
      clientCount: room.clients.size,
    });
  } else {
    res.json({ exists: false });
  }
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Join a room
  socket.on("join-room", ({ roomId, username }) => {
    // Create room if not exists
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        code: "// Start coding here...\n",
        language: "javascript",
        text: "<p>Start writing your rich text here...</p>",
        editorMode: "text",
        clients: new Map(),
      });
    }

    const room = rooms.get(roomId);
    const colorIndex = room.clients.size;
    const color = getColorForIndex(colorIndex);

    room.clients.set(socket.id, { username, color });
    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.username = username;

    // Send current state to the joining client
    socket.emit("room-state", {
      code: room.code,
      language: room.language,
      text: room.text,
      editorMode: room.editorMode,
      clients: Array.from(room.clients.entries()).map(([id, info]) => ({
        socketId: id,
        ...info,
      })),
    });

    // Notify others in the room
    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      username,
      color,
    });

    console.log(`${username} joined room ${roomId}`);
  });

  // Code change from a client
  socket.on("code-change", ({ roomId, code }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).code = code;
    }
    socket.to(roomId).emit("code-update", { code });
  });

  // Text change from a client
  socket.on("text-change", ({ roomId, text }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).text = text;
    }
    socket.to(roomId).emit("text-update", { text });
  });

  // Editor mode change
  socket.on("editor-mode-change", ({ roomId, editorMode }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).editorMode = editorMode;
    }
    socket.to(roomId).emit("editor-mode-update", { editorMode });
  });

  // Language change
  socket.on("language-change", ({ roomId, language }) => {
    if (rooms.has(roomId)) {
      rooms.get(roomId).language = language;
    }
    socket.to(roomId).emit("language-update", { language });
  });

  // Cursor position broadcast
  socket.on("cursor-change", ({ roomId, cursor }) => {
    const room = rooms.get(roomId);
    if (!room) return;
    const client = room.clients.get(socket.id);
    socket.to(roomId).emit("cursor-update", {
      socketId: socket.id,
      username: client?.username,
      color: client?.color,
      cursor,
    });
  });

  // Chat message
  socket.on("send-message", ({ roomId, message }) => {
    const room = rooms.get(roomId);
    if (!room) return;
    const client = room.clients.get(socket.id);
    const payload = {
      socketId: socket.id,
      username: client?.username,
      color: client?.color,
      message,
      timestamp: new Date().toISOString(),
    };
    io.to(roomId).emit("receive-message", payload);
  });

  // Disconnect
  socket.on("disconnect", () => {
    const { roomId, username } = socket.data;
    if (roomId && rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.clients.delete(socket.id);
      io.to(roomId).emit("user-left", {
        socketId: socket.id,
        username,
      });
      // Clean up empty rooms
      if (room.clients.size === 0) {
        rooms.delete(roomId);
        console.log(`Room ${roomId} deleted (empty)`);
      }
    }
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
