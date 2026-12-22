import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, ArrowUpLeft, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  getSearchSuggestions,
  getRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
  POPULAR_SEARCHES,
} from '../../utils/searchNlp';

export function SmartSearchBar({
  value,
  onChange,
  onSubmitSearch,
  placeholder,
  variant = 'header-desktop',
}) {
  const { products, categories } = useApp();
  const { language, getLocalized } = useLanguage();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recent, setRecent] = useState(() => getRecentSearches());
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const isSidebar = variant === 'sidebar';
  const isMobile = variant === 'header-mobile';

  const trimmed = (value || '').trim();

  const results = useMemo(
    () => getSearchSuggestions(value, products, categories, language),
    [value, products, categories, language]
  );

  const popularList = POPULAR_SEARCHES[language] || POPULAR_SEARCHES.en;

  // Flat list of navigable options for Up/Down arrow keys
  const keyboardItems = useMemo(() => {
    if (!trimmed) {
      return [
        ...recent.map((q) => ({ type: 'query', query: q })),
        ...popularList.slice(0, 4).map((q) => ({ type: 'query', query: q })),
      ];
    }
    return [
      ...results.suggestions.map((s) => ({ type: 'query', query: s.query })),
      ...results.categories.map((c) => ({ type: 'category', slug: c.slug })),
      ...results.products.map((p) => ({ type: 'product', id: p.id, name: p.name?.en || '' })),
    ];
  }, [trimmed, recent, popularList, results]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [value, open]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, []);

  const commitSearch = (q) => {
    const next = (q || '').trim();
    if (next) {
      saveRecentSearch(next);
      setRecent(getRecentSearches());
    }
    onChange(next);
    setOpen(false);
    inputRef.current?.blur();
    if (onSubmitSearch) {
      onSubmitSearch(next);
    } else {
      navigate(next ? `/products?q=${encodeURIComponent(next)}` : '/products');
    }
  };

  const handleCategorySelect = (slug) => {
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/products?category=${encodeURIComponent(slug)}`);
  };

  const handleProductSelect = (id, name) => {
    if (name) {
      saveRecentSearch(name.replace(/\s*\([^)]*\)\s*$/, '').trim());
      setRecent(getRecentSearches());
    }
    setOpen(false);
    inputRef.current?.blur();
    navigate(`/product/${id}`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && keyboardItems[activeIndex]) {
      const item = keyboardItems[activeIndex];
      if (item.type === 'query') commitSearch(item.query);
      else if (item.type === 'category') handleCategorySelect(item.slug);
      else if (item.type === 'product') handleProductSelect(item.id, item.name);
      return;
    }
    commitSearch(value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (keyboardItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % keyboardItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? keyboardItems.length - 1 : prev - 1));
    }
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecent([]);
  };

  const hasMatches =
    results.suggestions.length > 0 ||
    results.categories.length > 0 ||
    results.products.length > 0;

  let cursor = 0;

  const panelContent = (
    <div className="divide-y divide-[#173F2A]/8">
      {!trimmed ? (
        <>
          {recent.length > 0 && (
            <div className="py-2">
              <div className="px-3.5 pb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7D72]">
                  {language === 'mr' ? 'अलीकडील शोध' : language === 'hi' ? 'हाल की खोज' : 'Recent searches'}
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleClearRecent}
                  className="text-[10px] font-semibold text-[#6B7D72] hover:text-[#173F2A]"
                >
                  {language === 'mr' ? 'साफ करा' : language === 'hi' ? 'हटाएं' : 'Clear'}
                </button>
              </div>
              {recent.map((q) => {
                const idx = cursor;
                cursor += 1;
                return (
                  <button
                    key={q}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commitSearch(q)}
                    className={`w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left text-[13px] transition-colors ${
                      activeIndex === idx ? 'bg-[#EEF5F0] text-[#173F2A]' : 'text-[#25332B] hover:bg-[#F5F3E9]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-[#7A8B81] shrink-0" />
                      <span className="truncate">{q}</span>
                    </span>
                    <ArrowUpLeft className="w-3.5 h-3.5 text-[#9AA8A0] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7D72] mb-2">
              {language === 'mr' ? 'लोकप्रिय शोध' : language === 'hi' ? 'लोकप्रिय खोज' : 'Popular searches'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {popularList.slice(0, isSidebar ? 5 : 6).map((q) => (
                <button
                  key={q}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => commitSearch(q)}
                  className="px-2.5 py-1 rounded-full bg-[#F5F3E9] hover:bg-[#EEF5F0] border border-[#173F2A]/10 text-[12px] font-medium text-[#25332B] hover:text-[#173F2A] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {results.correctedQuery && (
            <div className="px-3.5 py-2 bg-[#FCFCF8] text-xs text-[#4A5B51]">
              {language === 'mr' ? 'तुम्हाला हे म्हणायचे आहे का: ' : language === 'hi' ? 'क्या आप यह खोज रहे हैं: ' : 'Did you mean '}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commitSearch(results.correctedQuery)}
                className="font-bold text-[#173F2A] underline underline-offset-2"
              >
                {results.correctedQuery}
              </button>
              {language === 'en' ? '?' : ''}
            </div>
          )}

          {results.suggestions.length > 0 && (
            <div className="py-1.5">
              {results.suggestions.map((s) => {
                const idx = cursor;
                cursor += 1;
                return (
                  <button
                    key={s.query}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => commitSearch(s.query)}
                    className={`w-full px-3.5 py-2 flex items-center justify-between gap-2 text-left text-[13px] transition-colors ${
                      activeIndex === idx ? 'bg-[#EEF5F0] text-[#173F2A]' : 'text-[#25332B] hover:bg-[#F5F3E9]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Search className="w-3.5 h-3.5 text-[#7A8B81] shrink-0" />
                      <span className="truncate font-medium">{s.label}</span>
                    </span>
                    <ArrowUpLeft className="w-3.5 h-3.5 text-[#9AA8A0] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}

          {results.categories.length > 0 && (
            <div className="px-3.5 py-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7D72] mr-1">
                {language === 'mr' ? 'विभाग' : language === 'hi' ? 'श्रेणी' : 'In'}
              </span>
              {results.categories.map((cat) => {
                const idx = cursor;
                cursor += 1;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      activeIndex === idx
                        ? 'bg-[#173F2A] text-white border-[#173F2A]'
                        : 'bg-[#EEF5F0] text-[#173F2A] border-[#173F2A]/15 hover:bg-[#173F2A] hover:text-white'
                    }`}
                  >
                    <Tag className="w-3 h-3" />
                    {getLocalized(cat.name)}
                  </button>
                );
              })}
            </div>
          )}

          {!isSidebar && results.products.length > 0 && (
            <div className="py-1.5">
              <p className="px-3.5 pb-1 pt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#6B7D72]">
                {language === 'mr' ? 'उत्पादने' : language === 'hi' ? 'उत्पाद' : 'Products'}
              </p>
              {results.products.slice(0, isMobile ? 4 : 5).map((p) => {
                const idx = cursor;
                cursor += 1;
                const displayName = getLocalized(p.name);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleProductSelect(p.id, p.name?.en || displayName)}
                    className={`w-full px-3.5 py-2 flex items-center gap-3 text-left transition-colors ${
                      activeIndex === idx ? 'bg-[#EEF5F0]' : 'hover:bg-[#F5F3E9]'
                    }`}
                  >
                    <img
                      src={p.images?.[0]}
                      alt=""
                      className="w-9 h-9 rounded-lg object-cover border border-[#173F2A]/10 bg-[#F5F3E9] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-[#173F2A] truncate">
                        {displayName}
                      </p>
                      <p className="text-[11px] text-[#6B7D72] truncate">{p.brand}</p>
                    </div>
                    <span className="text-[12px] font-bold text-[#173F2A] shrink-0">
                      ₹{p.price}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {!hasMatches && (
            <div className="px-3.5 py-3 text-xs text-[#6B7D72]">
              {language === 'mr'
                ? `"${trimmed}" साठी कोणतेही जुळणारे उत्पादन नाही.`
                : language === 'hi'
                ? `"${trimmed}" के लिए कोई मिलान नहीं मिला।`
                : `No matching products for "${trimmed}".`}
            </div>
          )}

          {!isSidebar && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => commitSearch(value)}
              className="w-full px-3.5 py-2.5 text-center text-xs font-bold text-[#173F2A] bg-[#FCFCF8] hover:bg-[#EEF5F0] transition-colors"
            >
              {language === 'mr'
                ? `"${trimmed}" चे सर्व निकाल पहा`
                : language === 'hi'
                ? `"${trimmed}" के सभी परिणाम देखें`
                : `View all results for "${trimmed}"`}
            </button>
          )}
        </>
      )}
    </div>
  );

  if (isSidebar) {
    return (
      <div ref={containerRef} className="space-y-2">
        <form onSubmit={handleFormSubmit} className="relative">
          <Search className="w-4 h-4 text-[#6B7D72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onFocus={() => {
              setRecent(getRecentSearches());
              setOpen(true);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            autoComplete="off"
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F5F3E9]/70 text-sm text-[#25332B] placeholder:text-[#7A8B81] focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7D72] hover:text-[#25332B]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
        {open && (
          <div className="rounded-xl border border-[#173F2A]/10 bg-white overflow-hidden">
            {panelContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={
        isMobile
          ? 'md:hidden pb-2.5 relative'
          : 'hidden md:flex items-center relative w-40 lg:w-36 xl:w-40 2xl:w-56'
      }
    >
      <form onSubmit={handleFormSubmit} className="relative w-full">
        <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={inputRef}
          type={isMobile ? 'search' : 'text'}
          value={value}
          onFocus={() => {
            setRecent(getRecentSearches());
            setOpen(true);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className={
            isMobile
              ? 'w-full h-10 pl-10 pr-9 rounded-full bg-[#F3F5F4] border border-[#173F2A]/15 text-base text-[#25332B] placeholder:text-[#7A8B81] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#173F2A]/20'
              : 'w-full h-10 pl-9 pr-8 rounded-full bg-white border border-[#173F2A]/15 text-[13px] text-[#25332B] placeholder:text-[#7A8B81] focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20 focus:border-[#173F2A]/35 transition-all'
          }
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7D72] hover:text-[#25332B]"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {open && (
        <div
          className={
            isMobile
              ? 'absolute left-0 right-0 top-[calc(100%-6px)] z-50 rounded-2xl bg-white border border-[#173F2A]/12 shadow-card-hover overflow-hidden max-h-[65vh] overflow-y-auto'
              : 'absolute right-0 top-[calc(100%+8px)] w-[350px] z-50 rounded-2xl bg-white border border-[#173F2A]/12 shadow-card-hover overflow-hidden max-h-[70vh] overflow-y-auto scrollbar-thin'
          }
        >
          {panelContent}
        </div>
      )}
    </div>
  );
}
