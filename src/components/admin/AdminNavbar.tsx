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
  ExternalLink, 
  RotateCcw,
  Volume2
} from 'lucide-react';
import { resetDemoData } from '@/lib/ordersService';
import { playChimeSound } from '@/lib/soundAlert';

interface AdminNavbarProps {
  orders: Order[];
  activeTab: Role;
  setActiveTab: (tab: Role) => void;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ orders, activeTab, setActiveTab }) => {
  const { currentRole, setRole } = useAuth();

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

  const handleRoleChange = (role: Role) => {
    setActiveTab(role);
    setRole(role);
  };

  return (
    <header className="bg-zinc-950 border-b border-zinc-800 text-white sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y título */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-600 to-red-600 flex items-center justify-center shadow-md shadow-red-600/20">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm tracking-wide">DHANNA</span>
                <span className="bg-zinc-800 text-amber-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border border-zinc-700">
                  Panel de Empleados
                </span>
              </div>
              <span className="text-xs text-zinc-400 hidden sm:block">
                Pizzas & Pastas a la Leña
              </span>
            </div>
          </div>

          {/* Selector Rápido de Rol / Pestañas de Personal */}
          <nav className="flex items-center gap-1 sm:gap-2 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
            <button
              onClick={() => handleRoleChange('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'admin'
                  ? 'bg-amber-500 text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Admin</span>
            </button>

            <button
              onClick={() => handleRoleChange('cocina')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative ${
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

            <button
              onClick={() => handleRoleChange('mesero')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative ${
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

            <button
              onClick={() => handleRoleChange('motorizado')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition relative ${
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
          </nav>

          {/* Acciones de Prueba y Vista Cliente */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playChimeSound();
              }}
              className="p-2 text-zinc-400 hover:text-amber-400 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition"
              title="Probar sonido de campana de cocina"
            >
              <Volume2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                if (confirm('¿Deseas reiniciar los pedidos y menú a los datos de prueba iniciales?')) {
                  resetDemoData();
                }
              }}
              className="hidden lg:flex items-center gap-1 text-xs text-zinc-400 hover:text-amber-400 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-2 rounded-xl border border-zinc-800 transition"
              title="Restablecer comandas de prueba"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1 text-xs font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 rounded-xl border border-amber-500/30 transition"
            >
              <span>Ver Web Cliente</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

