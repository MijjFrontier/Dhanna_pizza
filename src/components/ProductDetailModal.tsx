'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MenuItem } from '@/types';
import { useCart } from '@/context/CartContext';
import { X, Plus, Minus, Sparkles, Check, ShoppingBag } from 'lucide-react';

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ item, onClose }) => {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState<{ name: string; price: number } | undefined>(
    item?.sizes && item.sizes.length > 0 ? item.sizes[1] || item.sizes[0] : undefined
  );
  const [selectedCrust, setSelectedCrust] = useState<string | undefined>(
    item?.crustOptions && item.crustOptions.length > 0 ? item.crustOptions[0] : undefined
  );
  const [selectedExtras, setSelectedExtras] = useState<{ name: string; price: number }[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  if (!item) return null;

  const toggleExtra = (extra: { name: string; price: number }) => {
    setSelectedExtras((prev) => {
      const exists = prev.some((e) => e.name === extra.name);
      if (exists) {
        return prev.filter((e) => e.name !== extra.name);
      } else {
        return [...prev, extra];
      }
    });
  };

  // Cálculo de precio
  let calculatedUnitPrice = selectedSize ? selectedSize.price : item.basePrice;
  if (selectedExtras.length > 0) {
    calculatedUnitPrice += selectedExtras.reduce((acc, curr) => acc + curr.price, 0);
  }
  if (selectedCrust?.includes('+S/ 8.00')) {
    calculatedUnitPrice += 8;
  }
  const totalPrice = calculatedUnitPrice * quantity;

  const isAvailable = item?.available !== false;

  const handleAdd = () => {
    if (!item || !isAvailable) return;
    addToCart(item, selectedSize, selectedCrust, selectedExtras, notes, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header con imagen */}
        <div className="relative h-56 sm:h-64 w-full bg-zinc-800 shrink-0">
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="(max-w-xl) 100vw, 600px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-black/40" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-zinc-900/80 hover:bg-zinc-900 text-white p-2 rounded-full border border-zinc-700/60 backdrop-blur-md transition"
          >
            <X className="w-5 h-5" />
          </button>

          {item.popular && (
            <div className="absolute top-4 left-4 bg-amber-500 text-zinc-950 text-xs font-black uppercase px-3 py-1 rounded-full flex items-center gap-1 shadow-lg">
              <Sparkles className="w-3.5 h-3.5" />
              Más Pedido
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-2xl font-black text-white drop-shadow-md">{item.name}</h2>
            <p className="text-xs sm:text-sm text-zinc-300 line-clamp-2 mt-1 drop-shadow-sm">
              {item.description}
            </p>
          </div>
        </div>

        {/* Cuerpo con Scroll de Opciones */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 divide-y divide-zinc-800/80">
          {/* Tamaños (si aplica) */}
          {item.sizes && item.sizes.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
                  1. Elige el Tamaño
                </span>
                <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full font-semibold">
                  Obligatorio
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {item.sizes.map((size) => {
                  const isSelected = selectedSize?.name === size.name;
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500'
                          : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <span className="text-xs font-bold">{size.name}</span>
                      <span className="text-sm font-black text-amber-400 mt-2">
                        S/ {size.price.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tipo de Masa / Borde (si aplica) */}
          {item.crustOptions && item.crustOptions.length > 0 && (
            <div className="pt-4 space-y-3">
              <span className="text-sm font-bold text-zinc-200 uppercase tracking-wider block">
                2. Tipo de Masa / Borde
              </span>
              <div className="space-y-2">
                {item.crustOptions.map((crust) => {
                  const isSelected = selectedCrust === crust;
                  return (
                    <button
                      key={crust}
                      type="button"
                      onClick={() => setSelectedCrust(crust)}
                      className={`w-full p-3 rounded-xl text-left border text-xs sm:text-sm font-medium flex items-center justify-between transition ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                          : 'bg-zinc-800/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span>{crust}</span>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center font-bold">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-zinc-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ingredientes Extras */}
          {item.extras && item.extras.length > 0 && (
            <div className="pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
                  3. Ingredientes Extras (Opcional)
                </span>
                <span className="text-xs text-zinc-500">Múltiples</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.extras.map((extra) => {
                  const isChecked = selectedExtras.some((e) => e.name === extra.name);
                  return (
                    <button
                      key={extra.name}
                      type="button"
                      onClick={() => toggleExtra(extra)}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between transition ${
                        isChecked
                          ? 'bg-amber-500/15 border-amber-500 text-white'
                          : 'bg-zinc-800/40 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <span className="font-medium">{extra.name}</span>
                      <span className="font-bold text-amber-400">+S/ {extra.price.toFixed(2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notas especiales */}
          <div className="pt-4 space-y-2">
            <label htmlFor="modal-notes-input" className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
              Indicaciones especiales para cocina
            </label>
            <input
              id="modal-notes-input"
              type="text"
              placeholder="Ej. Sin orégano, bien dorado, cortar en 8 porciones..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-zinc-800/80 border border-zinc-700/80 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Footer con Cantidad y Botón Agregar */}
        <div className="p-4 sm:p-6 bg-zinc-950 border-t border-zinc-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center bg-zinc-850 border border-zinc-700 rounded-2xl p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="p-2 text-zinc-400 hover:text-white disabled:opacity-30 transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-3 font-mono font-bold text-sm text-white">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2 text-zinc-400 hover:text-white transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {isAvailable ? (
            <button
              onClick={handleAdd}
              className="flex-1 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold py-3 px-5 rounded-2xl flex items-center justify-between shadow-lg shadow-amber-600/20 active:scale-98 transition"
            >
              <span className="flex items-center gap-2 text-sm">
                <ShoppingBag className="w-5 h-5" />
                Agregar al Pedido
              </span>
              <span className="text-base font-black font-mono">
                S/ {totalPrice.toFixed(2)}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex-1 bg-red-950/60 border border-red-500/40 text-red-300 font-bold py-3 px-5 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed opacity-80 text-sm"
            >
              <span>Agotado por falta de insumos</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

