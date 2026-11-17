'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { Utensils, Bike, Sparkles, Clock, CheckCircle2 } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  const { orderType, setOrderType, tableNumber, setTableNumber, setIsCartOpen } = useCart();

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 text-white border-b border-zinc-800">
      {/* Glow decorative effects */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 translate-x-1/2 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs md:text-sm font-semibold tracking-wide">
            <Sparkles className="w-4 h-4" />
            <span>Tradición Italiana & Sabor Auténtico a la Leña</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight">
            PIZZAS Y PASTAS <br />
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-500 bg-clip-text text-transparent">
              DHANNA
            </span>
          </h1>

          <p className="text-base sm:text-xl text-zinc-300 font-normal leading-relaxed">
            Masa madurada 48 horas, horneada a la leña a 400°C y pastas frescas elaboradas cada mañana. Haz tu pedido en línea para tu mesa o a la puerta de tu hogar.
          </p>

          {/* Selector de Modalidad de Pedido */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto">
            {/* Tarjeta Comer en Mesa */}
            <div
              onClick={() => setOrderType('mesa')}
              className={`cursor-pointer rounded-2xl p-5 border text-left transition-all relative overflow-hidden group ${
                orderType === 'mesa'
                  ? 'bg-zinc-800/90 border-amber-500 ring-2 ring-amber-500/30 shadow-xl shadow-amber-500/10'
                  : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-amber-500/15 text-amber-400">
                  <Utensils className="w-6 h-6" />
                </div>
                {orderType === 'mesa' && (
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Seleccionado
                  </span>
                )}
              </div>
              <h2 className="font-bold text-lg text-white mt-3">Comer en Mesa</h2>
              <p className="text-xs text-zinc-400 mt-1">
                ¿Estás en el restaurante? Ingresa el número de tu mesa y el pedido llegará directo a ti.
              </p>
              
              {orderType === 'mesa' && (
                <div className="mt-3 pt-3 border-t border-zinc-700/60 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <label htmlFor="hero-table-input" className="text-xs text-amber-400 font-medium whitespace-nowrap">
                    Mesa N°:
                  </label>
                  <input
                    id="hero-table-input"
                    type="number"
                    min="1"
                    max="50"
                    placeholder="Ej. 5"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-20 px-2 py-1 text-sm bg-zinc-900 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-amber-400 font-bold text-center"
                  />
                  <span className="text-[11px] text-zinc-400">
                    {tableNumber ? `✓ Mesa #${tableNumber} lista` : 'Indica tu número'}
                  </span>
                </div>
              )}
            </div>

            {/* Tarjeta Delivery a Domicilio */}
            <div
              onClick={() => setOrderType('delivery')}
              className={`cursor-pointer rounded-2xl p-5 border text-left transition-all relative overflow-hidden group ${
                orderType === 'delivery'
                  ? 'bg-zinc-800/90 border-amber-500 ring-2 ring-amber-500/30 shadow-xl shadow-amber-500/10'
                  : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-red-500/15 text-red-400">
                  <Bike className="w-6 h-6" />
                </div>
                {orderType === 'delivery' && (
                  <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Seleccionado
                  </span>
                )}
              </div>
              <h2 className="font-bold text-lg text-white mt-3">Pedir a Domicilio</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Llevamos tus pizzas y pastas calientes con motorizados propios y seguimiento GPS.
              </p>
              <div className="mt-3 pt-3 border-t border-zinc-700/60 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  30 - 45 min
                </span>
                <span className="text-amber-400 font-medium">Delivery S/ 5.00</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

