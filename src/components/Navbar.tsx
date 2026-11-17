'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Utensils, Bike, Search, ShieldCheck, Menu, X, Flame } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { items, subtotal, setIsCartOpen, orderType, setOrderType, tableNumber } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItemsCount = items.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 text-white transition-all shadow-lg">
      {/* Top Banner de tipo de pedido actual */}
      <div className="bg-amber-600 text-zinc-950 font-medium text-xs sm:text-sm py-1 px-4 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-red-600 animate-ping" />
            <span>🔥 Horno a la leña encendido • ¡Pedidos en vivo con seguimiento en tiempo real!</span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => setOrderType('mesa')}
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition ${
                orderType === 'mesa' ? 'bg-zinc-950 text-amber-400' : 'bg-amber-700/60 text-zinc-900 hover:bg-amber-700'
              }`}
            >
              🍽️ Comer en Mesa {tableNumber ? `(#${tableNumber})` : ''}
            </button>
            <button
              onClick={() => setOrderType('delivery')}
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition ${
                orderType === 'delivery' ? 'bg-zinc-950 text-amber-400' : 'bg-amber-700/60 text-zinc-900 hover:bg-amber-700'
              }`}
            >
              🛵 Delivery a Domicilio
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Marca */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-600 to-red-600 flex items-center justify-center shadow-lg shadow-amber-600/30 group-hover:scale-105 transition transform">
              <Flame className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white block">
                DHANNA
              </span>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-amber-500 block">
                Pizzas & Pastas Artesanales
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#pizzas" className="text-zinc-300 hover:text-amber-400 transition">
              Pizzas a la Leña
            </a>
            <a href="#pastas" className="text-zinc-300 hover:text-amber-400 transition">
              Pastas Frescas
            </a>
            <a href="#entradas_postres" className="text-zinc-300 hover:text-amber-400 transition">
              Entradas & Postres
            </a>
            <a href="#bebidas" className="text-zinc-300 hover:text-amber-400 transition">
              Bebidas
            </a>
            <Link
              href="/rastreo"
              className="text-zinc-400 hover:text-white flex items-center gap-1 transition"
            >
              <Search className="w-4 h-4" />
              <span>Rastrear Pedido</span>
            </Link>
          </nav>

          {/* Right Side Buttons */}
          <div className="flex items-center gap-3">
            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white px-4 py-2.5 rounded-xl font-bold shadow-md shadow-red-600/20 active:scale-95 transition"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:inline">Carrito</span>
              {totalItemsCount > 0 && (
                <span className="bg-zinc-950 text-amber-400 text-xs px-2 py-0.5 rounded-full font-extrabold border border-amber-400/40">
                  {totalItemsCount}
                </span>
              )}
              {subtotal > 0 && (
                <span className="hidden lg:inline text-xs font-mono ml-1 text-amber-100">
                  • S/ {subtotal.toFixed(2)}
                </span>
              )}
            </button>

            {/* Link to Admin Panel */}
            <Link
              href="/admin"
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-2.5 rounded-xl border border-zinc-700 transition"
              title="Panel para Cocina, Meseros, Motorizados y Administrador"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Panel Staff</span>
            </Link>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-900 border-b border-zinc-800 px-4 py-5 space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => {
                setOrderType('mesa');
                setMobileMenuOpen(false);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                orderType === 'mesa' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              <Utensils className="w-4 h-4" />
              Comer en Mesa
            </button>
            <button
              onClick={() => {
                setOrderType('delivery');
                setMobileMenuOpen(false);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                orderType === 'delivery' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              <Bike className="w-4 h-4" />
              Pedir Delivery
            </button>
          </div>

          <div className="flex flex-col space-y-2 pt-2 text-sm font-medium">
            <a
              href="#pizzas"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-800 text-zinc-200"
            >
              🍕 Pizzas a la Leña
            </a>
            <a
              href="#pastas"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-800 text-zinc-200"
            >
              🍝 Pastas Frescas
            </a>
            <a
              href="#entradas_postres"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-800 text-zinc-200"
            >
              🥖 Entradas & Postres
            </a>
            <a
              href="#bebidas"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-800 text-zinc-200"
            >
              🥤 Bebidas
            </a>
            <Link
              href="/rastreo"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg hover:bg-zinc-800 text-amber-400 flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span>Rastrear mi pedido</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-zinc-800/80 text-amber-300 flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Panel de Control Empleados</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

