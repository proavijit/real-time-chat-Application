import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import PropTypes from "prop-types";
import { TypingIndicator } from "@chatscope/chat-ui-kit-react";
import "@chatscope/chat-ui-kit-styles/dist/default/styles.min.css";

const socket = io.connect("http://localhost:3001");

const ChatRoom = ({ username, room }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [typingUsers, setTypingUsers] = useState([]); // multiple users typing
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Join room
    socket.emit("join_room", room);

    // Receive messages
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // Typing indicator
    socket.on("user_typing", (user) => {
      if (user !== username) {
        setTypingUsers((prev) => [...new Set([...prev, user])]);

        setTimeout(() => {
          setTypingUsers((prev) => prev.filter((u) => u !== user));
        }, 2000); // show typing for 2 sec
      }
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
    };
  }, [room, username]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;

    const msgData = {
      id: Date.now(),
      room,
      author: username,
      messages: newMessage,
      time:
        new Date(Date.now()).getHours() +
        ":" +
        String(new Date(Date.now()).getMinutes()).padStart(2, "0"),
    };

    socket.emit("send_message", msgData);
    setMessages((prev) => [...prev, msgData]);
    setNewMessage("");
  };

  const handleTyping = () => {
    socket.emit("typing", { username, room });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white py-4 px-6 text-lg font-semibold shadow-md flex justify-between items-center">
        <span>Room: {room}</span>
        <span className="text-sm opacity-80">{username}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-3 rounded-xl max-w-xs break-words ${
              msg.author === username
                ? "bg-indigo-500 text-white ml-auto shadow-md"
                : "bg-white text-gray-800 mr-auto shadow-sm"
            }`}
          >
            {msg.author !== username && (
              <div className="text-sm font-semibold text-indigo-600 mb-1">
                {msg.author}
              </div>
            )}
            <div className="text-sm">{msg.messages}</div>
            <div className="text-xs text-right opacity-60 mt-1">{msg.time}</div>
          </div>
        ))}
        <div ref={messagesEndRef}></div>
      </div>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="px-6 mb-2">
          <TypingIndicator
            content={typingUsers.join(", ") + " is typing..."}
          />
        </div>
      )}

      {/* Input Box */}
      <div className="p-4 bg-white border-t flex items-center space-x-3 shadow-inner">
        <input
          type="text"
          value={newMessage}
          placeholder="Type a message..."
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={sendMessage}
          className="bg-indigo-500 text-white px-6 py-2 rounded-full hover:bg-indigo-600 transition font-medium"
        >
          Send
        </button>
      </div>
    </div>
  );
};

ChatRoom.propTypes = {
  username: PropTypes.string.isRequired,
  room: PropTypes.string.isRequired,
};

export default ChatRoom;
