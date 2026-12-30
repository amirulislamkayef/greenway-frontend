"use client";
import { useState } from "react";
import { MessageCircle, X, Send, Loader2, Leaf } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hi! I'm the greenWay AI Assistant. Ask me how plastic, paper, glass or metal is recycled, which waste we accept, or how pickup requests work." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setInput(""); setError("");
    const next = [...messages, { role: "user", text }];
    setMessages(next); setLoading(true);
    try {
      const data = await apiFetch("/api/ai/chat", { method: "POST", body: JSON.stringify({ message: text, history: next }) });
      setMessages([...next, { role: "assistant", text: data.reply }]);
    } catch (err) {
      setError(err.message || "The assistant is unavailable right now. Please try again.");
      setMessages([...next, { role: "assistant", text: "Sorry, I could not reach the AI service. You can still browse our Waste Categories and Services pages, or contact support@greenway.example." }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#15803D] px-4 py-3 font-semibold text-white shadow-lg hover:bg-[#14532D]" aria-label="Open greenWay AI Assistant">
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />} <span className="hidden text-sm sm:inline">greenWay AI</span>
      </button>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex h-[480px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-green-200 bg-white shadow-2xl sm:right-5">
          <div className="flex items-center gap-2 bg-[#14532D] px-4 py-3 text-white">
            <Leaf className="size-5" />
            <div><p className="text-sm font-semibold">greenWay AI Assistant</p><p className="text-xs text-green-200">Recycling &amp; pickup guidance</p></div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAF7] p-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#15803D] px-3 py-2 text-sm text-white" : "mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-green-100 bg-white px-3 py-2 text-sm text-gray-800"}>{m.text}</div>
            ))}
            {loading && <div className="flex items-center gap-2 text-sm text-gray-500"><Loader2 className="size-4 animate-spin" /> Thinking...</div>}
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-green-100 p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about recycling..." className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#15803D]" />
            <button disabled={loading || !input.trim()} className="rounded-lg bg-[#15803D] px-3 py-2 text-white disabled:opacity-50" aria-label="Send"><Send className="size-4" /></button>
          </form>
        </div>
      )}
    </>
  );
}
