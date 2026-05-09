import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Shield, Terminal, Zap, Sparkles } from 'lucide-react';
import { getGeminiChatResponse, ChatMessage } from '../../services/geminiService';
import { cn } from '../../lib/utils';

const ChatbotView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Neural link established. I am your Smart Encryption AI Assistant. How can I help you secure your systems today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const history = messages.slice(-10); // Context window
    const response = await getGeminiChatResponse(userMsg, history);
    
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setIsLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="flex flex-col h-[calc(100vh-120px)] max-w-5xl mx-auto pb-4"
    >
      <div className="glass-card flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[var(--border)] flex justify-between items-center bg-slate-900/40">
          <h3 className="text-sm font-semibold">AI Cybersecurity Assistant</h3>
          <span className="text-[10px] text-[var(--neon)] px-2 py-1 bg-[rgba(0,242,255,0.1)] rounded font-bold uppercase tracking-widest">GEMINI SECURE ENGINE</span>
        </div>

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-hide"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "p-3 rounded-xl text-[13px] max-w-[80%] leading-relaxed",
                msg.role === 'user' 
                  ? "bg-[#1e293b] text-[#f8fafc] self-end border-br-none" 
                  : "bg-[rgba(0,242,255,0.1)] text-[#e2e8f0] self-start border-bl-none"
              )}
              style={msg.role === 'user' ? { borderBottomRightRadius: '2px' } : { borderBottomLeftRadius: '2px' }}
            >
              {msg.text}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-[10px] text-[var(--neon)] animate-pulse font-bold tracking-widest uppercase px-2">
              Processing Request...
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex gap-3 bg-[#0a0f1d] p-2 rounded-lg border border-slate-800">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about encryption, malware, or system security..."
              className="bg-transparent border-none focus:ring-0 flex-1 text-sm text-slate-300 px-2"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-[var(--neon)] text-[#020617] px-4 py-1 rounded text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-30"
            >
              SEND
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatbotView;
