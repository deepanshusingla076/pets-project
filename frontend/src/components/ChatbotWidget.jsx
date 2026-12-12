import React, { useState, useEffect, useRef } from 'react';
import { sendChatbotMessage } from '../lib/api';

export default function ChatbotWidget({ messages, setMessages, onClose }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await sendChatbotMessage(input);
      const botMessage = { role: "bot", content: response.reply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", content: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[550px] max-h-[85vh] w-[calc(100vw-2rem)] sm:w-[400px] bg-surface-container-lowest rounded-3xl shadow-[0_30px_100px_rgba(0,107,100,0.15)] border border-outline-variant/10 overflow-hidden animate-in fade-in zoom-in-95 duration-400 ease-out z-50">
      {/* High-Impact Header */}
      <div className="bg-gradient-to-br from-primary to-primary-dim p-6 text-on-primary flex justify-between items-center shrink-0 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[26px]">forum</span>
          </div>
          <div>
            <h3 className="font-headline font-extrabold text-[17px] tracking-tight text-white mb-0.5">PetConnect AI</h3>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-primary-fixed rounded-full animate-pulse shadow-[0_0_8px_rgba(121,247,234,0.6)]"></span>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Always Online</span>
            </div>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="relative z-10 w-10 h-10 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition-colors border border-white/10 active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px] text-white">close</span>
        </button>
      </div>

      {/* Messages Area with Glassmorphism subtle effect */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-surface relative custom-scrollbar scroll-smooth">
        {messages.length === 0 && (
          <div className="text-center py-10 px-4">
             <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/10">
                <span className="material-symbols-outlined text-3xl text-primary">waving_hand</span>
             </div>
             <p className="text-[15px] font-bold text-slate-800 mb-1">Hello there!</p>
             <p className="text-[13px] text-slate-500 font-medium">I'm your PetConnect assistant. How can I help you and your furry friends today?</p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-3 duration-400 ease-out`}>
            <div className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-[14px] leading-relaxed shadow-sm block ${
              msg.role === "user" 
                ? "bg-primary text-on-primary font-medium rounded-tr-sm shadow-primary/20 shadow-md" 
                : "bg-surface-container-lowest text-on-surface font-medium border border-outline-variant/10 rounded-tl-sm shadow-[0_4px_15px_rgba(0,0,0,0.02)]"
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="bg-surface-container-lowest border border-outline-variant/10 px-5 py-4 rounded-2xl rounded-tl-sm shadow-[0_4px_15px_rgba(0,0,0,0.02)] flex gap-1.5 items-center">
              <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-primary/50 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-5 bg-surface-container-lowest border-t border-outline-variant/10 shrink-0">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="w-full bg-surface-container-low border-none rounded-2xl pl-5 pr-14 py-4 text-[14px] font-medium text-on-surface outline-none focus:bg-surface-container-low focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-on-surface-variant/70 shadow-inner"
            placeholder="Type your message..."
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-2 w-10 h-10 bg-primary text-on-primary rounded-xl flex items-center justify-center hover:bg-primary-dim hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/20 disabled:opacity-30 disabled:pointer-events-none"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>
        <p className="mt-4 pb-1 text-[10px] text-center text-on-surface-variant/70 font-extrabold uppercase tracking-widest">Powered by PetConnect AI</p>
      </div>
    </div>
  );
}
