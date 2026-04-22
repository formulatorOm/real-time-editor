import React, { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { initSocket } from "../socket";
import Sidebar from "../components/Sidebar";
import TextEditor from "../components/TextEditor";
import CodeEditor from "../components/CodeEditor";
import Chat from "../components/Chat";
import "./Editor.css";

export default function Editor() {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const username = location.state?.username;

  const socketRef = useRef(null);
  const [code, setCode] = useState("// Start coding here...\n");
  const [text, setText] = useState("<p>Start Karo.. logo ke sath likna </p>");
  const [editorMode, setEditorMode] = useState("text"); // 'text' or 'code'
  const [language, setLanguage] = useState("javascript");
  const [clients, setClients] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!username) {
      navigate("/");
      return;
    }

    const socket = initSocket();
    socketRef.current = socket;

    socket.emit("join-room", { roomId, username });

    socket.on("room-state", ({ code: roomCode, language: roomLang, clients: roomClients, text: roomText, editorMode: roomEditorMode }) => {
      setCode(roomCode || "// Start coding here...\n");
      setText(roomText || "<p>Start Karo.. logo ke sath likna </p>");
      setLanguage(roomLang);
      setEditorMode(roomEditorMode || "text");
      setClients(roomClients);
    });

    socket.on("user-joined", (newClient) => {
      setClients((prev) => [...prev, newClient]);
      toast.success(`${newClient.username} joined the room`);
    });

    socket.on("user-left", ({ socketId, username: leftUser }) => {
      setClients((prev) => prev.filter((c) => c.socketId !== socketId));
      toast(`${leftUser} left the room`, { icon: "👋" });
    });

    socket.on("code-update", ({ code: newCode }) => {
      setCode(newCode);
    });

    socket.on("text-update", ({ text: newText }) => {
      setText(newText);
    });

    socket.on("editor-mode-update", ({ editorMode: newMode }) => {
      setEditorMode(newMode);
    });

    socket.on("language-update", ({ language: newLang }) => {
      setLanguage(newLang);
    });

    socket.on("receive-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
      if (!chatOpen) {
        setUnreadCount((c) => c + 1);
      }
    });

    return () => {
      socket.off("room-state");
      socket.off("user-joined");
      socket.off("user-left");
      socket.off("code-update");
      socket.off("text-update");
      socket.off("editor-mode-update");
      socket.off("language-update");
      socket.off("receive-message");
      socket.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line
  }, [roomId, username]);

  const handleCodeChange = useCallback(
    (newCode) => {
      setCode(newCode);
      socketRef.current?.emit("code-change", { roomId, code: newCode });
    },
    [roomId]
  );

  const handleTextChange = useCallback(
    (newText) => {
      setText(newText);
      socketRef.current?.emit("text-change", { roomId, text: newText });
    },
    [roomId]
  );

  const handleEditorModeChange = (newMode) => {
    setEditorMode(newMode);
    socketRef.current?.emit("editor-mode-change", { roomId, editorMode: newMode });
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    socketRef.current?.emit("language-change", { roomId, language: newLang });
  };

  const handleSendMessage = (message) => {
    socketRef.current?.emit("send-message", { roomId, message });
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    toast.success("Room ID copied!");
  };

  const leaveRoom = () => {
    navigate("/");
  };

  const openChat = () => {
    setChatOpen(true);
    setUnreadCount(0);
  };

  return (
    <div className="editor-layout">
      <Sidebar
        clients={clients}
        roomId={roomId}
        onCopyRoomId={copyRoomId}
        onLeave={leaveRoom}
        currentUser={username}
      />

      <div className="editor-main">
        <div className="editor-toolbar">
          <div className="toolbar-left">
            <span className="room-badge">
              Room: <strong>{roomId}</strong>
            </span>
            <button className="toolbar-btn" onClick={copyRoomId}>
              Copy ID
            </button>
          </div>
          <div className="toolbar-center">
            <select
              className="mode-select"
              value={editorMode}
              onChange={(e) => handleEditorModeChange(e.target.value)}
            >
              <option value="text">Rich Text</option>
              <option value="code">Code</option>
            </select>
            {editorMode === "code" && (
              <select
                className="lang-select"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="rust">Rust</option>
              </select>
            )}
          </div>
          <div className="toolbar-right">
            <button
              className="toolbar-btn chat-btn"
              onClick={openChat}
            >
              {editorMode === "text" ? "Text Editor" : "Code Editor"}
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>
          </div>
        </div>

        {editorMode === "text" ? (
          <TextEditor
            text={text}
            onChange={handleTextChange}
          />
        ) : (
          <CodeEditor
            code={code}
            language={language}
            onChange={handleCodeChange}
          />
        )}
      </div>

      {chatOpen && (
        <Chat
          messages={messages}
          onSend={handleSendMessage}
          onClose={() => setChatOpen(false)}
          currentUser={username}
          socketId={socketRef.current?.id}
        />
      )}
    </div>
  );
}
