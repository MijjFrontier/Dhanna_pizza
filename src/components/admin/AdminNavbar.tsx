'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Role, Order } from '@/types';
import { 
  Flame, 
  ChefHat, 
  UtensilsCrossed, 
  Bike, 
  ShieldCheck, 
  CircleDollarSign,
  ExternalLink, 
  RotateCcw,
  Volume2,
  Lock,
  User as UserIcon
} from 'lucide-react';
import { resetDemoData } from '@/lib/ordersService';
import { playChimeSound } from '@/lib/soundAlert';

interface AdminNavbarProps {
  orders: Order[];
  activeTab: Role;
  setActiveTab: (tab: Role) => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ orders, activeTab, setActiveTab }) => {
  const { currentRole, setRole, currentUser, logoutStaff } = useAuth();

  // Contadores reactivos
  const kitchenPending = orders.filter(
    (o) => o.status === 'pendiente' || o.status === 'en_preparacion'
  ).length;

  const waiterReady = orders.filter(
    (o) => o.type === 'mesa' && o.status === 'listo'
  ).length;

  const deliveryReady = orders.filter(
    (o) => o.type === 'delivery' && (o.status === 'listo' || o.status === 'en_camino')
  ).length;

  const cashierUnpaid = orders.filter(
    (o) => !o.isPaid && o.status !== 'cancelado'
  ).length;

  const handleRoleChange = (role: Role) => {
    setActiveTab(role);
    setRole(role);
  };

  return (
    <header className="bg-zinc-950 border-b border-zinc-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo y título */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-600 to-red-600 flex items-center justify-center shadow-md shadow-red-600/20 shrink-0">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm tracking-wide">DHANNA</span>
                <span className="bg-zinc-800 text-amber-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-zinc-700">
                  Panel Staff
                </span>
              </div>
              <span className="text-[11px] text-zinc-400">
                Pizzas & Pastas a la Leña
              </span>
            </div>
          </div>

          {/* Selector de Rol / Pestañas de Personal */}
          <nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-2xl border border-zinc-800 overflow-x-auto max-w-full">
            {/* Si es Admin, puede ver todas las pestañas */}
            {(currentUser?.role === 'admin' || activeTab === 'admin') && (
              <button
                onClick={() => handleRoleChange('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  activeTab === 'admin'
                    ? 'bg-amber-500 text-zinc-950 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}

            {(currentUser?.role === 'admin' || currentUser?.role === 'cocina' || activeTab === 'cocina') && (
              <button
                onClick={() => handleRoleChange('cocina')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative whitespace-nowrap ${
                  activeTab === 'cocina'
                    ? 'bg-amber-500 text-zinc-950 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Cocina</span>
                {kitchenPending > 0 && (
                  <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
                    {kitchenPending}
                  </span>
                )}
              </button>
            )}

            {(currentUser?.role === 'admin' || currentUser?.role === 'mesero' || activeTab === 'mesero') && (
              <button
                onClick={() => handleRoleChange('mesero')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative whitespace-nowrap ${
                  activeTab === 'mesero'
                    ? 'bg-amber-500 text-zinc-950 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Meseros</span>
                {waiterReady > 0 && (
                  <span className="bg-emerald-500 text-zinc-950 text-[10px] px-1.5 py-0.2 rounded-full font-black animate-bounce">
                    {waiterReady}
                  </span>
                )}
              </button>
            )}

            {(currentUser?.role === 'admin' || currentUser?.role === 'motorizado' || activeTab === 'motorizado') && (
              <button
                onClick={() => handleRoleChange('motorizado')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative whitespace-nowrap ${
                  activeTab === 'motorizado'
                    ? 'bg-amber-500 text-zinc-950 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Delivery</span>
                {deliveryReady > 0 && (
                  <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
                    {deliveryReady}
                  </span>
                )}
              </button>
            )}

            {(currentUser?.role === 'admin' || currentUser?.role === 'cajero' || activeTab === 'cajero') && (
              <button
                onClick={() => handleRoleChange('cajero')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative whitespace-nowrap ${
                  activeTab === 'cajero'
                    ? 'bg-teal-500 text-zinc-950 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <CircleDollarSign className="w-3.5 h-3.5" />
                <span>Caja</span>
                {cashierUnpaid > 0 && (
                  <span className="bg-amber-500 text-zinc-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                    {cashierUnpaid}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* Usuario activo, bloqueo y utilidades */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Indicador de empleado conectado */}
            {currentUser && (
              <div className="hidden lg:flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-bold text-white truncate max-w-[130px]">
                  {currentUser.name.split(' ')[0]}
                </span>
                <span className="uppercase text-[10px] bg-zinc-800 text-amber-400 font-extrabold px-1.5 py-0.5 rounded">
                  {currentUser.role}
                </span>
              </div>
            )}

            <button
              onClick={() => playChimeSound()}
              className="p-2 text-zinc-400 hover:text-amber-400 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition"
              title="Probar sonido de campana"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (confirm('¿Deseas reiniciar los pedidos y personal a los valores iniciales de prueba?')) {
                  resetDemoData();
                }
              }}
              className="hidden xl:flex items-center gap-1 text-xs text-zinc-400 hover:text-amber-400 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-2 rounded-xl border border-zinc-800 transition"
              title="Restablecer comandas de prueba"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 rounded-xl border border-amber-500/30 transition"
            >
              <span>Carta Web</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {/* Botón Bloquear Terminal / Salir PIN */}
            <button
              onClick={() => {
                if (confirm('¿Deseas bloquear la terminal y salir de tu sesión?')) {
                  logoutStaff();
                }
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 px-3 py-2 rounded-xl transition"
              title="Bloquear terminal y cerrar sesión con PIN"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bloquear</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
