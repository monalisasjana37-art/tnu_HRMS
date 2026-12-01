import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { normalizeRouteBase } from '../../config/navigation.ts';
import { cycleService, notificationService } from '../../services/index.ts';

interface HeaderProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onToggleMobileSidebar?: () => void;
}

export const ROLE_DISPLAY_NAMES: Record<string, string> = {
  ADMIN: 'System Administrator',
  HR: 'Central HR Lead',
  HOD: 'Head of Department',
  DEAN: 'Academic Dean',
  VP_ADMIN: 'VP Administration',
  REPORTING_AUTHORITY: 'Reporting Authority',
  ECM_COORDINATOR: 'Secretariat Coordinator',
  ECM_COMMITTEE: 'Evaluation Committee',
  MANAGEMENT: 'University Management',
  FACULTY: 'Academic Faculty',
  EMPLOYEE: 'University Staff',
};

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onNavigate,
  onToggleMobileSidebar,
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [cycles, setCycles] = useState<any[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>('');
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const activePath = currentPath || location.pathname;

  // Load real appraisal cycles and unread notifications from PostgreSQL backend
  useEffect(() => {
    async function loadHeaderData() {
      try {
        const [cyclesData, notifsData] = await Promise.all([
          cycleService.getCycles().catch(() => []),
          notificationService.getNotifications().catch(() => []),
        ]);

        if (Array.isArray(cyclesData) && cyclesData.length > 0) {
          setCycles(cyclesData);
          const active = cyclesData.find((c) => c.status === 'ACTIVE') || cyclesData[0];
          setSelectedCycleId(active.id);
        } else {
          setCycles([{ id: 'default', name: 'Academic Year 2026–27', academicYear: '2026–27' }]);
          setSelectedCycleId('default');
        }

        if (Array.isArray(notifsData)) {
          const unread = notifsData.filter((n: any) => !n.isRead).length;
          setUnreadCount(unread);
        }
      } catch (err) {
        console.error('Failed to load header context data:', err);
      }
    }
    loadHeaderData();
  }, [user]);

  // Dynamic, URL-aware breadcrumbs
  const getBreadcrumbs = () => {
    const raw = activePath.replace(/^\/+/, '');
    if (!raw || raw === 'dashboard') {
      return [{ label: 'Dashboard', path: '/dashboard' }];
    }

    const segments = raw.split('/');
    const base = normalizeRouteBase(segments[0]);
    const crumbs: { label: string; path: string }[] = [];

    switch (base) {
      case 'group-d':
        crumbs.push({ label: 'Group-D Appraisal', path: '/group-d' });
        break;
      case 'kras':
        crumbs.push({ label: 'KRA / KPI Management', path: '/kras' });
        break;
      case 'faculty-ecm':
        crumbs.push({ label: 'Faculty ECM Docket', path: '/faculty-ecm' });
        break;
      case 'evaluation-matrix':
        crumbs.push({ label: 'Evaluation Matrix', path: '/evaluation-matrix' });
        break;
      case 'approvals':
        crumbs.push({ label: 'Action & Approvals Desk', path: '/approvals' });
        break;
      case 'employees':
        crumbs.push({ label: 'Employee Directory', path: '/employees' });
        break;
      case 'reports':
        crumbs.push({ label: 'Reports & Analytics', path: '/reports' });
        break;
      case 'pbas-report':
        crumbs.push({ label: 'UGC PBAS Dossier', path: '/pbas-report' });
        break;
      case 'governance':
        crumbs.push({ label: 'Appeals & Governance', path: '/governance' });
        break;
      case 'notifications':
        crumbs.push({ label: 'Notifications', path: '/notifications' });
        break;
      case 'audit-logs':
        crumbs.push({ label: 'Audit Trail', path: '/audit-logs' });
        break;
      case 'settings':
        crumbs.push({ label: 'Settings', path: '/settings' });
        break;
      default:
        crumbs.push({ label: segments[0], path: `/${segments[0]}` });
    }

    if (segments.length > 1 && segments[1]) {
      const recordId = decodeURIComponent(segments[1]);
      crumbs.push({
        label: recordId,
        path: `/${segments[0]}/${segments[1]}`,
      });
    }

    return crumbs;
  };

  const handleNav = (path: string) => {
    navigate(path);
    if (onNavigate) {
      onNavigate(path);
    }
  };

  const handleLogout = async () => {
    setIsProfileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const breadcrumbs = getBreadcrumbs();

  // Compute initials avatar
  const getInitials = (name?: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const roleLabel =
    user?.role === 'EMPLOYEE' && user?.employeeType === 'GROUP_D'
      ? 'Staff (Group-D)'
      : ROLE_DISPLAY_NAMES[user?.role || ''] || user?.role || 'Employee';

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-[#e5eeff] shadow-[0_1px_4px_rgba(0,0,0,0.03)] z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Drawer Button & Dynamic Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-[#434655] hover:bg-[#eff4ff] hover:text-[#0b1c30] transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#434655] truncate">
          <span
            onClick={() => handleNav('/dashboard')}
            className="font-semibold text-[#1d4ed8] cursor-pointer hover:underline flex items-center gap-1 shrink-0"
          >
            <span className="material-symbols-outlined text-base">dashboard</span>
            <span className="hidden sm:inline">Module III</span>
          </span>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <span className="text-[#94a3b8] shrink-0">/</span>
              <span
                onClick={() => handleNav(crumb.path)}
                className={`truncate font-medium cursor-pointer transition-colors ${
                  idx === breadcrumbs.length - 1
                    ? 'text-[#0b1c30] font-bold pointer-events-none'
                    : 'text-[#545c72] hover:text-[#1d4ed8]'
                }`}
              >
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right: Academic Cycle Context, Notifications, Authenticated Identity Chip */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Real Appraisal Cycle Context Filter */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#eff4ff] border border-[#dce9ff]">
          <span className="material-symbols-outlined text-[#1d4ed8] text-sm">calendar_month</span>
          <span className="text-[11px] text-[#545c72] font-semibold">Cycle:</span>
          <select
            value={selectedCycleId}
            onChange={(e) => setSelectedCycleId(e.target.value)}
            className="bg-transparent text-xs text-[#0b1c30] font-bold focus:outline-none cursor-pointer pr-1"
          >
            {cycles.map((c) => (
              <option key={c.id} value={c.id}>
                {c.academicYear || c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Notifications Icon with Real Database Unread Indicator */}
        <button
          type="button"
          onClick={() => handleNav('/notifications')}
          className="relative p-2 rounded-lg text-[#545c72] hover:bg-[#eff4ff] hover:text-[#1d4ed8] transition-colors cursor-pointer"
          title="Notifications & Alerts"
          aria-label="View notifications"
        >
          <span className="material-symbols-outlined text-xl">notifications</span>
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#bb0112] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#bb0112]"></span>
            </span>
          )}
        </button>

        {/* Non-Interactive Authenticated Persona Identity Chip */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-[#eff4ff] border border-transparent hover:border-[#dce9ff] transition-all cursor-pointer text-left"
            title="Authenticated Account"
            aria-expanded={isProfileMenuOpen}
          >
            {/* User Avatar with Real Initials */}
            <div className="w-8 h-8 rounded-lg bg-[#0b192c] text-white flex items-center justify-center font-bold text-xs shadow-xs border border-white/20 shrink-0">
              {getInitials(user?.name)}
            </div>

            {/* Non-Interactive Persona Label */}
            <div className="hidden sm:block leading-tight max-w-[170px]">
              <div className="text-xs font-bold text-[#0b1c30] truncate">
                {user?.name || 'Authenticated User'}
              </div>
              <div className="text-[10px] text-[#545c72] flex items-center gap-1 truncate font-medium">
                <span className="font-mono text-[#1d4ed8] font-semibold">{user?.employeeId}</span>
                <span>•</span>
                <span className="truncate">{roleLabel}</span>
              </div>
            </div>

            <span className="material-symbols-outlined text-sm text-[#747686] hidden sm:inline">
              expand_more
            </span>
          </button>

          {/* Secure User Dropdown Menu */}
          {isProfileMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#e5eeff] py-2 z-50 animate-fadeIn">
              <div className="px-3.5 py-2 border-b border-[#f1f5f9] space-y-0.5">
                <p className="text-xs font-bold text-[#0b1c30] truncate">{user?.name}</p>
                <p className="text-[11px] text-[#64748b] truncate">{user?.email}</p>
                <div className="pt-1">
                  <span className="inline-block px-2 py-0.5 bg-[#eff4ff] text-[#1d4ed8] font-bold text-[10px] rounded-md border border-[#dce9ff]">
                    {roleLabel}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    handleNav('/dashboard');
                  }}
                  className="w-full px-3.5 py-2 text-xs font-medium text-[#434655] hover:bg-[#eff4ff] hover:text-[#1d4ed8] flex items-center gap-2 text-left cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-base">dashboard</span>
                  <span>My Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    handleNav('/notifications');
                  }}
                  className="w-full px-3.5 py-2 text-xs font-medium text-[#434655] hover:bg-[#eff4ff] hover:text-[#1d4ed8] flex items-center gap-2 text-left cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-base">notifications</span>
                  <span>Notifications ({unreadCount})</span>
                </button>
              </div>

              <div className="border-t border-[#f1f5f9] pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3.5 py-2 text-xs font-bold text-[#bb0112] hover:bg-red-50 flex items-center gap-2 text-left cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-base">logout</span>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
