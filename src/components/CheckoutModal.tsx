'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { PaymentMethod } from '@/types';
import { X, Utensils, Bike, Check, Loader2, CreditCard, Banknote, QrCode, CheckCircle2, Receipt, Store, Smartphone } from 'lucide-react';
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
    paymentLocation,
    setPaymentLocation,
    total,
    deliveryFee,
    subtotal,
    submitOrder,
    isSubmitting,
    setIsCartOpen,
  } = useCart();
  const { customer, signInWithGoogle } = useCustomerAuth();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (customer?.displayName && !customerName) {
      setCustomerName(customer.displayName);
    }
  }, [customer, customerName, setCustomerName]);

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

          {/* Banner de inicio de sesión con Google */}
          {customer ? (
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs text-emerald-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Conectado como <strong>{customer.displayName || customer.email}</strong>
                </span>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                Cliente
              </span>
            </div>
          ) : (
            <div className="p-3 bg-zinc-850/80 border border-zinc-700/80 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div className="text-zinc-300">
                <p className="font-semibold text-white">¿Quieres guardar tu historial?</p>
                <p className="text-[11px] text-zinc-400">Identifícate rápido con tu correo</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signInWithGoogle();
                  } catch {
                    alert('No se pudo conectar con el servicio de clientes.');
                  }
                }}
                className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs px-3 py-2 rounded-xl border border-zinc-700 transition shrink-0"
              >
                <span>Acceder</span>
              </button>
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

          {/* Sección de Pago */}
          {orderType === 'mesa' ? (
            <div className="space-y-4 bg-zinc-850/60 p-4 rounded-2xl border border-zinc-800">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  ¿Dónde deseas realizar el pago?
                </label>
                <p className="text-[11px] text-zinc-400 mb-3">
                  Como estás en el local, puedes pagar en la web ahora o solicitar la cuenta en caja al terminar.
                </p>

                {/* Selector Caja vs Web */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentLocation('caja');
                      if (paymentMethod !== 'efectivo' && paymentMethod !== 'tarjeta' && paymentMethod !== 'yape') {
                        setPaymentMethod('efectivo');
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
                      paymentLocation === 'caja'
                        ? 'bg-amber-500/15 border-amber-500 text-white ring-1 ring-amber-500 shadow-lg shadow-amber-500/10'
                        : 'bg-zinc-900 border-zinc-750 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl ${paymentLocation === 'caja' ? 'bg-amber-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                          <Receipt className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-sm text-white">Pagar en Caja</span>
                      </div>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                        Al terminar
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Disfruta tu comida. Al finalizar, pide la cuenta al mesero o acércate a pagar en caja en efectivo, POS o Yape.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentLocation('web');
                      if (paymentMethod === 'efectivo') {
                        setPaymentMethod('yape');
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 ${
                      paymentLocation === 'web'
                        ? 'bg-emerald-500/15 border-emerald-500 text-white ring-1 ring-emerald-500 shadow-lg shadow-emerald-500/10'
                        : 'bg-zinc-900 border-zinc-750 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl ${paymentLocation === 'web' ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-sm text-white">Pagar en la Web</span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                        100% Online
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Cancela tu pedido ahora con Yape/Plin o Tarjeta desde tu celular. ¡Tu comanda saldrá como PAGADA!
                    </p>
                  </button>
                </div>
              </div>

              {/* Métodos de Pago según la ubicación seleccionada */}
              {paymentLocation === 'caja' ? (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <span className="text-[11px] text-zinc-400 font-semibold block">
                    Medio con el que pagarás al pedir la cuenta en caja:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'efectivo' as PaymentMethod, label: 'Efectivo', icon: Banknote },
                      { id: 'tarjeta' as PaymentMethod, label: 'Tarjeta (POS)', icon: CreditCard },
                      { id: 'yape' as PaymentMethod, label: 'Yape / Plin', icon: QrCode },
                    ].map((pm) => {
                      const isSelected = paymentMethod === pm.id;
                      const Icon = pm.icon;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                              : 'bg-zinc-900 border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl text-xs text-amber-200">
                    ℹ️ Tu comanda se enviará a cocina de inmediato y quedará pendiente en caja para cuando solicites tu cuenta en mesa.
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <span className="text-[11px] text-zinc-400 font-semibold block">
                    Selecciona método de pago online:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'yape' as PaymentMethod, label: 'Yape / Plin', icon: QrCode },
                      { id: 'tarjeta' as PaymentMethod, label: 'Tarjeta Online', icon: CreditCard },
                    ].map((pm) => {
                      const isSelected = paymentMethod === pm.id;
                      const Icon = pm.icon;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                            isSelected
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500'
                              : 'bg-zinc-900 border-zinc-750 text-zinc-400 hover:border-zinc-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {paymentMethod === 'yape' && (
                    <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-xl text-xs text-purple-200 space-y-1">
                      <p>Paga por Yape / Plin al número: <strong className="text-white font-mono">987 654 321</strong> (Titular: Dhanna Pizza)</p>
                      <p className="text-[11px] text-purple-300/80">Tu pedido se enviará marcado como <strong>PAGADO EN WEB</strong>.</p>
                    </div>
                  )}
                  {paymentMethod === 'tarjeta' && (
                    <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200">
                      Pago seguro con tarjeta de crédito o débito (Visa / Mastercard). Tu pedido se procesará como <strong>PAGADO EN WEB</strong>.
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Si es DELIVERY A DOMICILIO */
            <div className="space-y-4 bg-zinc-850/60 p-4 rounded-2xl border border-zinc-800">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block">
                    Pago del Pedido por la Web
                  </label>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-bold">
                    Pago Online
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mb-3">
                  Los pedidos de delivery a domicilio se pagan por la web al confirmar la orden.
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'yape' as PaymentMethod, label: 'Yape / Plin', icon: QrCode },
                    { id: 'tarjeta' as PaymentMethod, label: 'Tarjeta Online', icon: CreditCard },
                  ].map((pm) => {
                    const isSelected = paymentMethod === pm.id;
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                            : 'bg-zinc-900 border-zinc-750 text-zinc-400 hover:border-zinc-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {paymentMethod === 'yape' && (
                <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-xl text-xs text-purple-200 space-y-1">
                  <p>Transfiere por Yape o Plin al número: <strong className="text-white font-mono">987 654 321</strong> (Titular: Dhanna Pizza).</p>
                  <p className="text-[11px] text-purple-300/80">Tu comanda se enviará a cocina y el repartidor te llevará tu pedido ya pagado.</p>
                </div>
              )}
              {paymentMethod === 'tarjeta' && (
                <div className="p-3 bg-blue-950/40 border border-blue-500/30 rounded-xl text-xs text-blue-200">
                  Pago seguro en línea con tarjeta bancaria. El repartidor llegará a tu domicilio únicamente a entregarte tus productos.
                </div>
              )}
            </div>
          )}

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

