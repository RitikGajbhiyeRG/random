import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProductCard } from '../../components/ui/ProductCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { isStorefrontVisible } from '../../utils/complianceAndTax';
import catFertilizersImg from '../../assets/cat-fertilizers.jpg';
import catMedicinesImg from '../../assets/cat-medicines.jpg';
import catSeedsImg from '../../assets/cat-seeds.jpg';

const CATEGORY_IMAGES = {
  fertilizers: catFertilizersImg,
  medicines: catMedicinesImg,
  seeds: catSeedsImg,
};

export function CategoryPage() {
  const { slug } = useParams();
  const { products, categories } = useApp();
  const { t, getLocalized } = useLanguage();

  const [selectedBrand, setSelectedBrand] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');

  const category = categories.find((c) => c.slug === slug);

  const categoryProducts = useMemo(() => {
    return products.filter((p) => p.categorySlug === slug && isStorefrontVisible(p));
  }, [products, slug]);

  const brands = useMemo(() => {
    return ['all', ...Array.from(new Set(categoryProducts.map((p) => p.brand)))];
  }, [categoryProducts]);

  const filtered = useMemo(() => {
    return categoryProducts
      .filter((p) => {
        if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
        if (inStockOnly && (!p.available || p.stock <= 0)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return (b.reviewsCount || 0) - (a.reviewsCount || 0);
      });
  }, [categoryProducts, selectedBrand, inStockOnly, sortBy]);

  if (!category) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          title="Category Not Found"
          description="The requested agricultural category does not exist."
          action={
            <Link to="/products" className="px-5 py-2.5 rounded-xl bg-[#173F2A] text-white text-sm font-bold">
              {t('navProducts')}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-12">
      {/* Category Hero */}
      <div className="relative bg-[#173F2A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={CATEGORY_IMAGES[category.slug] || category.image}
            alt={getLocalized(category.name)}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F15]/95 to-[#173F2A]/75" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FAE9C6] hover:text-white mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('navProducts')}
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{getLocalized(category.name)}</h1>
          <p className="text-sm sm:text-base text-[#D5E6DB] max-w-2xl mt-2">
            {getLocalized(category.description)}
          </p>
        </div>
      </div>

      {/* Filters & Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        <div className="bg-white rounded-2xl border border-[#173F2A]/10 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shadow-card">
          <div className="flex overflow-x-auto sm:flex-wrap items-center gap-2 pb-1 sm:pb-0 scrollbar-thin">
            {brands.map((brand) => (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(brand)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  selectedBrand === brand
                    ? 'bg-[#173F2A] text-white'
                    : 'bg-[#F5F3E9] text-[#25332B] hover:bg-[#EAE5D3]'
                }`}
              >
                {brand === 'all' ? 'All Brands' : brand}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#173F2A]"
              />
              {t('inStockOnly')}
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#173F2A]/15 text-xs sm:text-sm font-semibold bg-[#FCFCF8]"
            >
              <option value="popular">{t('sortPopular')}</option>
              <option value="price-low">{t('sortPriceLow')}</option>
              <option value="price-high">{t('sortPriceHigh')}</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No products match these filters"
            description="Try selecting a different brand or unchecking In Stock Only."
          />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
