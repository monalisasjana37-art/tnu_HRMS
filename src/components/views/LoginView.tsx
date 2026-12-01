import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';

export const LoginView: React.FC = () => {
  const { user, token, login, isLoading } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated and not loading, redirect to target route or dashboard
  if (!isLoading && user && token) {
    const from = (location.state as any)?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please provide your Employee ID / Email and Password.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please verify your Employee ID and password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col lg:flex-row bg-white text-[#0b1c30] antialiased selection:bg-[#1d4ed8] selection:text-white lg:overflow-hidden">
      {/* Left Panel: Official TNU Campus Gate Hero (Desktop ~51%) */}
      <div className="relative w-full lg:w-[51%] min-h-[280px] sm:min-h-[320px] lg:h-full flex flex-col justify-between overflow-hidden bg-[#0b192c] shrink-0">
        {/* Background Campus Photograph (Vivid, uncompressed, preserving architectural colors) */}
        <img
          src={`${import.meta.env.BASE_URL}assets/TNU_GATE.png`}
          alt="The Neotia University Campus Gate"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Subtle Dark Gradient Overlay focused primarily toward bottom for text contrast while keeping architecture & trees visible */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

        {/* Top Header Tag */}
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex items-center gap-2.5">
          <div className="px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold tracking-widest uppercase">
            The Neotia University
          </div>
          <span className="text-white/60 text-xs hidden sm:inline">•</span>
          <span className="text-white/90 text-xs font-medium tracking-wide hidden sm:inline">
            Module III — Performance Management
          </span>
        </div>

        {/* Hero Institutional Copy */}
        <div className="relative z-10 p-6 sm:p-8 lg:p-12 space-y-3 max-w-xl pb-8 sm:pb-10 lg:pb-12">
          <div className="space-y-0.5 sm:space-y-1">
            <h1 className="font-extrabold text-white tracking-tight leading-[0.98] drop-shadow-md text-[clamp(42px,3.3vw,64px)]">
              PEOPLE.
            </h1>
            <h1 className="font-extrabold text-[#93c5fd] tracking-tight leading-[0.98] drop-shadow-md text-[clamp(42px,3.3vw,64px)]">
              PERFORMANCE.
            </h1>
            <h1 className="font-extrabold text-white tracking-tight leading-[0.98] drop-shadow-md text-[clamp(42px,3.3vw,64px)]">
              PROGRESS.
            </h1>
          </div>
          <p className="text-sm sm:text-base text-slate-100 font-medium tracking-wide drop-shadow-sm pt-1">
            Empowering People • Enabling Excellence
          </p>
        </div>
      </div>

      {/* Right Panel: Official TNU Sign-In Form (Desktop ~49%) */}
      <div className="w-full lg:w-[49%] flex-1 lg:h-full flex items-center justify-center p-6 sm:p-8 lg:p-10 bg-white overflow-y-auto">
        <div className="w-full max-w-[480px] sm:max-w-[500px] mx-auto space-y-6 my-auto py-2">
          {/* Large Official TNU University Logo Header (Transparent Clean Asset, Seamless Integration) */}
          <div className="space-y-4 text-center">
            <img
              src={`${import.meta.env.BASE_URL}assets/tnu-logo-clean.png`}
              alt="The Neotia University"
              className="w-[300px] sm:w-[350px] lg:w-[360px] max-w-[85%] h-auto object-contain mx-auto"
            />
            <div>
              <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#0b1c30] tracking-tight leading-tight">
                HRMS Portal Sign In
              </h2>
              <p className="text-xs sm:text-sm text-[#545c72] mt-1.5 font-medium">
                Performance Management Automation System — Module III
              </p>
            </div>
          </div>

          {/* Contextual Error Notice */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5 animate-fadeIn">
              <span className="material-symbols-outlined text-base mt-0.5 text-red-600 shrink-0">error</span>
              <div className="flex-1 font-medium leading-relaxed">{error}</div>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleManualLogin} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#0b1c30] mb-2 uppercase tracking-wider">
                Employee ID or Institutional Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#747686] text-lg">
                  badge
                </span>
                <input
                  type="text"
                  required
                  autoFocus
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. EMP001, FAC001, or name@neotiauniversity.edu.in"
                  className="w-full pl-11 pr-4 h-[50px] sm:h-[54px] text-xs sm:text-sm font-medium rounded-xl bg-white text-[#0b1c30] border border-[#dce9ff] shadow-xs focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/20 focus:outline-none transition-all placeholder:text-[#94a3b8]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-[#0b1c30] uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#747686] text-lg">
                  lock
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your confidential password"
                  className="w-full pl-11 pr-11 h-[50px] sm:h-[54px] text-xs sm:text-sm font-medium rounded-xl bg-white text-[#0b1c30] border border-[#dce9ff] shadow-xs focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/20 focus:outline-none transition-all placeholder:text-[#94a3b8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#747686] hover:text-[#0b1c30] transition-colors p-1"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[52px] sm:h-[56px] px-6 bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs sm:text-sm font-bold tracking-wider uppercase rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Authenticating Identity...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Institutional Security & Confidentiality Footer */}
          <div className="pt-2 text-center text-xs text-[#747686] space-y-0.5">
            <p>© {new Date().getFullYear()} The Neotia University. All rights reserved.</p>
            <p className="text-[11px] text-[#94a3b8]">Authorized institutional access only.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
