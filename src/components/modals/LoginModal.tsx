import React, { useState } from 'react';
import { useAuth, DemoAccount } from '../../context/AuthContext.tsx';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { user, login, logout, demoAccounts, isDemoMode } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(identifier, password);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemo = async (acc: DemoAccount) => {
    setError(null);
    setLoading(true);
    try {
      await login(acc.employeeId, acc.demoPassword);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to switch user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1c30]/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-2xl">account_circle</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#0b1c30]">Role & Persona Switcher</h3>
              <p className="text-xs text-[#747686]">The Neotia University Module III PERN System</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#eff4ff] text-[#747686] hover:text-[#0b1c30]"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Current Active User Status */}
        {user && (
          <div className="p-3 rounded-xl bg-[#eff4ff] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <div>
                <p className="text-xs font-bold text-[#0b1c30]">
                  Logged In: {user.name} ({user.employeeId})
                </p>
                <p className="text-[11px] text-[#434655]">
                  Role: <span className="font-semibold text-[#1d4ed8]">{user.role}</span> • {user.designation}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="px-2.5 py-1 text-xs text-[#bb0112] hover:bg-red-50 rounded font-semibold transition-colors"
            >
              Log Out
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Quick Demo Personas Roster */}
        {isDemoMode && demoAccounts.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#747686]">
                One-Click Demo Personas:
              </p>
              <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                DEMO_MODE ACTIVE
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.map((acc) => (
                <div
                  key={acc.id}
                  onClick={() => handleSelectDemo(acc)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    user?.employeeId === acc.employeeId
                      ? 'border-[#1d4ed8] bg-[#eff4ff]/80 shadow-sm ring-1 ring-[#1d4ed8]'
                      : 'border-[#c4c5d7]/50 hover:border-[#1d4ed8] hover:bg-[#f8f9ff]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0b1c30] truncate">{acc.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-[#1d4ed8] font-semibold border">
                      {acc.employeeId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-[11px] text-[#434655]">
                    <span className="truncate">{acc.designation}</span>
                    <span className="font-semibold text-emerald-700 text-[10px]">{acc.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-slate-500">lock</span>
            <span>Production Mode: Demo persona switching is restricted. Enter institutional credentials below.</span>
          </div>
        )}

        {/* Manual Login Form */}
        <div className="pt-2 border-t border-[#e5eeff]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#747686] mb-2">
            Or Sign In Manually:
          </p>
          <form onSubmit={handleManualLogin} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#434655] mb-1">
                  Employee ID or Email
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. FAC001 or rahul.sen@neotiauniv.ac.in"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#c4c5d7] text-xs text-[#0b1c30] focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#434655] mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password@123"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#c4c5d7] text-xs text-[#0b1c30] focus:ring-2 focus:ring-[#1d4ed8] outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-[#747686]">Demo Password: Password@123</span>
              <button
                type="submit"
                disabled={loading || !identifier}
                className="px-4 py-1.5 bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
