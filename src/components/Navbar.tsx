'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import logoImg from '../../public/logo.png';
import { CustomerOrdersModal } from './CustomerOrdersModal';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { 
  ShoppingBag, 
  Utensils, 
  Bike, 
  Search, 
  ShieldCheck, 
  Menu, 
  X, 
  Flame, 
  LogOut, 
  User as UserIcon,
  CheckCircle2,
  Clock
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { items, subtotal, setIsCartOpen, orderType, setOrderType, tableNumber } = useCart();
  const { customer, signInWithGoogle, signOutCustomer } = useCustomerAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);

  const totalItemsCount = items.reduce((acc, curr) => acc + curr.quantity, 0);

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      setUserDropdownOpen(false);
    } catch {
      alert('No se pudo iniciar sesión en este momento.');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 text-white transition-all shadow-lg">
      {/* Top Banner de tipo de pedido actual */}
      <div className="bg-amber-600 text-zinc-950 font-medium text-xs sm:text-sm py-1 px-4 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-red-600 animate-ping" />
            <span>🔥 Horno a la leña encendido • ¡Pide para comer en mesa o delivery a domicilio!</span>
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
          <Link href="/" className="flex items-center group py-1">
            <Image
              src={logoImg}
              alt="Pizzas & Pastas Dhanna"
              className="h-12 sm:h-14 w-auto object-contain group-hover:scale-105 transition transform"
              priority
            />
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
            <button
              type="button"
              onClick={() => setIsOrdersModalOpen(true)}
              className="text-zinc-300 hover:text-amber-400 flex items-center gap-1.5 transition text-sm font-semibold"
              title="Ver el estado de mis pedidos en vivo"
            >
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Mis Pedidos</span>
            </button>
          </nav>

          {/* Right Side Buttons */}
          <div className="flex items-center gap-3">
            {/* Google Client Login / Profile Avatar */}
            {customer ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-zinc-850 hover:bg-zinc-800 border border-zinc-700/80 transition"
                  title="Tu cuenta de cliente"
                >
                  {customer.photoURL ? (
                    <Image
                      src={customer.photoURL}
                      alt={customer.displayName || 'Usuario'}
                      width={28}
                      height={28}
                      className="rounded-full ring-2 ring-amber-500/50"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-amber-500 text-zinc-950 font-bold flex items-center justify-center text-xs">
                      {customer.displayName ? customer.displayName[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <span className="hidden lg:inline text-xs font-bold text-zinc-200 max-w-[100px] truncate">
                    {customer.displayName?.split(' ')[0]}
                  </span>
                </button>

                {/* Dropdown del Cliente */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn text-xs">
                    <div className="px-3 py-2 border-b border-zinc-800">
                      <p className="font-bold text-white truncate">{customer.displayName}</p>
                      <p className="text-[11px] text-zinc-400 truncate">{customer.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOrdersModalOpen(true);
                        setUserDropdownOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2 text-left rounded-xl hover:bg-zinc-800 text-amber-400 flex items-center gap-2 transition font-bold"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Mis Pedidos en Vivo</span>
                    </button>
                    <button
                      onClick={() => {
                        signOutCustomer();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2 text-left rounded-xl hover:bg-zinc-800 text-red-400 flex items-center gap-2 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="hidden sm:flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold px-3 py-2.5 rounded-xl border border-zinc-700 transition"
                title="Inicia sesión para autocompletar tus datos"
              >
                <UserIcon className="w-4 h-4 text-amber-400" />
                <span>Mi Cuenta</span>
              </button>
            )}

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
          {/* Customer Google Login on Mobile */}
          <div className="border-b border-zinc-800 pb-3">
            {customer ? (
              <div className="flex items-center justify-between bg-zinc-850 p-2.5 rounded-xl">
                <div className="flex items-center gap-2">
                  {customer.photoURL ? (
                    <Image
                      src={customer.photoURL}
                      alt={customer.displayName || 'Usuario'}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-zinc-950 font-bold flex items-center justify-center text-xs">
                      {customer.displayName ? customer.displayName[0].toUpperCase() : 'U'}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-xs text-white truncate">{customer.displayName}</p>
                    <p className="text-[10px] text-zinc-400 truncate">{customer.email}</p>
                  </div>
                </div>
                <button
                  onClick={signOutCustomer}
                  className="text-xs text-red-400 p-1.5 hover:underline"
                >
                  Salir
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="w-full flex items-center justify-center gap-2 bg-zinc-800 text-white font-bold text-xs py-2.5 rounded-xl border border-zinc-700"
              >
                <UserIcon className="w-4 h-4 text-amber-400" />
                <span>Acceder a Mi Cuenta</span>
              </button>
            )}
          </div>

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
            <button
              type="button"
              onClick={() => {
                setIsOrdersModalOpen(true);
                setMobileMenuOpen(false);
              }}
              className="w-full px-3 py-2 rounded-lg hover:bg-zinc-800 text-amber-400 flex items-center gap-2 font-bold text-left"
            >
              <Clock className="w-4 h-4" />
              <span>Mis Pedidos en Vivo</span>
            </button>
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

      {/* Modal de Mis Pedidos del Cliente */}
      <CustomerOrdersModal
        isOpen={isOrdersModalOpen}
        onClose={() => setIsOrdersModalOpen(false)}
      />
    </header>
  );
};
