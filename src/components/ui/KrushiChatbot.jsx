import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Send, Sparkles, ShoppingCart, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

const QUICK_PROMPTS = [
  'Best fertilizer for growth?',
  'Onion / Tomato fungus solution',
  'Bollworm or stem borer control',
  "Today's coupon codes",
  'Track my order',
];

export function KrushiChatbot() {
  const { products, addToCart, settings } = useApp();
  const { language, getLocalized } = useLanguage();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: `Namaste! I am ${settings.shopName} AI Assistant. Ask me about crop diseases, fertilizers, seeds, dosage, or your orders!`,
      products: [],
      links: [{ label: 'Krushi Doctor', to: '/advisory' }],
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const localFallbackReply = (text) => {
    const q = text.toLowerCase();
    const matched = products
      .filter((p) =>
        `${p.name?.en || ''} ${p.brand} ${p.description}`.toLowerCase().includes(q.split(' ')[0] || '')
      )
      .slice(0, 2);
    return {
      reply:
        matched.length > 0
          ? `Here are matching products for "${text}":`
          : 'You can explore our Fertilizers, Agricultural Medicines, Seeds, or use the Krushi Doctor Dosage Calculator for exact per-acre recommendations.',
      suggestedProducts: matched,
      links: [{ label: 'Krushi Doctor', to: '/advisory' }],
    };
  };

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, language }),
      });
      const data = res.ok ? await res.json() : localFallbackReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: data.reply,
          products: data.suggestedProducts || [],
          links: data.links || [],
        },
      ]);
    } catch {
      const data = localFallbackReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: data.reply,
          products: data.suggestedProducts || [],
          links: data.links || [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating AI Chat Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-20 md:bottom-5 right-3 sm:right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#173F2A] hover:bg-[#1F5638] text-[#FCFCF8] text-xs font-extrabold shadow-xl border border-[#D99B35]/50 transition-transform active:scale-95 sm:hover:scale-105"
        aria-label="Open Krushi AI Assistant"
      >
        <Bot className="w-4 h-4 text-[#D99B35]" />
        <span>Krushi AI</span>
        <Sparkles className="w-3.5 h-3.5 text-[#D99B35]" />
      </button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-36 md:bottom-20 right-3 sm:right-5 z-50 w-[calc(100vw-24px)] sm:w-96 max-h-[70vh] bg-[#FCFCF8] rounded-2xl shadow-2xl border border-[#173F2A]/20 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#173F2A] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.jpg"
                  alt={settings.shopName}
                  className="h-8 w-auto rounded-lg bg-black p-0.5 object-contain"
                />
                <div>
                  <p className="text-sm font-extrabold leading-tight flex items-center gap-1.5">
                    Krushi AI Assistant
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  </p>
                  <p className="text-[11px] text-[#D5E6DB]">EN • मराठी • हिंदी Support</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3 bg-[#F5F3E9]/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#173F2A] text-white rounded-br-xs'
                        : 'bg-white border border-[#173F2A]/10 text-[#25332B] rounded-bl-xs shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Suggested Products */}
                  {msg.products?.length > 0 && (
                    <div className="mt-2 space-y-2 w-full max-w-[90%]">
                      {msg.products.map((p) => (
                        <div
                          key={p.id}
                          className="bg-white rounded-xl p-2.5 border border-[#173F2A]/15 flex items-center justify-between gap-2 shadow-xs"
                        >
                          <Link
                            to={`/product/${p.id}`}
                            onClick={() => setOpen(false)}
                            className="min-w-0 flex-1"
                          >
                            <p className="text-xs font-bold text-[#173F2A] truncate hover:underline">
                              {getLocalized(p.name)}
                            </p>
                            <p className="text-[11px] font-extrabold text-[#2E754D]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </p>
                          </Link>
                          <button
                            type="button"
                            disabled={!p.available || p.stock <= 0}
                            onClick={() => addToCart(p, 1)}
                            className="shrink-0 p-2 rounded-lg bg-[#173F2A] text-white hover:bg-[#1F5638] disabled:opacity-40"
                            title="Add to Cart"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Navigation Links */}
                  {msg.links?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.links.map((lnk) => (
                        <Link
                          key={lnk.to}
                          to={lnk.to}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF5F0] text-[#173F2A] text-[11px] font-bold hover:bg-[#D5E6DB]"
                        >
                          {lnk.label}
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-1.5 text-xs text-[#6B7D72] bg-white px-3 py-2 rounded-xl w-fit border border-[#173F2A]/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#173F2A] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#173F2A] animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#173F2A] animate-bounce [animation-delay:0.3s]" />
                </div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-2 bg-white border-t border-[#173F2A]/10 flex gap-1.5 overflow-x-auto scrollbar-thin">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-[#F5F3E9] hover:bg-[#EAE5D3] text-[11px] font-semibold text-[#173F2A]"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-2.5 bg-white border-t border-[#173F2A]/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask your crop or order question..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#F5F3E9]/80 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-[#173F2A] text-white hover:bg-[#1F5638] disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
