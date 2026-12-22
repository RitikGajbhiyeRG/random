import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, X, Send, Sparkles, ShoppingCart, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import advikLogo from '../../assets/advik-logo.png';

const QUICK_PROMPTS = [
  'Best fertilizer for growth?',
  'Onion / Tomato fungus solution',
  'Bollworm or stem borer control',
  "Today's coupon codes",
  'Track my order',
];

export function KrushiChatbot({ hasMobileStickyAction = false }) {
  const { products, addToCart, settings, currentUser } = useApp();
  const { language, getLocalized } = useLanguage();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: `Namaste! I am Krushi AI. Ask me about fertilizers, crop diseases, dosage, seeds, coupons, or your orders!`,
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

    if (q.includes('coupon') || q.includes('offer') || q.includes('discount') || q.includes('code')) {
      return {
        reply: 'Use code KISAN10 at checkout for 10% off orders above ₹1,000, or enjoy free delivery above ₹1,499!',
        suggestedProducts: [],
        links: [
          { label: 'View Cart', to: '/cart' },
          { label: 'Shop Now', to: '/products' },
        ],
      };
    }

    if (q.includes('order') || q.includes('track')) {
      return {
        reply: currentUser
          ? 'Open My Orders to track your live delivery timeline and download GST invoices.'
          : 'Sign in with your mobile number first to track your orders and download GST invoices.',
        suggestedProducts: [],
        links: [{ label: currentUser ? 'My Orders' : 'Login', to: currentUser ? '/orders' : '/account' }],
      };
    }

    if (q.includes('fungus') || q.includes('blight') || q.includes('mildew') || q.includes('onion') || q.includes('tomato')) {
      const matched = products.filter((p) =>
        `${p.name?.en || ''} ${p.description}`.toLowerCase().match(/nativo|bavistin|fungicid|tomato|onion/)
      ).slice(0, 2);
      return {
        reply: 'For fungal blight or powdery mildew on onion, tomato, or grapes, consider a systemic fungicide:',
        suggestedProducts: matched,
        links: [{ label: 'Agri Medicines', to: '/category/medicines' }],
      };
    }

    if (q.includes('bollworm') || q.includes('borer') || q.includes('pest') || q.includes('insect')) {
      const matched = products.filter((p) =>
        `${p.name?.en || ''} ${p.description}`.toLowerCase().match(/coragen|insect|bollworm/)
      ).slice(0, 2);
      return {
        reply: 'For bollworm, stem borer, and fruit borer control, early spray of Chlorantraniliprole works best:',
        suggestedProducts: matched,
        links: [{ label: 'Krushi Doctor', to: '/advisory' }],
      };
    }

    if (q.includes('fertilizer') || q.includes('growth') || q.includes('npk') || q.includes('urea')) {
      const matched = products.filter((p) => p.categorySlug === 'fertilizers').slice(0, 2);
      return {
        reply: 'For strong vegetative growth and flowering, balanced water-soluble NPK or Nano Urea works great:',
        suggestedProducts: matched,
        links: [{ label: 'All Fertilizers', to: '/category/fertilizers' }],
      };
    }

    const keywords = q.split(/\s+/).filter((w) => w.length > 2);
    const matched = products
      .filter((p) => {
        const hay = `${p.name?.en || ''} ${p.brand} ${p.description}`.toLowerCase();
        return keywords.some((k) => hay.includes(k));
      })
      .slice(0, 2);

    return {
      reply:
        matched.length > 0
          ? `Here are matching products for "${text}":`
          : 'Explore our Fertilizers, Agricultural Medicines, and Seeds — or tap the WhatsApp icon right below to chat directly with our Nashik agronomist!',
      suggestedProducts: matched,
      links: [
        { label: 'All Products', to: '/products' },
        { label: 'Krushi Doctor', to: '/advisory' },
      ],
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
      const contentType = res.headers.get('content-type') || '';
      const data =
        res.ok && contentType.includes('application/json')
          ? await res.json()
          : localFallbackReply(trimmed);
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

  const waUrl = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Namaste ${settings.shopName}, I need crop advisory / product information.`
  )}`;

  const fabBottom = hasMobileStickyAction
    ? 'bottom-[calc(136px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(76px+env(safe-area-inset-bottom))]';

  const panelBottom = hasMobileStickyAction
    ? 'bottom-[calc(192px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(132px+env(safe-area-inset-bottom))]';

  return (
    <>
      {/* Floating Krushi AI Button (replaces WhatsApp Expert FAB) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`fixed ${fabBottom} md:bottom-5 right-3.5 md:right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 md:px-4 md:py-3 rounded-full bg-[#173F2A] hover:bg-[#1F5638] text-[#FCFCF8] text-xs font-extrabold shadow-xl border border-[#D99B35]/50 transition-transform active:scale-95 sm:hover:scale-105`}
        aria-label="Open Krushi AI"
        title="Krushi AI"
      >
        <Bot className="w-4 h-4 text-[#D99B35]" />
        <span>Krushi AI</span>
        <Sparkles className="w-3.5 h-3.5 text-[#D99B35]" />
      </button>

      {/* Krushi AI Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`fixed ${panelBottom} md:bottom-20 right-3 md:right-5 z-50 w-[calc(100vw-24px)] sm:w-96 max-h-[68vh] bg-[#EEF6F0] rounded-2xl shadow-2xl border border-[#173F2A]/20 flex flex-col overflow-hidden`}
          >
            {/* Header */}
            <div className="bg-[#173F2A] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#0B1F15] border border-white/10 p-1 flex items-center justify-center shrink-0">
                  <img
                    src={advikLogo}
                    alt={settings.shopName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="text-sm font-extrabold leading-tight flex items-center gap-1.5">
                    Krushi AI
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  </p>
                  <p className="text-[11px] text-[#D5E6DB]">EN • मराठी • हिंदी Support</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10"
                aria-label="Close Krushi AI"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto scrollbar-thin px-4 pt-4 pb-12 space-y-3 bg-[#E5F2E9]"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#173F2A] text-white rounded-br-sm'
                        : 'bg-white border border-[#173F2A]/10 text-[#25332B] rounded-bl-sm shadow-sm'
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
                          className="bg-white rounded-xl p-2.5 border border-[#173F2A]/15 flex items-center justify-between gap-2 shadow-sm"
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

            {/* Bottom Console Wrapper with WhatsApp Logo Floating Above Top-Right Corner */}
            <div className="relative shrink-0 bg-[#F2F8F4] border-t border-[#173F2A]/10">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                title="Chat with Expert on WhatsApp"
                aria-label="Chat with Expert on WhatsApp"
                className="absolute -top-11 right-3 z-10 w-9 h-9 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white flex items-center justify-center shadow-lg ring-2 ring-white transition-transform hover:scale-105 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.07c-.24.67-1.42 1.29-1.96 1.37-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.14.32-.29.49-.15.17-.3.38-.43.51-.15.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.08.12.08.7-.16 1.37Z" />
                </svg>
              </a>

              {/* Quick Prompt Chips */}
              <div className="px-3 pt-2 pb-1.5 flex gap-1.5 overflow-x-auto scrollbar-thin">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-[#DCECE1] border border-[#173F2A]/10 text-[11px] font-semibold text-[#173F2A]"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Search / Input Console */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="px-2.5 pb-2.5 pt-1 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Krushi AI about crops, seeds..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#173F2A]/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
