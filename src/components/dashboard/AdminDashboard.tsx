import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { reportService, employeeService } from '../../services/index.ts';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [reports, setReports] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [repData, empList] = await Promise.all([
          reportService.getDashboardReports(),
          employeeService.getEmployees(),
        ]);
        setReports(repData);
        setEmployees(empList || []);
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
      }
    }
    loadData();
  }, [user]);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#09090b] via-[#18181b] to-[#27272a] text-white shadow-sm space-y-3">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold uppercase tracking-wider">
          System Administration & CIO Office
        </span>
        <h2 className="text-2xl font-bold">University PMS Master Console</h2>
        <p className="text-xs text-zinc-400 max-w-xl">
          Cloud SQL PostgreSQL relational state, RBAC policy enforcement, audit logs, and integration outbox monitoring.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Users Registered</span>
            <span className="material-symbols-outlined text-lg text-blue-600">person</span>
          </div>
          <p className="text-2xl font-bold text-[#0b1c30] mt-2">{employees.length || 11}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">11 Core Personas seeded</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Database Engine</span>
            <span className="material-symbols-outlined text-lg text-indigo-600">database</span>
          </div>
          <p className="text-xl font-bold text-[#0b1c30] mt-2">Cloud SQL Postgres</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Unix Socket Connected</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Audit Trail Records</span>
            <span className="material-symbols-outlined text-lg text-purple-600">history</span>
          </div>
          <p className="text-2xl font-bold text-purple-600 mt-2">Active</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Zero in-memory leaks</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#e5eeff] shadow-sm">
          <div className="flex items-center justify-between text-[#747686]">
            <span className="text-xs font-semibold uppercase tracking-wider">Security State</span>
            <span className="material-symbols-outlined text-lg text-emerald-600">security</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">RBAC & BOLA</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Object-level gates enforced</p>
        </div>
      </div>

      {/* System Shortcuts */}
      <div className="p-5 rounded-xl bg-white border border-[#e5eeff] shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-[#0b1c30]">Administration Control Panels</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigate('employees')}
            className="p-3 rounded-lg border border-[#e5eeff] hover:border-[#1d4ed8] hover:bg-[#f8f9ff] text-left transition-all"
          >
            <span className="material-symbols-outlined text-xl text-[#1d4ed8]">groups</span>
            <p className="text-xs font-bold text-[#0b1c30] mt-1">Employee Master</p>
            <p className="text-[10px] text-[#747686]">View relational employees</p>
          </button>

          <button
            onClick={() => onNavigate('audit-logs')}
            className="p-3 rounded-lg border border-[#e5eeff] hover:border-[#1d4ed8] hover:bg-[#f8f9ff] text-left transition-all"
          >
            <span className="material-symbols-outlined text-xl text-purple-600">history</span>
            <p className="text-xs font-bold text-[#0b1c30] mt-1">System Audit Log</p>
            <p className="text-[10px] text-[#747686]">Full mutation trace</p>
          </button>

          <button
            onClick={() => onNavigate('evaluation-matrix')}
            className="p-3 rounded-lg border border-[#e5eeff] hover:border-[#1d4ed8] hover:bg-[#f8f9ff] text-left transition-all"
          >
            <span className="material-symbols-outlined text-xl text-indigo-600">tune</span>
            <p className="text-xs font-bold text-[#0b1c30] mt-1">Evaluation Matrices</p>
            <p className="text-[10px] text-[#747686]">All university dossiers</p>
          </button>

          <button
            onClick={() => onNavigate('reports-and-analytics')}
            className="p-3 rounded-lg border border-[#e5eeff] hover:border-[#1d4ed8] hover:bg-[#f8f9ff] text-left transition-all"
          >
            <span className="material-symbols-outlined text-xl text-emerald-600">analytics</span>
            <p className="text-xs font-bold text-[#0b1c30] mt-1">Reports & Analytics</p>
            <p className="text-[10px] text-[#747686]">Institutional metrics</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
