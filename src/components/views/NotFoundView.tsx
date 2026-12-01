import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const NotFoundView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="p-8 max-w-2xl mx-auto my-12 bg-white rounded-2xl border border-[#e5eeff] shadow-sm text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-[#eff4ff] text-[#1d4ed8] flex items-center justify-center font-bold">
        <span className="material-symbols-outlined text-3xl">travel_explore</span>
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full bg-[#eff4ff] text-[#0037b0] text-xs font-bold uppercase tracking-wider">
          404 Route Not Found
        </span>
        <h2 className="text-xl font-bold text-[#0b1c30]">
          Requested Page Does Not Exist
        </h2>
        <p className="text-sm text-[#434655] max-w-md mx-auto">
          The requested URL <span className="font-mono font-semibold text-[#1d4ed8] bg-[#eff4ff] px-1.5 py-0.5 rounded">{location.pathname}</span> was not found in The Neotia University Module III Performance Management System.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] text-left text-xs text-[#434655] space-y-1">
        <p className="font-semibold text-[#0b1c30]">Possible Causes:</p>
        <p>• The appraisal or dossier record may have been archived or re-indexed.</p>
        <p>• The deep link URL contains an invalid record identifier or mistyped path.</p>
        <p>• Return to the Evaluation Dashboard or consult your supervisor.</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">dashboard</span>
          <span>Back to Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#c4c5d7] text-[#0b1c30] text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Go Back</span>
        </button>
      </div>
    </div>
  );
};
