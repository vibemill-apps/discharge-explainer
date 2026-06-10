"use client";

import { useState, useEffect, useRef } from "react";
import { systemPrompt, starterMessage } from "@/lib/data";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";

export default function Home() {
  const [messages, setMessages] = useState([starterMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const userMsg = input.trim();
    if (!userMsg || loading) return;
    setInput("");
    setError(null);

    const userMessage = { role: "user", content: userMsg };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("https://api.llm7.io/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            { role: "system", content: systemPrompt },
            ...newMessages.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!res.ok) throw new Error("API request failed");

      const data = await res.json();
      const replyContent = data.choices?.[0]?.message?.content;
      if (replyContent) {
        const assistantMessage = { role: "assistant", content: replyContent };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        throw new Error("Empty response");
      }
    } catch (err) {
      setError("Sorry, something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([starterMessage]);
    setError(null);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="flex items-center gap-4 px-6 py-4 border-b border-gray-200 bg-white">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
          🩺
        </div>
        <div>
          <h1 className="text-lg font-semibold text-gray-800">MedExplain</h1>
          <p className="text-sm text-gray-500">Your discharge document assistant</p>
        </div>
        <button
          onClick={clearChat}
          className="ml-auto text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Clear chat
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        {error && (
          <div className="text-center text-sm text-red-500 mt-2">{error}</div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your discharge papers..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-full px-5 py-2 text-sm font-medium transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
// good enough
// nudge
// good enough
// good enough
