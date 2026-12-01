import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { isPathAllowedForRole } from '../../config/navigation.ts';
import { ForbiddenView } from '../views/ForbiddenView.tsx';
import { LoginModal } from '../modals/LoginModal.tsx';

interface ProtectedRouteProps {
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, token, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-full border-4 border-[#1d4ed8] border-t-transparent animate-spin"></div>
        <p className="text-xs font-semibold text-[#434655]">
          Initializing The Neotia University Module III PMS...
        </p>
      </div>
    );
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check RBAC route authorization
  const isAllowed = isPathAllowedForRole(location.pathname, user.role);

  if (!isAllowed) {
    return (
      <>
        <ForbiddenView
          path={location.pathname.replace(/^\//, '')}
          userRole={user.role}
          onNavigateHome={() => navigate('/dashboard')}
          onOpenLoginModal={() => setIsLoginModalOpen(true)}
        />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
        />
      </>
    );
  }

  return children ? <>{children}</> : <Outlet />;
};
