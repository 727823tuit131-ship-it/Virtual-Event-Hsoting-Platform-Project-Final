// src/pages/LiveSession.jsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LiveSession() {
  const [messages, setMessages] = useState(["Welcome to the session!"]);

  const sendMessage = (msg) => {
    setMessages((prev) => [...prev, msg]);
  };

  return (
    <div className="grid grid-cols-3 h-screen">
      {/* Stream Section */}
      <div className="col-span-2 flex flex-col bg-black text-white items-center justify-center">
        <h1 className="text-2xl font-bold">🔴 Live Stream</h1>
        <p className="text-gray-300">[Video player placeholder]</p>
      </div>

      {/* Engagement Section */}
      <div className="col-span-1 flex flex-col border-l p-4">
        <h2 className="text-xl font-bold mb-2">Live Chat</h2>
        <div className="flex-1 overflow-y-auto bg-gray-50 p-2 rounded-md">
          {messages.map((m, i) => (
            <p key={i} className="text-sm mb-1">{m}</p>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <Input
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage(e.target.value);
            }}
          />
          <Button onClick={() => sendMessage("👍 Reaction")}>👍</Button>
        </div>
      </div>
    </div>
  );
}
