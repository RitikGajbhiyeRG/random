import React from 'react';
import { Award, ShieldCheck, Sprout, Users, Target, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function AboutPage() {
  const { settings } = useApp();

  return (
    <div className="pb-14">
      <section className="bg-[#173F2A] text-white py-10 sm:py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#D99B35]/20 text-[#FAE9C6] text-xs font-bold mb-4">
            Serving Farmers Since 2008
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{settings.shopName}</h1>
          <p className="text-base sm:text-lg text-[#D5E6DB] max-w-2xl mx-auto mt-3 leading-relaxed">
            Built on scientific agronomy, honest pricing, and unwavering commitment to every farmer’s harvest prosperity.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="rounded-2xl overflow-hidden bg-[#F5F3E9] aspect-[4/3] shadow-card">
            <img
              src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=1000&q=80"
              alt="Indian farmer inspecting healthy green crop"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold text-[#173F2A]">Our Story & Heritage</h2>
            <p className="text-sm text-[#4A5B51] leading-relaxed">
              Founded in 2008 near the Niphad APMC Market Yard in Nashik district, {settings.shopName} started with a simple promise: no farmer should ever suffer crop loss due to counterfeit inputs or wrong dosage advice.
            </p>
            <p className="text-sm text-[#4A5B51] leading-relaxed">
              Over 18 years, we have grown into a trusted regional agricultural hub serving more than 12,000 grape, onion, tomato, cotton, and sugarcane growers across Maharashtra with direct manufacturer-sourced fertilizers, crop protection medicines, and certified seeds.
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-3">
              <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F5F3E9] text-center">
                <p className="text-lg sm:text-xl font-extrabold text-[#173F2A]">12,000+</p>
                <p className="text-[10px] sm:text-[11px] text-[#4A5B51] font-medium">Happy Farmers</p>
              </div>
              <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F5F3E9] text-center">
                <p className="text-lg sm:text-xl font-extrabold text-[#173F2A]">45+</p>
                <p className="text-[10px] sm:text-[11px] text-[#4A5B51] font-medium">Trusted Brands</p>
              </div>
              <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F5F3E9] text-center">
                <p className="text-lg sm:text-xl font-extrabold text-[#173F2A]">18 Yrs</p>
                <p className="text-[10px] sm:text-[11px] text-[#4A5B51] font-medium">Field Expertise</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-7 border border-[#173F2A]/10 shadow-card">
            <div className="w-11 h-11 rounded-xl bg-[#EEF5F0] text-[#173F2A] flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#173F2A]">Our Mission</h3>
            <p className="text-sm text-[#4A5B51] mt-2 leading-relaxed">
              To empower Indian farmers with authentic, lab-tested agricultural inputs, accurate crop-stage advisory, and timely farm-gate delivery at fair, transparent prices.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-7 border border-[#173F2A]/10 shadow-card">
            <div className="w-11 h-11 rounded-xl bg-[#FDF6E7] text-[#D99B35] flex items-center justify-center mb-4">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-[#173F2A]">Our Vision</h3>
            <p className="text-sm text-[#4A5B51] mt-2 leading-relaxed">
              To bridge traditional farming wisdom with modern soil science and digital convenience—making every Krushi Kendra interaction dependable, educational, and rewarding.
            </p>
          </div>
        </div>

        <div className="bg-[#EEF5F0] rounded-2xl p-8 border border-[#ABD0B9] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#173F2A] text-[#D99B35] flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#173F2A]">Certified Agronomy Team</h3>
              <p className="text-sm text-[#25332B] mt-1">
                Every recommendation is backed by qualified B.Sc. (Agri) advisors who understand local soil pH, weather, and pest cycles.
              </p>
            </div>
          </div>
          <Link
            to="/products"
            className="shrink-0 px-6 py-3 rounded-xl bg-[#173F2A] text-white font-bold text-sm hover:bg-[#1F5638]"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
