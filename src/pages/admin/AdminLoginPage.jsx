import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import advikLogo from '../../assets/advik-logo.png';
import adminLoginBg from '../../assets/admin-login-bg.jpg';

export function AdminLoginPage() {
  const { adminToken, adminLogin, settings } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState(settings.adminEmail || 'advik@advikkrushikendra.in');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (adminToken) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await adminLogin(email, password);
    setSubmitting(false);
    if (ok) {
      navigate('/admin', { replace: true });
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-[#E9EFEA]">
      {/* Muted, softly-toned farmland background */}
      <img
        src={adminLoginBg}
        alt=""
        aria-hidden="true"
        className="fixed inset-0 w-full h-full object-cover object-center scale-105 pointer-events-none select-none"
        style={{
          filter: 'saturate(0.38) contrast(1.03) brightness(0.96) blur(1.5px)',
        }}
      />
      {/* Calm ivory-sage veil so the scene feels refined & not overly colorful */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(245, 247, 244, 0.42) 0%, rgba(235, 241, 236, 0.28) 48%, rgba(23, 63, 42, 0.24) 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FCFCF8]/90 backdrop-blur-md rounded-3xl border border-[#173F2A]/15 shadow-2xl p-7 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <img
            src={advikLogo}
            alt={settings.shopName}
            className="h-14 w-auto mx-auto object-contain select-none"
          />
          <h1 className="text-2xl font-extrabold text-[#173F2A]">{settings.shopName}</h1>
          <p className="text-xs font-semibold text-[#6B7D72] uppercase tracking-wider">
            Admin Panel Login
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#25332B] mb-1.5">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#173F2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/25"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#25332B] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6B7D72] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#173F2A]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#173F2A]/25"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7D72] hover:text-[#173F2A]"
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#EEF5F0] border border-[#ABD0B9] text-xs text-[#173F2A]">
            <p className="font-bold">Demo Admin Credentials:</p>
            <p className="mt-0.5 font-mono">Email: advik@advikkrushikendra.in</p>
            <p className="font-mono">Password: admin123</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#173F2A] hover:bg-[#1F5638] text-white font-extrabold text-sm transition-colors disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[#173F2A]/10">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A5B51] hover:text-[#173F2A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
