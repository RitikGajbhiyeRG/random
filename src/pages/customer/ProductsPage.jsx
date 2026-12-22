import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { SmartSearchBar } from '../../components/ui/SmartSearchBar';
import { filterAndRankProducts } from '../../utils/searchNlp';
import { isStorefrontVisible } from '../../utils/complianceAndTax';

const PAGE_SIZE = 12;

export function ProductsPage() {
  const { products, categories, wishlist, currentUser } = useApp();
  const { t, language, getLocalized } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(
    Boolean(currentUser) && searchParams.get('wishlist') === '1'
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query, selectedCategory, maxPrice, inStockOnly, wishlistOnly]);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setWishlistOnly(Boolean(currentUser) && searchParams.get('wishlist') === '1');
    const cat = searchParams.get('category');
    if (cat) setSelectedCategory(cat);
  }, [searchParams, currentUser]);

  const { products: filteredProducts, correctedQuery } = useMemo(() => {
    const base = products.filter((p) => {
      if (!isStorefrontVisible(p)) return false;
      if (currentUser && wishlistOnly && !wishlist.includes(p.id)) return false;
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && (!p.available || p.stock <= 0)) return false;
      return true;
    });
    return filterAndRankProducts(base, query);
  }, [products, wishlist, wishlistOnly, selectedCategory, maxPrice, inStockOnly, query, currentUser]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const rangeStart = filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(filteredProducts.length, safePage * PAGE_SIZE);

  const clearAll = () => {
    setQuery('');
    setSelectedCategory('all');
    setMaxPrice(4000);
    setInStockOnly(false);
    setWishlistOnly(false);
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedCategory !== 'all' || maxPrice < 4000 || inStockOnly || wishlistOnly || query.trim() !== '';

  const filterPanel = (
    <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-4 sm:p-5 space-y-5 shadow-card">
      <div className="flex items-center justify-between pb-3 border-b border-[#173F2A]/10">
        <h3 className="text-sm font-extrabold text-[#173F2A] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#D99B35]" />
          {t('filters')}
        </h3>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-bold text-[#D99B35] hover:underline"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div>
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7D72] mb-2.5">
          {t('category')}
        </h4>
        <div className="flex flex-col gap-1.5">
          {[
            { slug: 'all', label: t('allCategories') },
            ...categories.map((cat) => ({ slug: cat.slug, label: getLocalized(cat.name) })),
          ].map((item) => {
            const active = selectedCategory === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedCategory(item.slug)}
                className={`w-full text-left px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#173F2A] text-white'
                    : 'bg-[#F5F3E9]/70 text-[#25332B] hover:bg-[#EEF5F0] hover:text-[#173F2A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Budget Pills */}
      <div>
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7D72] mb-2.5">
          Price
        </h4>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { value: 4000, label: 'All Prices' },
            { value: 500, label: 'Under ₹500' },
            { value: 1000, label: 'Under ₹1,000' },
            { value: 2000, label: 'Under ₹2,000' },
          ].map((opt) => {
            const active = maxPrice === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMaxPrice(opt.value)}
                className={`px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                  active
                    ? 'bg-[#173F2A] text-white border-[#173F2A]'
                    : 'bg-[#FCFCF8] text-[#25332B] border-[#173F2A]/10 hover:border-[#173F2A]/30'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Simple Toggle Switches */}
      <div className="pt-3 border-t border-[#173F2A]/10 space-y-2.5">
        <button
          type="button"
          onClick={() => setInStockOnly((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-semibold text-[#25332B]"
        >
          <span>{t('inStockOnly')}</span>
          <span
            className={`w-10 h-[22px] rounded-full p-0.5 transition-colors flex items-center ${
              inStockOnly ? 'bg-[#173F2A] justify-end' : 'bg-[#D5DFD8] justify-start'
            }`}
          >
            <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
          </span>
        </button>

        {currentUser && (
          <button
            type="button"
            onClick={() => setWishlistOnly((v) => !v)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors border ${
              wishlistOnly
                ? 'bg-[#FAE9C6]/50 border-[#D99B35] text-[#173F2A]'
                : 'bg-[#FCFCF8] border-[#173F2A]/10 text-[#4A5B51] hover:border-[#173F2A]/25'
            }`}
          >
            <span>{t('wishlist')}</span>
            <span className="px-2 py-0.5 rounded-full bg-white text-[#173F2A] text-[11px] font-extrabold">
              {wishlist.length}
            </span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Mobile / Tablet Heading + Quick Category Chips */}
      <div className="lg:hidden mb-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#173F2A]">
            {wishlistOnly ? t('wishlist') : t('navProducts')}
          </h1>
          <p className="text-xs text-[#6B7D72] shrink-0">
            {filteredProducts.length} {t('productsLabel')}
          </p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#173F2A] text-white'
                : 'bg-white border border-[#173F2A]/15 text-[#25332B]'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#173F2A] text-white'
                  : 'bg-white border border-[#173F2A]/15 text-[#25332B]'
              }`}
            >
              {getLocalized(cat.name)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Sticky Desktop Left Block (Heading + Search + Filters) */}
        <aside className="hidden lg:block lg:sticky lg:top-[92px] lg:self-start lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto scrollbar-thin space-y-4 pr-1">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#173F2A]">
              {wishlistOnly ? t('wishlist') : t('navProducts')}
            </h1>
            <p className="text-sm text-[#4A5B51] mt-1">
              {t('showingResults')} {rangeStart}–{rangeEnd} of {filteredProducts.length} {t('productsLabel')}
            </p>
          </div>

          {/* Search with suggestions placed right above the Filters block */}
          <div className="bg-[#FAFBF6] rounded-2xl border border-[#173F2A]/15 p-3 shadow-card">
            <SmartSearchBar
              variant="sidebar"
              value={query}
              onChange={setQuery}
              onSubmitSearch={(next) => {
                setQuery(next);
                setSearchParams(next ? { q: next } : {});
              }}
              placeholder={t('searchPlaceholder')}
            />
          </div>

          {filterPanel}
        </aside>

        {/* Main Listing */}
        <div className="lg:col-span-3 space-y-6">
          {/* Mobile / Tablet Filter Button */}
          <div className="lg:hidden flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#173F2A]/15 bg-white text-xs font-bold text-[#173F2A] shadow-card"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t('filters')}
            </button>
          </div>

          {mobileFiltersOpen && (
            <div className="lg:hidden">
              {filterPanel}
            </div>
          )}

          {correctedQuery && query.trim() && (
            <div className="text-sm text-[#4A5B51] bg-[#F5F3E9] border border-[#173F2A]/10 rounded-xl px-4 py-2.5">
              {language === 'mr' ? 'तुम्हाला हे म्हणायचे आहे का: ' : language === 'hi' ? 'क्या आप यह खोज रहे हैं: ' : 'Did you mean '}
              <button
                type="button"
                onClick={() => {
                  setQuery(correctedQuery);
                  setSearchParams({ q: correctedQuery });
                }}
                className="font-bold text-[#173F2A] underline underline-offset-2"
              >
                {correctedQuery}
              </button>
              {language === 'en' ? '?' : ''}
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try clearing your search or adjusting category and price filters."
              action={
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-5 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold"
                >
                  {t('clearFilters')}
                </button>
              }
            />
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-8">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} view="grid" />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#173F2A]/15">
                  <span className="text-xs font-semibold text-[#4A5B51]">
                    Showing {rangeStart}–{rangeEnd} of {filteredProducts.length} products
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-[#173F2A]/20 bg-[#FAFBF6] text-xs font-bold text-[#173F2A] disabled:opacity-40"
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setPage(n);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors ${
                          safePage === n
                            ? 'bg-[#173F2A] text-[#FAE9C6]'
                            : 'bg-[#FAFBF6] border border-[#173F2A]/15 text-[#173F2A] hover:bg-[#E2EFE4]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-[#173F2A]/20 bg-[#FAFBF6] text-xs font-bold text-[#173F2A] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
