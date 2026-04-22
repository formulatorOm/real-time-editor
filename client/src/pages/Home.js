import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { v4 as uuidv4 } from "uuid";
import "./Home.css";

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  const createRoom = async () => {
    if (!username.trim()) {
      toast.error("Please enter a username");
      return;
    }
    try {
      const res = await axios.post("/api/rooms");
      const { roomId: newRoomId } = res.data;
      toast.success("Room created!");
      navigate(`/editor/${newRoomId}`, { state: { username: username.trim() } });
    } catch {
      // Fallback: generate client-side if server not available
      const newRoomId = uuidv4().slice(0, 8);
      navigate(`/editor/${newRoomId}`, { state: { username: username.trim() } });
    }
  };

  const joinRoom = async () => {
    if (!roomId.trim()) {
      toast.error("Please enter a Room ID");
      return;
    }
    if (!username.trim()) {
      toast.error("Please enter a username");
      return;
    }
    navigate(`/editor/${roomId.trim()}`, {
      state: { username: username.trim() },
    });
  };

  return (
    <div className="home">
      <div className="home-card">
        <div className="home-logo">
          <span className="logo-bracket">&lt;</span>
          <span className="logo-text">CodeSync</span>
          <span className="logo-bracket">/&gt;</span>
        </div>
        <p className="home-subtitle">
          Real-time collaborative code editor. Share code, write together.
        </p>

        <div className="home-form">
          <div className="form-group">
            <label>Your Name</label>
            <input
              type="text"
              placeholder="Enter your name..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            />
          </div>

          <div className="form-group">
            <label>Room ID</label>
            <input
              type="text"
              placeholder="Enter room ID to join..."
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            />
          </div>

          <button className="btn btn-primary" onClick={joinRoom}>
            Join Room
          </button>

          <div className="divider">
            <span>or</span>
          </div>

          <button className="btn btn-secondary" onClick={createRoom}>
            Create New Room
          </button>
        </div>
      </div>
    </div>
  );
}
