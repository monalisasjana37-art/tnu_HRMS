import React from 'react';
import { UserRoleType } from '../../context/AuthContext.tsx';

interface ForbiddenViewProps {
  path: string;
  userRole?: UserRoleType;
  onNavigateHome: () => void;
  onOpenLoginModal: () => void;
}

export const ForbiddenView: React.FC<ForbiddenViewProps> = ({
  path,
  userRole,
  onNavigateHome,
  onOpenLoginModal,
}) => {
  return (
    <div className="p-8 max-w-2xl mx-auto my-12 bg-white rounded-2xl border border-red-200 shadow-sm text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
        <span className="material-symbols-outlined text-3xl">gpp_bad</span>
      </div>

      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold uppercase tracking-wider">
          403 Forbidden Access
        </span>
        <h2 className="text-xl font-bold text-[#0b1c30]">
          Unauthorized Resource Requested
        </h2>
        <p className="text-sm text-[#434655] max-w-md mx-auto">
          The route <span className="font-mono font-semibold text-red-700 bg-red-50 px-1.5 py-0.5 rounded">/{path}</span> is restricted.
          Your authenticated institutional role (<span className="font-semibold text-[#1d4ed8]">{userRole || 'ANONYMOUS'}</span>) does not possess authorization privileges to view this module.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[#f8f9ff] border border-[#e5eeff] text-left text-xs text-[#434655] space-y-1">
        <p className="font-semibold text-[#0b1c30]">Security Policy Enforcement:</p>
        <p>• Role-Based Access Control (RBAC) is strictly enforced per TNU Governance SOPs.</p>
        <p>• Resource boundaries and departmental scopes prevent unauthorized access.</p>
        <p>• Switch to an authorized persona or contact the HRMS Administrator (CIO Office).</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="px-4 py-2 bg-[#1d4ed8] hover:bg-[#0037b0] text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">dashboard</span>
          <span>Return to Dashboard</span>
        </button>
        <button
          type="button"
          onClick={onOpenLoginModal}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#c4c5d7] text-[#0b1c30] text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">switch_account</span>
          <span>Switch Persona</span>
        </button>
      </div>
    </div>
  );
};

export default ForbiddenView;
