"use client";
import { useState } from "react";
import { Send, User, Bot, Paperclip, BrainCircuit, Quote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "bot";
  content: string;
  citations?: Array<{ id: string; text: string }>;
}

export function RAGChat() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: "1", 
      role: "bot", 
      content: "Jai Hind, Administrator. I am your Sangam Intelligence Copilot. How can I assist you with the sovereign database today?" 
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Mock response
    setTimeout(() => {
      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: "bot", 
        content: "Analysis complete. Based on the fused NCRB and OpenSource Intelligence, the activity in Sector 7 corresponds to a recurring seasonal pattern, however, the volume is 14% higher than expected. This correlates with the sentiment shifts observed in the Multilingual Dashboard.",
        citations: [
          { id: "S1", text: "NCRB 2024 Statistical Bulletin - Border Sector" },
          { id: "S2", text: "Social Intelligence Feed - Regional Pulse" }
        ]
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[700px] glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary-light">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold">Sangam Analyst Copilot</h3>
            <p className="text-[10px] text-emerald-500 uppercase font-bold tracking-widest flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Grounded in Sovereign Data
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] text-slate-400 font-bold border border-white/10 uppercase">
            Model: Claude 3.5 Sonnet
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-4 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
                  msg.role === "user" ? "bg-accent-saffron text-white" : "bg-primary text-white"
                }`}>
                  {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className="space-y-3">
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user" 
                      ? "bg-accent-saffron text-white shadow-lg shadow-accent-saffron/10" 
                      : "bg-white/5 border border-white/10 text-slate-200"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.citations && (
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map(cite => (
                        <div key={cite.id} className="flex items-center gap-1 px-2 py-1 bg-white/5 border border-white/5 rounded-lg text-[10px] text-slate-400 hover:bg-white/10 transition-colors cursor-help group">
                          <Quote className="w-3 h-3 opacity-50" />
                          <span>{cite.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
                <Bot className="w-4 h-4" />
             </div>
             <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex gap-1 items-center">
                <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 bg-slate-500 rounded-full animate-bounce" />
             </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-6 bg-white/5 border-t border-white/5">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Query intelligence fusion layers... (e.g., 'Summarize current risk in Kupwara sector')"
            className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-4 pr-32 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none h-20"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 transition-colors">
              <Paperclip className="w-5 h-5" />
            </button>
            <button 
              onClick={handleSend}
              disabled={!input.trim()}
              className="bg-primary hover:bg-primary-dark disabled:opacity-50 text-white p-2.5 rounded-xl transition-all"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-slate-600 mt-4 text-center">
          All responses are derived from private fusion databases. Sensitive data is pseudonymized using Differential Privacy kernels.
        </p>
      </div>
    </div>
  );
}
