import React from "react";
import "./Sidebar.css";

function Avatar({ username, color }) {
  return (
    <div
      className="avatar"
      style={{ background: color }}
      title={username}
    >
      {username?.[0]?.toUpperCase()}
    </div>
  );
}

export default function Sidebar({ clients, roomId, onCopyRoomId, onLeave, currentUser }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-bracket">&lt;</span>
        <span>Codolio</span>
        <span className="logo-bracket">/&gt;</span>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">Connected — {clients.length}</p>
        <div className="clients-list">
          {clients.map((client) => (
            <div className="client-item" key={client.socketId}>
              <Avatar username={client.username} color={client.color} />
              <span className="client-name">
                {client.username}
                {client.username === currentUser && (
                  <span className="you-tag"> (you)</span>
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-btn copy-btn" onClick={onCopyRoomId}>
           Copy  kar lo Room ID
        </button>
        <button className="sidebar-btn leave-btn" onClick={onLeave}>
           Leave kardo Room
        </button>
      </div>
    </aside>
  );
}
