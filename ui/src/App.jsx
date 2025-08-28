import { useState } from "react";
import ChatRoom from "./components/ChatRoom";

const App = () => {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);

  const joinRoom = () => {
    if (username.trim() && room.trim()) {
      setJoined(true);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      {!joined ? (
        <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
          <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">
            Join Chat Room
          </h2>

     
          <input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

         
          <input
            type="text"
            placeholder="Enter Room"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="w-full px-4 py-2 mb-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

         
          <button
            onClick={joinRoom}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition duration-300"
          >
            Join Room
          </button>
        </div>
      ) : (
        <ChatRoom username={username} room={room}/>
      )}
    </div>
  );
};


export default App
