'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Flame, ArrowLeft, Clock, Bike, Utensils } from 'lucide-react';

export default function SearchOrderPage() {
  const router = useRouter();
  const [orderQuery, setOrderQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderQuery.trim()) return;
    router.push(`/pedido/${orderQuery.trim()}`);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la carta</span>
          </Link>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <span className="font-black text-sm tracking-wide">PIZZAS & PASTAS DHANNA</span>
          </div>
          <div className="w-12" />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-white mb-6 shadow-xl shadow-amber-500/20">
          <Search className="w-8 h-8" />
        </div>

        <h1 className="text-3xl font-black mb-3">Rastrea tu Pedido en Vivo</h1>
        <p className="text-zinc-400 text-sm max-w-md mb-8">
          Ingresa el número de tu orden (ej. <strong>101</strong>, <strong>102</strong>) para ver el estado de preparación en cocina o la ruta del repartidor.
        </p>

        <form onSubmit={handleSearch} className="w-full space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Ej. 101 o código de comanda"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              className="w-full px-5 py-4 bg-zinc-900 border-2 border-zinc-700 rounded-2xl text-white text-lg font-mono focus:border-amber-400 focus:outline-none transition pl-12"
              autoFocus
            />
            <Search className="w-6 h-6 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold py-4 rounded-2xl transition shadow-lg shadow-amber-600/20 active:scale-98 text-base"
          >
            Consultar Estado de Mi Pedido
          </button>
        </form>

        <div className="mt-12 grid grid-cols-2 gap-4 w-full text-left">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <div className="p-2 w-fit rounded-xl bg-amber-500/10 text-amber-400 mb-2">
              <Utensils className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-white">¿Estás en el Salón?</h4>
            <p className="text-xs text-zinc-400 mt-1">
              Podrás ver cuando el chef termine tus pizzas y la mesera las lleve a tu mesa.
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <div className="p-2 w-fit rounded-xl bg-red-500/10 text-red-400 mb-2">
              <Bike className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-bold text-white">¿Pediste a Domicilio?</h4>
            <p className="text-xs text-zinc-400 mt-1">
              Mira el contacto del repartidor y el tiempo estimado de entrega.
            </p>
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-zinc-600 text-xs border-t border-zinc-900">
        Pizzas y Pastas Dhanna • Sistema de Pedidos y Cocina en Tiempo Real
      </footer>
    </div>
  );
}

