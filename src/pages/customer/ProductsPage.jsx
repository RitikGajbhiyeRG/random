import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';

export function ProductsPage() {
  const { products, categories, wishlist } = useApp();
  const { t, getLocalized } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(searchParams.get('wishlist') === '1');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setWishlistOnly(searchParams.get('wishlist') === '1');
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (wishlistOnly && !wishlist.includes(p.id)) return false;
        if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
        if (p.price > maxPrice) return false;
        if (inStockOnly && (!p.available || p.stock <= 0)) return false;
        if (q) {
          const nameEn = (p.name?.en || '').toLowerCase();
          const nameMr = (p.name?.mr || '').toLowerCase();
          const nameHi = (p.name?.hi || '').toLowerCase();
          const brand = (p.brand || '').toLowerCase();
          const desc = (p.description || '').toLowerCase();
          if (
            !nameEn.includes(q) &&
            !nameMr.includes(q) &&
            !nameHi.includes(q) &&
            !brand.includes(q) &&
            !desc.includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
        return (b.reviewsCount || 0) - (a.reviewsCount || 0);
      });
  }, [products, wishlist, wishlistOnly, selectedCategory, maxPrice, inStockOnly, query, sortBy]);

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
    <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-4 sm:p-5 space-y-5 shadow-card">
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
        {/* Sticky Desktop Left Block (Heading + Filters + Categories) */}
        <aside className="hidden lg:block lg:sticky lg:top-[92px] lg:self-start lg:max-h-[calc(100vh-112px)] lg:overflow-y-auto scrollbar-thin space-y-5 pr-1">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#173F2A]">
              {wishlistOnly ? t('wishlist') : t('navProducts')}
            </h1>
            <p className="text-sm text-[#4A5B51] mt-1">
              {t('showingResults')} {filteredProducts.length} {t('productsLabel')}
            </p>
          </div>
          {filterPanel}
        </aside>

        {/* Main Listing */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Bar */}
          <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-2.5 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shadow-card">
            <div className="hidden md:block relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full pl-10 pr-8 py-2 rounded-xl bg-[#F5F3E9]/70 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7D72] hover:text-[#25332B]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between md:justify-end gap-2.5 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#173F2A]/15 bg-[#F5F3E9]/60 text-xs font-bold text-[#173F2A]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {t('filters')}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 rounded-full md:rounded-xl border border-[#173F2A]/15 bg-[#FCFCF8] text-xs sm:text-sm font-semibold text-[#25332B] focus:outline-none"
              >
                <option value="popular">{t('sortPopular')}</option>
                <option value="newest">{t('sortNewest')}</option>
                <option value="price-low">{t('sortPriceLow')}</option>
                <option value="price-high">{t('sortPriceHigh')}</option>
              </select>

              <div className="hidden sm:flex items-center bg-[#F5F3E9] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg ${
                    viewMode === 'grid' ? 'bg-white text-[#173F2A] shadow-xs' : 'text-[#6B7D72]'
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg ${
                    viewMode === 'list' ? 'bg-white text-[#173F2A] shadow-xs' : 'text-[#6B7D72]'
                  }`}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {mobileFiltersOpen && (
            <div className="lg:hidden">
              {filterPanel}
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
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-x-5 gap-y-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} view="grid" />
              ))}
            </div>
          ) : (
            <div>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} view="list" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
