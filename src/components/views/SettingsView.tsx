import React from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { useNavigate } from 'react-router-dom';

export const SettingsView: React.FC = () => {
  const { user, isDemoMode, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30]">Institutional Workspace & Settings</h2>
          <p className="text-xs text-[#747686]">
            Session telemetry, active governance identity, and user preferences
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="px-3 py-1.5 rounded-lg border border-[#c4c5d7] bg-white text-[#0b1c30] text-xs font-semibold hover:bg-slate-50 transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">dashboard</span>
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-[#e5eeff] p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-[#eff4ff]">
          <div className="w-16 h-16 rounded-2xl bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center font-bold text-2xl shadow-sm">
            {user?.name ? user.name.charAt(0) : 'U'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#0b1c30]">{user?.name}</h3>
            <p className="text-xs text-[#434655] font-medium">{user?.designation} • {user?.departmentName || 'The Neotia University'}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#dce9ff] text-[#1d4ed8]">
                Role: {user?.role}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-[#f0f4f8] text-[#434655]">
                ID: {user?.employeeId || user?.employeeCode}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] space-y-1">
            <span className="text-[#747686] font-medium">Official University Email</span>
            <p className="font-semibold text-[#0b1c30]">{user?.email || 'user@tnu.edu.in'}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] space-y-1">
            <span className="text-[#747686] font-medium">Session Status</span>
            <p className="font-semibold text-emerald-700 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Active JWT Bearer Session (Verified)
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] space-y-1">
            <span className="text-[#747686] font-medium">Environment Mode</span>
            <p className="font-semibold text-[#0b1c30]">
              {isDemoMode ? 'Staging / Academic Evaluation Mode' : 'Production PERN Instance'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] space-y-1">
            <span className="text-[#747686] font-medium">Statutory Compliance</span>
            <p className="font-semibold text-[#0b1c30]">UGC PBAS 2018 Gazette Adherent</p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#eff4ff] flex justify-end">
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-[#bb0112] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span>Sign Out Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
