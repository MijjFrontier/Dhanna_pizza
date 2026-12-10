'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Role, StaffUser } from '@/types';
import { INITIAL_STAFF } from '@/data/initialData';
import { apiRequest } from '@/lib/apiClient';

interface AuthContextType {
  currentUser: StaffUser | null;
  currentRole: Role;
  isAuthenticated: boolean;
  staffList: StaffUser[];
  setRole: (role: Role) => void;
  loginWithPin: (pin: string) => { success: boolean; error?: string; user?: StaffUser };
  logoutStaff: () => void;
  createStaffUser: (data: Omit<StaffUser, 'id'>) => { success: boolean; error?: string };
  updateStaffUser: (id: string, updates: Partial<StaffUser>) => { success: boolean; error?: string };
  deleteStaffUser: (id: string) => { success: boolean; error?: string };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STAFF_STORAGE_KEY = 'dhanna_staff_list_v2';
const SESSION_USER_KEY = 'dhanna_session_user_id_v2';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [staffList, setStaffList] = useState<StaffUser[]>(INITIAL_STAFF);
  const [currentUser, setCurrentUser] = useState<StaffUser | null>(null);
  const [currentRole, setCurrentRole] = useState<Role>('admin');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const checkSavedSession = (list: StaffUser[]) => {
    try {
      const savedUserId = sessionStorage.getItem(SESSION_USER_KEY);
      if (savedUserId) {
        const user = list.find((u) => u.id === savedUserId && u.active);
        if (user) {
          setCurrentUser(user);
          setCurrentRole(user.role);
          setIsAuthenticated(true);
        }
      }
    } catch {
      // Ignorar error en SSR
    }
  };

  useEffect(() => {
    let active = true;

    const hydrateAndSync = async () => {
      let localList = INITIAL_STAFF;
      try {
        const stored = localStorage.getItem(STAFF_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            localList = parsed;
          }
        } else {
          localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(INITIAL_STAFF));
        }
      } catch {
        // Usar INITIAL_STAFF
      }

      if (active) {
        setStaffList(localList);
        checkSavedSession(localList);
      }

      try {
        const res = await apiRequest<{ staff: StaffUser[] }>('/staff');
        if (active && Array.isArray(res.staff) && res.staff.length > 0) {
          setStaffList(res.staff);
          localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(res.staff));
          checkSavedSession(res.staff);
        }
      } catch {
        // Fallback silencioso a caché local si staff-service no está levantado aún
      }
    };

    void hydrateAndSync();
    return () => {
      active = false;
    };
  }, []);

  const saveStaffToStorage = (newList: StaffUser[]) => {
    setStaffList(newList);
    try {
      localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(newList));
    } catch (e) {
      console.error('Error guardando personal:', e);
    }
  };

  const loginWithPin = (pin: string) => {
    const cleanPin = pin.trim();
    if (!cleanPin) {
      return { success: false, error: 'Por favor ingresa tu PIN.' };
    }

    const matchedUser = staffList.find((u) => u.pin === cleanPin && u.active);
    if (!matchedUser) {
      return { success: false, error: 'PIN incorrecto o empleado no encontrado.' };
    }

    setCurrentUser(matchedUser);
    setCurrentRole(matchedUser.role);
    setIsAuthenticated(true);

    try {
      sessionStorage.setItem(SESSION_USER_KEY, matchedUser.id);
    } catch {
      // Ignorar error
    }

    // Validar y registrar sesión contra staff-service
    apiRequest<{ success: boolean; user?: StaffUser }>('/staff/login-pin', {
      method: 'POST',
      body: JSON.stringify({ pin: cleanPin }),
    }).catch(() => {});

    return { success: true, user: matchedUser };
  };

  const logoutStaff = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(SESSION_USER_KEY);
    } catch {
      // Ignorar error
    }
  };

  const setRole = (role: Role) => {
    setCurrentRole(role);
  };

  const createStaffUser = (data: Omit<StaffUser, 'id'>) => {
    const cleanPin = data.pin.trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      return { success: false, error: 'El PIN debe tener entre 4 y 6 dígitos numéricos.' };
    }

    if (staffList.some((s) => s.pin === cleanPin)) {
      return { success: false, error: 'Ese PIN ya está asignado a otro empleado. Elige uno diferente.' };
    }

    const newStaff: StaffUser = {
      ...data,
      id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      pin: cleanPin,
      name: data.name.trim(),
    };

    const updated = [...staffList, newStaff];
    saveStaffToStorage(updated);

    apiRequest<{ user: StaffUser }>('/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    })
      .then((res) => {
        if (res.user) {
          saveStaffToStorage([...staffList, res.user]);
        }
      })
      .catch(() => {});

    return { success: true };
  };

  const updateStaffUser = (id: string, updates: Partial<StaffUser>) => {
    if (updates.pin) {
      const cleanPin = updates.pin.trim();
      if (!/^\d{4,6}$/.test(cleanPin)) {
        return { success: false, error: 'El PIN debe tener entre 4 y 6 dígitos numéricos.' };
      }
      if (staffList.some((s) => s.id !== id && s.pin === cleanPin)) {
        return { success: false, error: 'Ese PIN ya está en uso por otro empleado.' };
      }
      updates.pin = cleanPin;
    }

    const updated = staffList.map((s) => (s.id === id ? { ...s, ...updates } : s));
    saveStaffToStorage(updated);

    if (currentUser?.id === id) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
      if (updates.role) setCurrentRole(updates.role);
    }

    apiRequest(`/staff/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }).catch(() => {});

    return { success: true };
  };

  const deleteStaffUser = (id: string) => {
    const target = staffList.find((s) => s.id === id);
    if (target?.role === 'admin') {
      const activeAdmins = staffList.filter((s) => s.role === 'admin' && s.active);
      if (activeAdmins.length <= 1) {
        return { success: false, error: 'No puedes eliminar al único Administrador del sistema.' };
      }
    }

    const updated = staffList.filter((s) => s.id !== id);
    saveStaffToStorage(updated);

    if (currentUser?.id === id) {
      logoutStaff();
    }

    apiRequest(`/staff/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});

    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated,
        staffList,
        setRole,
        loginWithPin,
        logoutStaff,
        createStaffUser,
        updateStaffUser,
        deleteStaffUser,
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
