'use client';

import React from 'react';
import Image from 'next/image';
import { MenuItem } from '@/types';
import { Sparkles, Leaf, Plus, PackageX } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({ item, onSelect }) => {
  const isAvailable = item.available !== false;

  return (
    <div
      onClick={() => {
        if (isAvailable) onSelect(item);
      }}
      className={`group relative bg-zinc-900 border rounded-3xl overflow-hidden transition-all duration-300 flex flex-col ${
        isAvailable
          ? 'border-zinc-800 hover:border-amber-500/60 hover:shadow-xl hover:shadow-amber-500/10 cursor-pointer'
          : 'border-red-500/30 opacity-70 cursor-not-allowed'
      }`}
    >
      {/* Imagen */}
      <div className="relative h-48 w-full bg-zinc-800 overflow-hidden">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className={`object-cover transition-transform duration-500 ${
            isAvailable ? 'group-hover:scale-105' : 'grayscale'
          }`}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-black/30" />

        {/* Overlay si está agotado por falta de insumos */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center p-3 text-center z-20">
            <span className="bg-red-600 text-white font-black text-xs uppercase px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 border border-red-400">
              <PackageX className="w-4 h-4" />
              Agotado por el Turno
            </span>
            <span className="text-[11px] text-zinc-300 mt-1 font-semibold">
              Falta de insumos temporal
            </span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {item.popular && (
            <span className="bg-amber-500 text-zinc-950 font-black text-[10px] uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
              <Sparkles className="w-3 h-3" />
              Favorito
            </span>
          )}
          {item.vegetarian && (
            <span className="bg-emerald-600 text-white font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
              <Leaf className="w-3 h-3" />
              Veggie
            </span>
          )}
        </div>

        {/* Precio base */}
        <div className="absolute bottom-3 right-3 bg-zinc-950/90 border border-zinc-700/80 text-amber-400 font-mono font-black text-sm px-2.5 py-1 rounded-xl shadow-lg backdrop-blur-md">
          {item.sizes && item.sizes.length > 0 ? (
            <span>Desde S/ {Math.min(...item.sizes.map((s) => s.price)).toFixed(2)}</span>
          ) : (
            <span>S/ {item.basePrice.toFixed(2)}</span>
          )}
        </div>
      </div>

      {/* Contenido */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className={`text-lg font-bold transition-colors line-clamp-1 ${
            isAvailable ? 'text-white group-hover:text-amber-400' : 'text-zinc-400 line-through'
          }`}>
            {item.name}
          </h3>
          <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-2 flex items-center justify-between border-t border-zinc-800/80">
          <span className="text-xs text-zinc-500 font-medium">
            {item.sizes ? `${item.sizes.length} tamaños disponibles` : 'Porción estándar'}
          </span>

          {isAvailable ? (
            <button
              type="button"
              className="flex items-center gap-1.5 bg-amber-500/10 group-hover:bg-amber-500 text-amber-400 group-hover:text-zinc-950 font-bold text-xs px-3 py-1.5 rounded-xl border border-amber-500/30 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pedir</span>
            </button>
          ) : (
            <span className="bg-red-500/20 text-red-400 font-bold text-xs px-3 py-1.5 rounded-xl border border-red-500/30">
              Agotado
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
