import { useState, useEffect, useRef } from "react";
import ChatbotWidget from "./ChatbotWidget";

export default function ChatbotLauncher() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "bot",
      content: "Hi there! How can I help you and your pet today? Whether it's about health, nutrition, or grooming, I'm here to assist!",
    },
  ]);
  const wrapperRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-3 z-[60] flex flex-col items-end gap-4 sm:bottom-6 sm:right-6">
      {open && (
        <div className="w-[min(92vw,24rem)]">
          <ChatbotWidget 
            onClose={() => setOpen(false)} 
            messages={messages} 
            setMessages={setMessages} 
          />
        </div>
      )}
      
      {!open && (
        <button
          aria-label="Open chatbot"
          className="relative flex h-16 w-16 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-primary to-primary-dim text-white shadow-[0_15px_40px_rgba(0,107,100,0.4)] transition-all duration-400 hover:scale-105 hover:shadow-[0_25px_50px_rgba(0,107,100,0.5)] active:scale-95 group z-50 overflow-visible before:absolute before:inset-0 before:bg-white/10 before:rounded-[1.25rem] before:opacity-0 hover:before:opacity-100 before:transition-opacity"
          onClick={() => setOpen(true)}
          type="button"
        >
          <div className="absolute -inset-2 bg-primary/20 rounded-[1.75rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
          <span className="material-symbols-outlined text-[30px] group-hover:-rotate-12 transition-transform duration-500 ease-out z-10" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
          
          <span className="absolute top-0 right-0 w-4 h-4 bg-error rounded-full border-2 border-surface flex items-center justify-center z-20">
            <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
          </span>
        </button>
      )}
    </div>
  );
}
