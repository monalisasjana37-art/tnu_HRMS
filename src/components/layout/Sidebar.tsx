import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import {
  getNavItemsForUser,
  NavItem,
  normalizeRouteBase,
} from '../../config/navigation.ts';
import { ROLE_DISPLAY_NAMES } from './Header.tsx';

interface SidebarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  pendingApprovalsCount?: number;
  unreadCount?: number;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  onNavigate,
  pendingApprovalsCount = 0,
  unreadCount = 0,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role || 'FACULTY';
  const navItems: NavItem[] = getNavItemsForUser(role, user?.employeeType);

  const activePath = currentPath || location.pathname;
  const currentBase = normalizeRouteBase(activePath);

  const handleItemClick = (path: string) => {
    navigate(path);
    if (onNavigate) {
      onNavigate(path);
    }
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleLogout = async () => {
    if (onCloseMobile) onCloseMobile();
    await logout();
    navigate('/login', { replace: true });
  };

  // Get initials for avatar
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
      : ROLE_DISPLAY_NAMES[role] || role;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Shell */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-[#0b192c] text-[#eaf1ff] z-50 flex flex-col justify-between shadow-2xl transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Institutional University Brand Header */}
          <div
            className="p-4 flex items-center gap-3 bg-[#081220] cursor-pointer border-b border-[#1b2b44] select-none"
            onClick={() => handleItemClick('/dashboard')}
          >
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-xs border border-white/20">
              <img
                src={`${import.meta.env.BASE_URL}assets/TNU_LOGO.png`}
                alt="TNU Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xs font-extrabold text-white truncate tracking-wide uppercase leading-tight">
                The Neotia University
              </h1>
              <p className="text-[11px] text-[#93c5fa] font-medium truncate mt-0.5">
                Module III • PMS
              </p>
            </div>
          </div>

          {/* Persona Role Identity Banner */}
          <div className="px-4 py-2.5 bg-[#0e1e35] border-b border-[#1b2b44] flex items-center justify-between text-[11px]">
            <span className="text-[#94a3b8] font-medium">Workspace:</span>
            <span className="font-bold text-[#bfdbfe] px-2 py-0.5 rounded-md bg-[#1e3a8a]/60 border border-[#3b82f6]/30 truncate max-w-[130px]">
              {roleLabel}
            </span>
          </div>

          {/* Navigation Items (Persona-Scoped & Scrollbar-Hidden) */}
          <nav className="flex-1 px-3 py-3 space-y-1.5 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const itemBase = normalizeRouteBase(item.path);
              const isActive = currentBase === itemBase;

              let badge = null;
              if (item.badgeKey === 'pendingApprovals' && pendingApprovalsCount > 0) {
                badge = (
                  <span className="bg-[#bb0112] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                    {pendingApprovalsCount}
                  </span>
                );
              } else if (item.badgeKey === 'unreadNotifications' && unreadCount > 0) {
                badge = (
                  <span className="bg-[#2563eb] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                    {unreadCount}
                  </span>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.path)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1d4ed8] text-white shadow-md shadow-[#1d4ed8]/30 font-bold'
                      : 'text-[#94a3b8] hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span
                      className={`material-symbols-outlined text-lg shrink-0 ${
                        isActive ? 'text-white' : 'text-[#60a5fa]'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  {badge}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer & Sign Out */}
        <div className="p-3.5 border-t border-[#1b2b44] bg-[#081220]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-lg bg-[#1d4ed8] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs border border-white/20">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate leading-tight">
                  {user?.name || 'User'}
                </p>
                <p className="text-[10px] text-[#94a3b8] truncate font-mono mt-0.5">
                  {user?.employeeId}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#f87171] hover:bg-white/5 transition-colors cursor-pointer shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
