import React, { useState, useEffect, useMemo } from 'react';
import { auditService } from '../../services/index.ts';
import { useAuth } from '../../context/AuthContext.tsx';

export const AuditLogsView: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchLogs = async () => {
    setIsRefreshing(true);
    setFetchError(null);
    try {
      const data = await auditService.getAuditLogs();
      setLogs(data || []);
    } catch (err: any) {
      console.warn('Audit logs load notice:', err?.message);
      setFetchError(err?.message || 'Unable to retrieve audit logs at this time.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [user]);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchModule = selectedModule === 'ALL' || log.module === selectedModule;
      const matchSearch =
        !searchQuery ||
        log.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.recordType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.metadata?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchModule && matchSearch;
    });
  }, [logs, selectedModule, searchQuery]);

  const handleExportCSV = () => {
    if (!logs.length) return;
    const headers = ['Timestamp', 'Role', 'Action', 'Module', 'Record Type', 'Previous State', 'New State', 'Metadata'];
    const rows = filteredLogs.map((l) => [
      `"${new Date(l.createdAt).toISOString()}"`,
      `"${l.role || ''}"`,
      `"${l.action || ''}"`,
      `"${l.module || ''}"`,
      `"${l.recordType || ''}"`,
      `"${l.previousState || ''}"`,
      `"${l.newState || ''}"`,
      `"${(l.metadata || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `TNU_PMS_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const modules = ['ALL', 'KRA', 'ECM', 'GROUP_D', 'MATRIX', 'AUTH'];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
      {/* Header and Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30]">Institutional Audit Trail & Governance Logs</h2>
          <p className="text-xs text-[#747686]">
            Cryptographically timestamped action logs across ratings, approvals, score sheets, and logins for statutory compliance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchLogs}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg border border-[#e5eeff] bg-white text-xs font-semibold text-[#1d4ed8] hover:bg-[#eff4ff] flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span className={`material-symbols-outlined text-sm ${isRefreshing ? 'animate-spin' : ''}`}>sync</span>
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 rounded-lg bg-[#0037b0] text-white text-xs font-semibold hover:bg-[#002f99] flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            <span>Export CSV (NAAC/UGC)</span>
          </button>
        </div>
      </div>

      {/* Error Banner if any */}
      {fetchError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-red-600">error</span>
            <span>{fetchError}</span>
          </div>
          <button
            type="button"
            onClick={fetchLogs}
            className="text-xs font-semibold text-red-800 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Metrics strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm">
          <span className="text-[11px] font-semibold text-[#747686] uppercase tracking-wider">Total Recorded Events</span>
          <p className="text-2xl font-extrabold text-[#0b1c30] mt-1">{logs.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm">
          <span className="text-[11px] font-semibold text-[#747686] uppercase tracking-wider">Filtered View Count</span>
          <p className="text-2xl font-extrabold text-[#1d4ed8] mt-1">{filteredLogs.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm">
          <span className="text-[11px] font-semibold text-[#747686] uppercase tracking-wider">Compliance Status</span>
          <p className="text-sm font-bold text-emerald-700 mt-2 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Immutable & Active
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm">
          <span className="text-[11px] font-semibold text-[#747686] uppercase tracking-wider">Appraisal Cycle</span>
          <p className="text-sm font-bold text-[#0b1c30] mt-2">AY 2026–27 (Cycle III)</p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-[#e5eeff] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Module chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-[#434655] mr-1">Module:</span>
          {modules.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedModule(m)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedModule === m
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-[#eff4ff] text-[#434655] hover:bg-[#dce9ff]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[260px]">
          <span className="material-symbols-outlined text-sm absolute left-3 top-2.5 text-[#747686]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search action, role, record..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#e5eeff] focus:outline-none focus:ring-1 focus:ring-[#1d4ed8]"
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden text-xs border border-[#e5eeff]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eff4ff] text-[#434655] font-semibold border-b border-[#e5eeff]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Record Type</th>
                <th className="py-3 px-4">Transition</th>
                <th className="py-3 px-4">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff4ff] text-[#0b1c30]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#747686]">
                    No audit records match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#eff4ff]/40 transition-colors">
                    <td className="py-3 px-4 text-[#747686] whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#eff4ff] text-[#1d4ed8] font-bold text-[10px]">
                        {log.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#0b1c30]">{log.action}</td>
                    <td className="py-3 px-4 text-[#434655]">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {log.module}
                      </span>
                    </td>
                    <td className="py-3 px-4">{log.recordType}</td>
                    <td className="py-3 px-4">
                      {log.previousState && <span className="text-[#747686]">{log.previousState} → </span>}
                      <span className="font-bold text-emerald-700">{log.newState || 'N/A'}</span>
                    </td>
                    <td className="py-3 px-4 text-[#747686] max-w-xs truncate" title={log.metadata}>
                      {log.metadata || '--'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
