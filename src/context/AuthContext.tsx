'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Role, StaffUser } from '@/types';
import { INITIAL_STAFF } from '@/data/initialData';

interface AuthContextType {
  currentUser: StaffUser;
  currentRole: Role;
  setRole: (role: Role) => void;
  staffList: StaffUser[];
  loginAs: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ROLE_STORAGE_KEY = 'dhanna_staff_role_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRoleState] = useState<Role>('admin');
  const [currentUser, setCurrentUser] = useState<StaffUser>(INITIAL_STAFF[0]);

  useEffect(() => {
    try {
      const storedRole = localStorage.getItem(ROLE_STORAGE_KEY) as Role | null;
      if (storedRole && ['admin', 'cocina', 'mesero', 'motorizado'].includes(storedRole)) {
        setCurrentRoleState(storedRole);
        const match = INITIAL_STAFF.find((s) => s.role === storedRole);
        if (match) setCurrentUser(match);
      }
    } catch {
      // Ignorar error en SSR
    }
  }, []);

  const setRole = (role: Role) => {
    setCurrentRoleState(role);
    const match = INITIAL_STAFF.find((s) => s.role === role);
    if (match) setCurrentUser(match);
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Error silencioso
    }
  };

  const loginAs = (userId: string) => {
    const user = INITIAL_STAFF.find((s) => s.id === userId);
    if (user) {
      setCurrentUser(user);
      setRole(user.role);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        setRole,
        staffList: INITIAL_STAFF,
        loginAs,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return context;
};

