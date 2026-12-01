import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { normalizeRouteBase } from '../../config/navigation.ts';

// Specialized Domain Dashboards
import { FacultyDashboard } from '../dashboard/FacultyDashboard.tsx';
import { HODDashboard } from '../dashboard/HODDashboard.tsx';
import { DeanDashboard } from '../dashboard/DeanDashboard.tsx';
import { ReportingAuthorityDashboard } from '../dashboard/ReportingAuthorityDashboard.tsx';
import { HRDashboard } from '../dashboard/HRDashboard.tsx';
import { VPAdminDashboard } from '../dashboard/VPAdminDashboard.tsx';
import { ECMCommitteeDashboard } from '../dashboard/ECMCommitteeDashboard.tsx';
import { ECMCoordinatorDashboard } from '../dashboard/ECMCoordinatorDashboard.tsx';
import { ManagementDashboard } from '../dashboard/ManagementDashboard.tsx';
import { AdminDashboard } from '../dashboard/AdminDashboard.tsx';

// Dedicated Employee Persona Dashboards
import { GeneralEmployeeDashboard } from '../dashboard/GeneralEmployeeDashboard.tsx';
import { GroupDEmployeeDashboard } from '../dashboard/GroupDEmployeeDashboard.tsx';

// Real-Time Deadlines & Cutoffs Widget
import { UpcomingDeadlinesWidget } from '../common/UpcomingDeadlinesWidget.tsx';

interface DashboardViewProps {
  onNavigate?: (path: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || 'FACULTY';
  const employeeType = user?.employeeType;

  const handleNav = (path: string) => {
    const base = normalizeRouteBase(path);
    const target = base === 'dashboard' ? '/dashboard' : `/${base}`;
    navigate(target);
    if (onNavigate) {
      onNavigate(path);
    }
  };

  // Central Persona & Employee Classification Resolver
  const renderPersonaDashboard = () => {
    switch (role) {
      case 'ADMIN':
        return <AdminDashboard onNavigate={handleNav} />;
      case 'HR':
        return <HRDashboard onNavigate={handleNav} />;
      case 'HOD':
        return <HODDashboard onNavigate={handleNav} />;
      case 'DEAN':
        return <DeanDashboard onNavigate={handleNav} />;
      case 'VP_ADMIN':
        return <VPAdminDashboard onNavigate={handleNav} />;
      case 'REPORTING_AUTHORITY':
        return <ReportingAuthorityDashboard onNavigate={handleNav} />;
      case 'ECM_COORDINATOR':
        return <ECMCoordinatorDashboard onNavigate={handleNav} />;
      case 'ECM_COMMITTEE':
        return <ECMCommitteeDashboard onNavigate={handleNav} />;
      case 'MANAGEMENT':
        return <ManagementDashboard onNavigate={handleNav} />;
      case 'FACULTY':
        return <FacultyDashboard onNavigate={handleNav} />;
      case 'EMPLOYEE':
        if (employeeType === 'GROUP_D') {
          return <GroupDEmployeeDashboard onNavigate={handleNav} />;
        }
        return <GeneralEmployeeDashboard onNavigate={handleNav} />;
      default:
        return <FacultyDashboard onNavigate={handleNav} />;
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Dynamic Persona-Resolved Dashboard */}
      {renderPersonaDashboard()}

      {/* Real-Time Institutional Deadlines & Cutoffs (Backed by PostgreSQL) */}
      <UpcomingDeadlinesWidget />
    </div>
  );
};

export default DashboardView;
