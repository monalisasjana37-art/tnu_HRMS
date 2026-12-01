import { UserRoleType } from '../context/AuthContext.tsx';

export interface NavItem {
  id: string;
  path: string;
  label: string;
  icon: string;
  badgeKey?: 'pendingApprovals' | 'unreadNotifications';
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const ROLE_NAVIGATION: Record<UserRoleType, NavItem[]> = {
  FACULTY: [
    { id: 'dashboard', path: '/dashboard', label: 'Faculty Dashboard', icon: 'dashboard' },
    { id: 'kra', path: '/kras', label: 'My KRAs & Goals', icon: 'flag' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Self-Appraisal & ECM', icon: 'school' },
    { id: 'pbas', path: '/pbas-report', label: 'UGC PBAS Dossier', icon: 'menu_book' },
    { id: 'stage5', path: '/governance', label: 'Appeals & 360°', icon: 'gavel' },
    { id: 'approvals', path: '/approvals', label: 'My Approvals', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  REPORTING_AUTHORITY: [
    { id: 'dashboard', path: '/dashboard', label: 'Supervisor Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'Pending Reviews', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'kra', path: '/kras', label: 'Team KRAs & Goals', icon: 'flag' },
    { id: 'group-d', path: '/group-d', label: 'Staff Evaluations', icon: 'assignment' },
    { id: 'employees', path: '/employees', label: 'My Direct Reports', icon: 'groups' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  HOD: [
    { id: 'dashboard', path: '/dashboard', label: 'HOD Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'HOD Approval Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'kra', path: '/kras', label: 'Department KRAs', icon: 'flag' },
    { id: 'group-d', path: '/group-d', label: 'Group-D Reviews', icon: 'assignment' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Faculty ECM Verification', icon: 'verified' },
    { id: 'pbas', path: '/pbas-report', label: 'UGC PBAS Dossiers', icon: 'menu_book' },
    { id: 'employees', path: '/employees', label: 'Department Directory', icon: 'groups' },
    { id: 'reports', path: '/reports', label: 'Department Reports', icon: 'analytics' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  DEAN: [
    { id: 'dashboard', path: '/dashboard', label: 'Dean Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'Dean Oversight Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'matrix', path: '/evaluation-matrix', label: 'School Matrices', icon: 'tune' },
    { id: 'ecm', path: '/faculty-ecm', label: 'School Faculty ECMs', icon: 'school' },
    { id: 'pbas', path: '/pbas-report', label: 'UGC PBAS Dossiers', icon: 'menu_book' },
    { id: 'employees', path: '/employees', label: 'School Faculty Roster', icon: 'groups' },
    { id: 'reports', path: '/reports', label: 'School Performance', icon: 'analytics' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  HR: [
    { id: 'dashboard', path: '/dashboard', label: 'HR Lead Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'HR Verification Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'kra', path: '/kras', label: 'KRA Management', icon: 'flag' },
    { id: 'group-d', path: '/group-d', label: 'Group-D Operations', icon: 'assignment' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Faculty ECM Dossiers', icon: 'school' },
    { id: 'matrix', path: '/evaluation-matrix', label: 'Evaluation Matrices', icon: 'tune' },
    { id: 'pbas', path: '/pbas-report', label: 'UGC PBAS Dossiers', icon: 'menu_book' },
    { id: 'employees', path: '/employees', label: 'Employee Master', icon: 'groups' },
    { id: 'reports', path: '/reports', label: 'HR Analytics', icon: 'analytics' },
    { id: 'audit', path: '/audit-logs', label: 'Audit Trail', icon: 'history' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  VP_ADMIN: [
    { id: 'dashboard', path: '/dashboard', label: 'VP Admin Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'VP Executive Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'group-d', path: '/group-d', label: 'Group-D Endorsements', icon: 'assignment' },
    { id: 'employees', path: '/employees', label: 'Campus Staff Roster', icon: 'groups' },
    { id: 'reports', path: '/reports', label: 'Estate & Admin Reports', icon: 'analytics' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  ECM_COORDINATOR: [
    { id: 'dashboard', path: '/dashboard', label: 'Secretariat Dashboard', icon: 'dashboard' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Committee Coordination', icon: 'school' },
    { id: 'approvals', path: '/approvals', label: 'Secretariat Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'matrix', path: '/evaluation-matrix', label: 'Matrix Compilation', icon: 'tune' },
    { id: 'employees', path: '/employees', label: 'Faculty Directory', icon: 'groups' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  ECM_COMMITTEE: [
    { id: 'dashboard', path: '/dashboard', label: 'Committee Dashboard', icon: 'dashboard' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Assigned ECM Panels', icon: 'school' },
    { id: 'approvals', path: '/approvals', label: 'Scoring Queue', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  MANAGEMENT: [
    { id: 'dashboard', path: '/dashboard', label: 'Executive Dashboard', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'Executive Sign-Off', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'matrix', path: '/evaluation-matrix', label: 'Final Decision Matrices', icon: 'tune' },
    { id: 'stage5', path: '/governance', label: 'Grievance & 360 Council', icon: 'gavel' },
    { id: 'reports', path: '/reports', label: 'Institutional Analytics', icon: 'analytics' },
    { id: 'audit', path: '/audit-logs', label: 'University Audit Log', icon: 'history' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  ADMIN: [
    { id: 'dashboard', path: '/dashboard', label: 'System Administration', icon: 'dashboard' },
    { id: 'approvals', path: '/approvals', label: 'Global Approvals', icon: 'fact_check', badgeKey: 'pendingApprovals' },
    { id: 'kra', path: '/kras', label: 'KRAs / KPIs', icon: 'flag' },
    { id: 'group-d', path: '/group-d', label: 'Group-D Staff', icon: 'assignment' },
    { id: 'ecm', path: '/faculty-ecm', label: 'Faculty ECMs', icon: 'school' },
    { id: 'matrix', path: '/evaluation-matrix', label: 'Evaluation Matrices', icon: 'tune' },
    { id: 'pbas', path: '/pbas-report', label: 'UGC PBAS Dossiers', icon: 'menu_book' },
    { id: 'stage5', path: '/governance', label: 'Statutory Grievances & 360', icon: 'gavel' },
    { id: 'employees', path: '/employees', label: 'Employees Master', icon: 'groups' },
    { id: 'reports', path: '/reports', label: 'Reports & BI', icon: 'analytics' },
    { id: 'audit', path: '/audit-logs', label: 'Audit Trail', icon: 'history' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
  EMPLOYEE: [
    { id: 'dashboard', path: '/dashboard', label: 'Staff Dashboard', icon: 'dashboard' },
    { id: 'kra', path: '/kras', label: 'My KRAs & Goals', icon: 'flag' },
    { id: 'group-d', path: '/group-d', label: 'My Evaluations', icon: 'assignment' },
    { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
  ],
};

export const GROUP_D_NAVIGATION: NavItem[] = [
  { id: 'dashboard', path: '/dashboard', label: 'Group-D Dashboard', icon: 'dashboard' },
  { id: 'group-d', path: '/group-d', label: 'Monthly Evaluations', icon: 'assignment' },
  { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
];

export const GENERAL_EMPLOYEE_NAVIGATION: NavItem[] = [
  { id: 'dashboard', path: '/dashboard', label: 'Employee Dashboard', icon: 'dashboard' },
  { id: 'kra', path: '/kras', label: 'My KRAs & Goals', icon: 'flag' },
  { id: 'quarterly', path: '/kras', label: 'Quarterly Reviews', icon: 'fact_check' },
  { id: 'performance', path: '/employees', label: 'Performance Dossier', icon: 'history_edu' },
  { id: 'notifications', path: '/notifications', label: 'Notifications', icon: 'notifications', badgeKey: 'unreadNotifications' },
];

/**
 * Returns persona-aware navigation items taking employeeType into account for EMPLOYEE role
 */
export function getNavItemsForUser(role?: UserRoleType, employeeType?: string | null): NavItem[] {
  if (!role) return ROLE_NAVIGATION.FACULTY;
  if (role === 'EMPLOYEE') {
    if (employeeType === 'GROUP_D') {
      return GROUP_D_NAVIGATION;
    }
    return GENERAL_EMPLOYEE_NAVIGATION;
  }
  return ROLE_NAVIGATION[role] || ROLE_NAVIGATION.FACULTY;
}

/**
 * Normalizes any route string or legacy path to standard root segment
 */
export function normalizeRouteBase(path: string): string {
  const clean = path.replace(/^\/+/, '').split('/')[0];
  switch (clean) {
    case 'group-d-appraisal':
    case 'group-d':
      return 'group-d';
    case 'kra-kpi-appraisal':
    case 'kras':
      return 'kras';
    case 'faculty-ecm':
      return 'faculty-ecm';
    case 'evaluation-matrix':
      return 'evaluation-matrix';
    case 'my-approvals':
    case 'approvals':
      return 'approvals';
    case 'reports-and-analytics':
    case 'reports':
      return 'reports';
    case 'pbas-report-generator':
    case 'pbas-report':
      return 'pbas-report';
    case 'stage5-governance':
    case 'governance':
      return 'governance';
    case 'audit-logs':
      return 'audit-logs';
    case 'employees':
      return 'employees';
    case 'notifications':
      return 'notifications';
    case 'dashboard':
    case '':
      return 'dashboard';
    case 'login':
      return 'login';
    case 'settings':
      return 'settings';
    case 'admin':
      return 'admin';
    default:
      return clean;
  }
}

export function isPathAllowedForRole(path: string, role?: UserRoleType, employeeType?: string | null): boolean {
  if (!role) return false;
  if (role === 'ADMIN') return true;

  const base = normalizeRouteBase(path);

  // Common universal paths
  if (base === 'dashboard' || base === 'login' || base === 'settings') {
    return true;
  }

  // Admin-only route (ADMIN role already handled above)
  if (base === 'admin') {
    return false;
  }

  const allowedNav = getNavItemsForUser(role, employeeType);
  if (!allowedNav) return false;

  return allowedNav.some((item) => {
    const itemBase = normalizeRouteBase(item.path);
    return itemBase === base;
  });
}
