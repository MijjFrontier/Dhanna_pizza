'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { X, Trash2, Plus, Minus, Utensils, Bike, ArrowRight, ShoppingBag } from 'lucide-react';
import { CheckoutModal } from './CheckoutModal';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    deliveryFee,
    total,
    orderType,
    setOrderType,
    tableNumber,
    setTableNumber,
  } = useCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  if (!isCartOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <div
          onClick={() => setIsCartOpen(false)}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md bg-zinc-900 border-l border-zinc-800 text-white flex flex-col shadow-2xl">
            {/* Header */}
            <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-black tracking-tight text-white">Tu Pedido Dhanna</h2>
                <span className="text-xs font-mono font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/20">
                  {items.reduce((acc, curr) => acc + curr.quantity, 0)} ítems
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selector de Tipo de Pedido dentro del Carrito */}
            <div className="p-4 bg-zinc-950/60 border-b border-zinc-800">
              <div className="grid grid-cols-2 gap-2 bg-zinc-800/80 p-1 rounded-2xl border border-zinc-700/50">
                <button
                  type="button"
                  onClick={() => setOrderType('mesa')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                    orderType === 'mesa'
                      ? 'bg-amber-500 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" />
                  <span>En Mesa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('delivery')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                    orderType === 'delivery'
                      ? 'bg-amber-500 text-zinc-950 shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Bike className="w-3.5 h-3.5" />
                  <span>Delivery</span>
                </button>
              </div>

              {orderType === 'mesa' && (
                <div className="mt-3 flex items-center justify-between bg-zinc-900 p-2.5 rounded-xl border border-zinc-800">
                  <label htmlFor="drawer-table-input" className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5" />
                    Número de Mesa:
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setTableNumber(String(num))}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                          tableNumber === String(num)
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <input
                      id="drawer-table-input"
                      type="text"
                      placeholder="Otra"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-12 px-1.5 py-1 text-xs bg-zinc-800 border border-zinc-700 rounded-lg text-center text-white focus:outline-none focus:border-amber-400 font-bold"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Lista de Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-zinc-500">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-600">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="font-bold text-white text-base">Tu carrito está vacío</p>
                  <p className="text-xs text-zinc-400 max-w-xs">
                    Explora nuestras pizzas al horno de leña y deliciosas pastas para comenzar tu orden.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-4 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-amber-400 text-xs font-bold rounded-xl border border-zinc-700 transition"
                  >
                    Ver la carta
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-zinc-850/80 border border-zinc-800 rounded-2xl p-3.5 space-y-2.5 transition hover:border-zinc-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-white">{item.name}</h4>
                        {item.selectedSize && (
                          <p className="text-xs text-amber-400 font-medium mt-0.5">
                            Tamaño: {item.selectedSize.name}
                          </p>
                        )}
                        {item.selectedCrust && (
                          <p className="text-[11px] text-zinc-400">
                            Masa: {item.selectedCrust}
                          </p>
                        )}
                        {item.selectedExtras && item.selectedExtras.length > 0 && (
                          <p className="text-[11px] text-zinc-400">
                            Extras: {item.selectedExtras.map((e) => e.name).join(', ')}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-[11px] text-amber-300/80 italic mt-0.5">
                            Nota: &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                      </div>
                      <span className="font-mono font-bold text-sm text-white">
                        S/ {(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-zinc-800">
                      <div className="flex items-center bg-zinc-900 border border-zinc-700/80 rounded-xl p-0.5">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 text-zinc-400 hover:text-white transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 text-zinc-400 hover:text-white transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-zinc-500 hover:text-red-400 p-1.5 transition text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Quitar</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer con Totales y Checkout */}
            {items.length > 0 && (
              <div className="p-4 sm:p-5 bg-zinc-950 border-t border-zinc-800 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Subtotal</span>
                    <span className="font-mono">S/ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>
                      {orderType === 'delivery' ? 'Costo de Delivery' : 'Servicio en Mesa'}
                    </span>
                    <span className="font-mono">
                      {orderType === 'delivery' ? `S/ ${deliveryFee.toFixed(2)}` : 'Gratis'}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-zinc-800">
                    <span>Total a Pagar</span>
                    <span className="font-mono text-amber-400 text-lg">
                      S/ {total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="p-3 text-zinc-400 hover:text-red-400 bg-zinc-850 hover:bg-zinc-800 rounded-xl border border-zinc-700/60 transition"
                    title="Vaciar carrito"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      if (orderType === 'mesa' && !tableNumber.trim()) {
                        alert('Por favor indica el número de tu mesa para continuar.');
                        return;
                      }
                      setIsCheckoutOpen(true);
                    }}
                    className="flex-1 bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20 active:scale-98 transition text-sm"
                  >
                    <span>Confirmar y Enviar a Cocina</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isCheckoutOpen && (
        <CheckoutModal onClose={() => setIsCheckoutOpen(false)} />
      )}
    </>
  );
};

