
"use client";

import { useState } from "react";

export default function BattleChat({ moves = [] }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Hello! 👋 I'm Battle AI. Ask me anything about the game moves and winning rules!",
    },
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((previous) => [
      ...previous,
      { role: "user", text: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/game/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          moves,
          history: messages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          text: data.reply || "Sorry, I couldn't generate a response.",
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          text: `Sorry! ${error.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Chat Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-3xl shadow-xl shadow-orange-500/30 transition hover:scale-110"
          aria-label="Open Battle AI"
        >
          🤖
        </button>
      )}

      {/* Chat Window */}
      {open && (
        <div className="flex h-[500px] w-[min(360px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-orange-500 to-red-600 p-4">
            <div>
              <h3 className="font-bold text-white">
                🤖 Battle AI
              </h3>
              <p className="text-xs text-white/80">
                Your game assistant
              </p>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="text-2xl text-white hover:text-slate-200"
              aria-label="Close chat"
            >
              ×
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm ${
                    item.role === "user"
                      ? "rounded-br-sm bg-orange-500 text-white"
                      : "rounded-bl-sm bg-slate-800 text-slate-200"
                  }`}
                >
                  {item.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="w-fit rounded-xl bg-slate-800 px-4 py-3 text-sm text-slate-400">
                AI is thinking...
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={sendMessage}
            className="flex gap-2 border-t border-white/10 p-3"
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask something..."
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-800 px-3 py-3 text-sm text-white outline-none focus:border-orange-400"
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-xl bg-orange-500 px-4 font-bold text-white transition hover:bg-orange-600 disabled:opacity-40"
            >
              ➤
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
