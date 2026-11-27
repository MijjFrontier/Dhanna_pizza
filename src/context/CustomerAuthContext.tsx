'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, loginWithGoogle, logoutClient } from '@/lib/firebase';

interface CustomerAuthContextType {
  customer: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutCustomer: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export const CustomerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCustomer(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogleHandler = async () => {
    try {
      const user = await loginWithGoogle();
      setCustomer(user);
      return user;
    } catch (err: unknown) {
      console.error('Error al iniciar sesión con Google:', err);
      throw err;
    }
  };

  const signOutCustomerHandler = async () => {
    try {
      await logoutClient();
      setCustomer(null);
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        loading,
        signInWithGoogle: signInWithGoogleHandler,
        signOutCustomer: signOutCustomerHandler,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};

export const useCustomerAuth = () => {
  const context = useContext(CustomerAuthContext);
  if (!context) {
    throw new Error('useCustomerAuth debe ser usado dentro de un CustomerAuthProvider');
  }
  return context;
};
