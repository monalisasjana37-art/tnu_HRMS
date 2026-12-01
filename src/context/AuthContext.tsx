import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/index.ts';

export type UserRoleType =
  | 'EMPLOYEE'
  | 'FACULTY'
  | 'REPORTING_AUTHORITY'
  | 'HOD'
  | 'DEAN'
  | 'HR'
  | 'VP_ADMIN'
  | 'ECM_COORDINATOR'
  | 'ECM_COMMITTEE'
  | 'MANAGEMENT'
  | 'ADMIN';

export interface UserProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: UserRoleType;
  departmentId: string | null;
  departmentName?: string;
  departmentCode?: string;
  designation: string;
  employeeCode?: string;
  employeeType?: 'FACULTY' | 'GROUP_D' | 'GENERAL' | null;
  dateOfJoining?: string;
}

export interface DemoAccount {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: UserRoleType;
  designation: string;
  demoPassword: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isDemoMode: boolean;
  demoAccounts: DemoAccount[];
  login: (identifier: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  switchUserByRole: (role: string) => Promise<void>;
  switchUserById: (userId: string) => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('tnu_pms_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);

  // Load current session or available demo roster on mount
  useEffect(() => {
    async function initAuth() {
      try {
        let accounts: DemoAccount[] = [];
        try {
          accounts = (await authService.getDemoAccounts()) as DemoAccount[];
          setDemoAccounts(accounts || []);
          setIsDemoMode(true);
        } catch {
          // In production mode, /api/auth/demo-accounts is 403 Forbidden
          setIsDemoMode(false);
          setDemoAccounts([]);
        }

        const existingToken = localStorage.getItem('tnu_pms_token');

        if (existingToken) {
          try {
            const me = await authService.getMe();
            setUser(me);
            setToken(existingToken);
          } catch (err) {
            console.warn('Existing token invalid or expired. Clearing token:', err);
            localStorage.removeItem('tnu_pms_token');
            setToken(null);
            setUser(null);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (identifier: string, password = 'Password@123') => {
    setIsLoading(true);
    try {
      const res = await authService.login(identifier, password);
      sessionStorage.removeItem('tnu_explicit_logout');
      setToken(res.token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      try {
        await authService.logout();
      } catch (e) {
        // Ignore network error on logout
      }
      sessionStorage.setItem('tnu_explicit_logout', 'true');
      localStorage.removeItem('tnu_pms_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const switchUserByRole = async (targetRole: string) => {
    const targetAccount = demoAccounts.find((acc) => acc.role === targetRole);
    if (targetAccount) {
      await login(targetAccount.employeeId, targetAccount.demoPassword);
    }
  };

  const switchUserById = async (userId: string) => {
    const targetAccount = demoAccounts.find((acc) => acc.id === userId || acc.employeeId === userId);
    if (targetAccount) {
      await login(targetAccount.employeeId, targetAccount.demoPassword);
    }
  };

  const hasRole = (...roles: string[]) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isDemoMode,
        demoAccounts,
        login,
        logout,
        switchUserByRole,
        switchUserById,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
