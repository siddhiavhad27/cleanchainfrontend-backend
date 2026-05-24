'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { Send, ArrowLeft, Bot, User, Trash2, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AIAssistantPage() {
  const router = useRouter();
  const { ai_messages, addMessage, clearMessages, prev_role, role, setRole } = useAuthStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ai_messages, loading]);

  const handleBack = () => {
    if (prev_role) {
      setRole(prev_role);
      router.push(`/dashboard/${prev_role}`);
    } else {
      router.push('/login');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    addMessage({ role: 'user', content: userMessage });
    setLoading(true);

    try {
      const res = await api.post('/ai-agent', { query: userMessage });
      addMessage({ role: 'assistant', content: res.data.response || 'No response from AI.' });
    } catch (err) {
      addMessage({ role: 'assistant', content: '⚠️ Error connecting to AI Agent. Please ensure backend is running.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans">
      {/* Header */}
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={handleBack} className="p-2 text-gray-400 hover:text-white transition rounded-lg hover:bg-white/5">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">CleanChain AI</h1>
            <p className="text-xs text-emerald-400/80">Environmental Analysis & Compliance Assistant</p>
          </div>
        </div>
        <button onClick={clearMessages} title="Clear Chat" className="p-2 text-gray-400 hover:text-red-400 transition rounded-lg hover:bg-red-400/10">
          <Trash2 size={20} />
        </button>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto w-full max-w-4xl mx-auto p-4 md:p-6 space-y-6">
        {ai_messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-gray-400">
            <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-400">
              <Bot size={40} />
            </div>
            <h2 className="text-2xl font-semibold text-white">How can I help you today?</h2>
            <p className="max-w-md">Ask me about compliance rules, ecosystem impact, evaluating CSR metrics, or verifying reporting standards.</p>
          </div>
        )}

        {ai_messages.map((msg, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            key={idx} 
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`p-3 rounded-xl flex-shrink-0 flex items-center justify-center border ${msg.role === 'user' ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/30' : 'bg-white/10 text-gray-300 border-white/20'}`}>
              {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className={`px-5 py-3 rounded-2xl max-w-[80%] text-[15px] leading-relaxed ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'}`}>
              {msg.content}
            </div>
          </motion.div>
        ))}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 flex-row">
            <div className="p-3 rounded-xl flex-shrink-0 flex items-center justify-center border bg-white/10 text-emerald-400 border-white/20">
              <Loader2 size={20} className="animate-spin" />
            </div>
            <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/5 text-gray-400 rounded-tl-none flex items-center gap-2">
              <span className="animate-pulse">Thinking</span>
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </motion.div>
        )}
        <div ref={endOfMessagesRef} className="h-4" />
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-black border-t border-white/10">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSend} className="relative flex items-end gap-2 bg-white/5 border border-white/10 focus-within:border-emerald-500/50 rounded-2xl p-2 transition-colors">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
              placeholder="Ask CleanChain AI..."
              className="w-full bg-transparent text-white px-3 py-2 max-h-32 min-h-[44px] resize-none outline-none text-[15px]"
              rows={1}
            />
            <button 
              type="submit" 
              disabled={!input.trim() || loading}
              className="p-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white rounded-xl transition-colors flex-shrink-0"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[11px] text-gray-500">CleanChain AI can make mistakes. Verify critical facts natively on the blockchain ledger.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
