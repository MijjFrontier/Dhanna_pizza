'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { PaymentMethod } from '@/types';
import { X, Utensils, Bike, Check, Loader2, CreditCard, Banknote, QrCode } from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface CheckoutModalProps {
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose }) => {
  const router = useRouter();
  const {
    items,
    orderType,
    tableNumber,
    setTableNumber,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    deliveryAddress,
    setDeliveryAddress,
    deliveryReference,
    setDeliveryReference,
    customerNotes,
    setCustomerNotes,
    paymentMethod,
    setPaymentMethod,
    total,
    deliveryFee,
    subtotal,
    submitOrder,
    isSubmitting,
    setIsCartOpen,
  } = useCart();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      const order = await submitOrder();
      playChimeSound();
      setIsCartOpen(false);
      onClose();
      // Redirigir a la pantalla de seguimiento en tiempo real
      router.push(`/pedido/${order.id}`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Ocurrió un error al procesar tu pedido. Intenta nuevamente.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div>
            <h3 className="text-xl font-black text-white">Finalizar Pedido</h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              {orderType === 'mesa' ? `🍽️ Servicio para Comer en Mesa #${tableNumber}` : '🛵 Entrega por Delivery a Domicilio'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleConfirmOrder} className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMessage && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs font-semibold">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Si es COMER EN MESA */}
          {orderType === 'mesa' ? (
            <div className="space-y-4 bg-zinc-850/60 p-4 rounded-2xl border border-zinc-800">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Utensils className="w-4 h-4" />
                <span>Datos de la Mesa</span>
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Número de Mesa <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Mesa 4"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Nombre de quien pide (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej. Carlos / Familia Díaz"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Notas para el Mesero / Cocina
                </label>
                <input
                  type="text"
                  placeholder="Ej. Por favor traer cubiertos extras y vasos con hielo"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            /* Si es DELIVERY A DOMICILIO */
            <div className="space-y-4 bg-zinc-850/60 p-4 rounded-2xl border border-zinc-800">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Bike className="w-4 h-4" />
                <span>Datos de Entrega a Domicilio</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Nombre completo <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Gabriela Torres"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    Teléfono / WhatsApp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej. 987 654 321"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Dirección exacta de entrega <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Calle / Av., Número, Interior o Dpto."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Referencia de ubicación
                </label>
                <input
                  type="text"
                  placeholder="Ej. Frente al parque, rejas negras, portón blanco"
                  value={deliveryReference}
                  onChange={(e) => setDeliveryReference(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1">
                  Indicaciones adicionales
                </label>
                <input
                  type="text"
                  placeholder="Ej. Tocar timbre o llamar al llegar"
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Método de Pago */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
              Método de Pago
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'yape' as PaymentMethod, label: 'Yape / Plin', icon: QrCode },
                { id: 'efectivo' as PaymentMethod, label: 'Efectivo', icon: Banknote },
                { id: 'tarjeta' as PaymentMethod, label: 'Tarjeta (POS)', icon: CreditCard },
              ].map((pm) => {
                const isSelected = paymentMethod === pm.id;
                const Icon = pm.icon;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center justify-center gap-2 transition ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                        : 'bg-zinc-800/50 border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{pm.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'yape' && (
              <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-xl text-xs text-purple-200 flex items-center justify-between">
                <span>Paga por Yape / Plin al número: <strong>987 654 321</strong> (Titular: Dhanna Pizza)</span>
              </div>
            )}
            {paymentMethod === 'efectivo' && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-200">
                Pagarás en efectivo al momento de recibir tus pizzas o en caja del local.
              </div>
            )}
            {paymentMethod === 'tarjeta' && (
              <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200">
                El mesero o repartidor llevará un POS inalámbrico (Visa, Mastercard, etc.).
              </div>
            )}
          </div>

          {/* Resumen Final de Costos */}
          <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>{items.reduce((acc, c) => acc + c.quantity, 0)} productos en total</span>
              <span>S/ {subtotal.toFixed(2)}</span>
            </div>
            {orderType === 'delivery' && (
              <div className="flex justify-between text-zinc-400">
                <span>Costo de envío a domicilio</span>
                <span>S/ {deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-white pt-2 border-t border-zinc-800">
              <span>Total a Pagar</span>
              <span className="font-mono text-amber-400 text-lg">S/ {total.toFixed(2)}</span>
            </div>
          </div>

          {/* Botón de Envío */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 disabled:opacity-50 text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-amber-600/25 active:scale-98 transition text-base"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Enviando comanda a cocina...</span>
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                <span>Confirmar Pedido (S/ {total.toFixed(2)})</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

