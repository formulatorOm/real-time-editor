import React, { useState, useEffect, useRef } from "react";
import "./Chat.css";

export default function Chat({ messages, onSend, onClose, currentUser, socketId }) {
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setInput("");
  };

  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span> Chat</span>
        <button className="chat-close" onClick={onClose}>✕</button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-empty">No messages yet. Say hi! </p>
        )}
        {messages.map((msg, idx) => {
          const isOwn = msg.socketId === socketId;
          return (
            <div
              key={idx}
              className={`chat-message ${isOwn ? "own" : "other"}`}
            >
              {!isOwn && (
                <div className="msg-author" style={{ color: msg.color }}>
                  {msg.username}
                </div>
              )}
              <div className="msg-bubble">{msg.message}</div>
              <div className="msg-time">{formatTime(msg.timestamp)}</div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          className="chat-input"
        />
      </div>
    </div>
  );
}
