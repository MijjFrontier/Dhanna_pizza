'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';

export interface CustomerUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}

interface CustomerAuthContextType {
  customer: CustomerUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<CustomerUser | null>;
  signOutCustomer: () => Promise<void>;
}

const CUSTOMER_SESSION_KEY = 'dhanna_customer_session_v1';

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export const CustomerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<CustomerUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resolverRef = useRef<{
    resolve: (user: CustomerUser | null) => void;
    reject: (err: Error) => void;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(CUSTOMER_SESSION_KEY);
        if (saved) {
          setCustomer(JSON.parse(saved));
        }
      } catch {
        // Ignorar errores de almacenamiento
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const signInWithGoogleHandler = (): Promise<CustomerUser | null> => {
    return new Promise((resolve, reject) => {
      resolverRef.current = { resolve, reject };
      setAuthError(null);
      setModalOpen(true);
    });
  };

  const closeModal = () => {
    setModalOpen(false);
    if (resolverRef.current) {
      resolverRef.current.resolve(null);
      resolverRef.current = null;
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanName = nameInput.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError('Ingresa un correo electrónico válido.');
      return;
    }

    setSubmitting(true);
    setAuthError(null);

    try {
      let signedUser: CustomerUser;
      try {
        const res = await apiRequest<{ customer: CustomerUser }>('/customers/auth', {
          method: 'POST',
          body: JSON.stringify({
            email: cleanEmail,
            displayName: cleanName || cleanEmail.split('@')[0],
          }),
        });
        signedUser = { ...res.customer, photoURL: null };
      } catch {
        signedUser = {
          uid: `cust-${Date.now().toString(36)}`,
          email: cleanEmail,
          displayName: cleanName || cleanEmail.split('@')[0],
          photoURL: null,
        };
      }

      setCustomer(signedUser);
      try {
        localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(signedUser));
      } catch {
        // Ignorar
      }

      setModalOpen(false);
      if (resolverRef.current) {
        resolverRef.current.resolve(signedUser);
        resolverRef.current = null;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo iniciar sesión.';
      setAuthError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const signOutCustomerHandler = async () => {
    setCustomer(null);
    try {
      localStorage.removeItem(CUSTOMER_SESSION_KEY);
    } catch {
      // Ignorar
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-lg font-black">Acceso Rápido de Cliente</h3>
                <p className="text-xs text-zinc-400">
                  Autocompleta tus datos y consulta el historial de tus pedidos
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-zinc-400 hover:text-white text-sm font-bold px-2 py-1 rounded-lg bg-zinc-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
              {authError && (
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold">
                  {authError}
                </div>
              )}

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Tu Nombre</label>
                <input
                  type="text"
                  placeholder="Ej. Valeria Paredes"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-semibold">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  placeholder="cliente@correo.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black disabled:opacity-60"
                >
                  {submitting ? 'Conectando...' : 'Continuar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
