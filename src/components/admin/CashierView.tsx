'use client';

import React, { useState } from 'react';
import { Order, PaymentMethod } from '@/types';
import { updateOrderStatus } from '@/lib/ordersService';
import { 
  CircleDollarSign, 
  Banknote, 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  Utensils, 
  Bike, 
  Clock, 
  Receipt,
  Search,
  Filter
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface CashierViewProps {
  orders: Order[];
}

export const CashierView: React.FC<CashierViewProps> = ({ orders }) => {
  const [filterType, setFilterType] = useState<'all' | 'unpaid' | 'paid'>('unpaid');
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<Order | null>(null);
  const [paymentMethodChoice, setPaymentMethodChoice] = useState<PaymentMethod>('efectivo');

  // Métricas de Caja
  const paidOrders = orders.filter((o) => o.isPaid && o.status !== 'cancelado');
  const unpaidOrders = orders.filter((o) => !o.isPaid && o.status !== 'cancelado');

  const totalCollected = paidOrders.reduce((acc, curr) => acc + curr.total, 0);
  const cashTotal = paidOrders
    .filter((o) => o.paymentMethod === 'efectivo')
    .reduce((acc, curr) => acc + curr.total, 0);
  const digitalTotal = paidOrders
    .filter((o) => o.paymentMethod === 'yape' || o.paymentMethod === 'plin')
    .reduce((acc, curr) => acc + curr.total, 0);
  const cardTotal = paidOrders
    .filter((o) => o.paymentMethod === 'tarjeta')
    .reduce((acc, curr) => acc + curr.total, 0);

  const pendingAmount = unpaidOrders.reduce((acc, curr) => acc + curr.total, 0);

  const displayedOrders = orders.filter((o) => {
    if (filterType === 'unpaid') return !o.isPaid && o.status !== 'cancelado';
    if (filterType === 'paid') return o.isPaid && o.status !== 'cancelado';
    return o.status !== 'cancelado';
  });

  const handleConfirmPayment = async () => {
    if (!selectedOrderForPayment) return;
    await updateOrderStatus(selectedOrderForPayment.id, selectedOrderForPayment.status, {
      isPaid: true,
      paymentMethod: paymentMethodChoice,
    });
    playChimeSound();
    setSelectedOrderForPayment(null);
  };

  return (
    <div className="space-y-8">
      {/* Barra de Título */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
            <CircleDollarSign className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              Panel de Caja & Cobranzas (Cajero)
            </h2>
            <p className="text-xs text-zinc-400">
              Control de pagos, registro de caja diaria y liquidación de comandas
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800 text-xs font-semibold">
          <button
            onClick={() => setFilterType('unpaid')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterType === 'unpaid' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Por Cobrar ({unpaidOrders.length})
          </button>
          <button
            onClick={() => setFilterType('paid')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterType === 'paid' ? 'bg-emerald-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Cobrados ({paidOrders.length})
          </button>
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterType === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todos
          </button>
        </div>
      </div>

      {/* Arqueo de Caja del Día */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
            Total Cobrado Hoy
          </span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block font-mono">
            S/ {totalCollected.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            {paidOrders.length} transacciones liquidadas
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              En Efectivo
            </span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-white mt-1 block font-mono">
            S/ {cashTotal.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Dinero físico en gaveta
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Yape / Plin
            </span>
            <QrCode className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-2xl font-black text-white mt-1 block font-mono">
            S/ {digitalTotal.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Transferencias digitales
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Por Cobrar
            </span>
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
          </div>
          <span className="text-2xl font-black text-amber-400 mt-1 block font-mono">
            S/ {pendingAmount.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            {unpaidOrders.length} cuentas pendientes
          </span>
        </div>
      </div>

      {/* Lista de Comandas y Cobros */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-white">
          {filterType === 'unpaid' ? 'Cuentas Pendientes por Cobrar' : 'Listado de Comandas'}
        </h3>

        {displayedOrders.length === 0 ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center text-zinc-500 text-xs">
            No hay pedidos en esta categoría.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedOrders.map((order) => (
              <div
                key={order.id}
                className={`bg-zinc-900 border rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-lg ${
                  !order.isPaid
                    ? 'border-amber-500/50 ring-1 ring-amber-500/20'
                    : 'border-zinc-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      {order.type === 'mesa' ? (
                        <span className="bg-amber-500 text-zinc-950 font-black text-xs px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <Utensils className="w-3.5 h-3.5" />
                          Mesa #{order.tableNumber}
                        </span>
                      ) : (
                        <span className="bg-red-600 text-white font-black text-xs px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <Bike className="w-3.5 h-3.5" />
                          Delivery
                        </span>
                      )}
                      <span className="font-mono font-bold text-xs text-zinc-400">
                        #{order.orderNumber}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        order.isPaid
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse'
                      }`}
                    >
                      {order.isPaid ? '✓ Pagado' : '⏳ Pendiente'}
                    </span>
                  </div>

                  <div className="mt-3 text-xs space-y-1">
                    <p className="font-bold text-white text-sm">{order.customer.name}</p>
                    <p className="text-zinc-400 text-[11px]">
                      Método indicado: <span className="capitalize font-semibold text-amber-300">{order.paymentMethod}</span>
                    </p>
                  </div>

                  {/* Resumen de items */}
                  <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-1 text-xs text-zinc-300">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{it.quantity}x {it.name}</span>
                        <span className="font-mono text-zinc-400">
                          S/ {(it.unitPrice * it.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    {order.deliveryFee > 0 && (
                      <div className="flex justify-between text-zinc-400 text-[11px]">
                        <span>Delivery</span>
                        <span>S/ {order.deliveryFee.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 space-y-3">
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span className="text-zinc-400">Total Comanda:</span>
                    <span className="font-mono text-amber-400 text-base font-black">
                      S/ {order.total.toFixed(2)}
                    </span>
                  </div>

                  {!order.isPaid ? (
                    <button
                      onClick={() => {
                        setSelectedOrderForPayment(order);
                        setPaymentMethodChoice(order.paymentMethod);
                      }}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-zinc-950 font-black py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition text-xs"
                    >
                      <CircleDollarSign className="w-4 h-4" />
                      <span>Registrar Cobro</span>
                    </button>
                  ) : (
                    <div className="text-center py-2 text-xs font-semibold text-zinc-500 bg-zinc-950 rounded-xl">
                      Comanda cobrada ({order.paymentMethod})
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para Confirmar Cobro */}
      {selectedOrderForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-lg">Registrar Cobro de Comanda</h3>
              </div>
              <button
                onClick={() => setSelectedOrderForPayment(null)}
                className="text-zinc-400 hover:text-white text-xs font-bold"
              >
                Cerrar
              </button>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Orden #:</span>
                <span className="font-mono font-bold text-white">#{selectedOrderForPayment.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Cliente:</span>
                <span className="font-bold text-white">{selectedOrderForPayment.customer.name}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-2 border-t border-zinc-800">
                <span className="text-white">Monto a Cobrar:</span>
                <span className="font-mono text-amber-400">S/ {selectedOrderForPayment.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Selector de Método de Pago Real */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 block uppercase tracking-wider">
                Medio de Pago Recibido:
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: 'efectivo' as PaymentMethod, label: 'Efectivo', icon: Banknote },
                  { id: 'yape' as PaymentMethod, label: 'Yape / Plin', icon: QrCode },
                  { id: 'tarjeta' as PaymentMethod, label: 'Tarjeta POS', icon: CreditCard },
                ].map((pm) => {
                  const isSelected = paymentMethodChoice === pm.id;
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethodChoice(pm.id)}
                      className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 font-bold transition ${
                        isSelected
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500'
                          : 'bg-zinc-800/60 border-zinc-700/60 text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{pm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedOrderForPayment(null)}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-zinc-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Pago</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
