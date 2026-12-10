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
  Printer,
  X,
  User as UserIcon,
  Search,
  Filter
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface CashierViewProps {
  orders: Order[];
}

export const CashierView: React.FC<CashierViewProps> = ({ orders }) => {
  const [filterChannel, setFilterChannel] = useState<'all' | 'mesa' | 'delivery'>('mesa'); // Por defecto 'mesa' (pedidos de meseros)
  const [filterStatus, setFilterStatus] = useState<'unpaid' | 'paid' | 'all'>('unpaid');
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<Order | null>(null);
  const [ticketToPrint, setTicketToPrint] = useState<Order | null>(null);
  const [paymentMethodChoice, setPaymentMethodChoice] = useState<PaymentMethod>('efectivo');
  const [cashGiven, setCashGiven] = useState<string>('');

  // Filtrado de pedidos
  const activeOrders = orders.filter((o) => o.status !== 'cancelado');

  // Mesas de salón (Meseros)
  const mesaOrders = activeOrders.filter((o) => o.type === 'mesa');
  const unpaidMesaOrders = mesaOrders.filter((o) => !o.isPaid);

  // Deliverys
  const deliveryOrders = activeOrders.filter((o) => o.type === 'delivery');
  const unpaidDeliveryOrders = deliveryOrders.filter((o) => !o.isPaid);

  // Métricas financieras de caja
  const paidOrders = activeOrders.filter((o) => o.isPaid);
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

  const pendingAmountMesa = unpaidMesaOrders.reduce((acc, curr) => acc + curr.total, 0);

  const displayedOrders = activeOrders.filter((o) => {
    const matchesChannel = filterChannel === 'all' || o.type === filterChannel;
    const matchesStatus =
      filterStatus === 'all'
        ? true
        : filterStatus === 'unpaid'
        ? !o.isPaid
        : o.isPaid;
    return matchesChannel && matchesStatus;
  });

  const handleConfirmPayment = async () => {
    if (!selectedOrderForPayment) return;
    await updateOrderStatus(selectedOrderForPayment.id, selectedOrderForPayment.status, {
      isPaid: true,
      paymentMethod: paymentMethodChoice,
    });
    playChimeSound();
    setSelectedOrderForPayment(null);
    setCashGiven('');
  };

  const calculatedChange = () => {
    if (!selectedOrderForPayment || paymentMethodChoice !== 'efectivo') return null;
    const given = parseFloat(cashGiven) || 0;
    const change = given - selectedOrderForPayment.total;
    return change >= 0 ? change : null;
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
              Caja & Cobranza de Mesas (Salón)
            </h2>
            <p className="text-xs text-zinc-400">
              Liquidación de cuentas de salón tomadas por los meseros y control de caja diaria
            </p>
          </div>
        </div>

        {/* Selector de Canal: Mesas (Meseros) vs Delivery */}
        <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800 text-xs font-semibold">
          <button
            onClick={() => setFilterChannel('mesa')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition ${
              filterChannel === 'mesa' ? 'bg-amber-500 text-zinc-950 font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>Mesas / Salón ({unpaidMesaOrders.length})</span>
          </button>
          <button
            onClick={() => setFilterChannel('delivery')}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition ${
              filterChannel === 'delivery' ? 'bg-red-500 text-white font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>Delivery ({unpaidDeliveryOrders.length})</span>
          </button>
          <button
            onClick={() => setFilterChannel('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterChannel === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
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
            {paidOrders.length} cuentas liquidadas
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Efectivo en Caja
            </span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-white mt-1 block font-mono">
            S/ {cashTotal.toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Dinero físico recibido
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Yape / Plin / Tarjetas
            </span>
            <QrCode className="w-4 h-4 text-purple-400" />
          </div>
          <span className="text-2xl font-black text-white mt-1 block font-mono">
            S/ {(digitalTotal + cardTotal).toFixed(2)}
          </span>
          <span className="text-[11px] text-zinc-500 mt-1 block">
            Pagos electrónicos
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Mesas por Cobrar
            </span>
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
          </div>
          <span className="text-2xl font-black text-amber-400 mt-1 block font-mono">
            S/ {pendingAmountMesa.toFixed(2)}
          </span>
          <span className="text-[11px] text-amber-300/80 mt-1 block">
            {unpaidMesaOrders.length} mesas activas sin cobrar
          </span>
        </div>
      </div>

      {/* Sub-filtro de Estado: Pendientes vs Cobrados */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <h3 className="font-bold text-base text-white">
          {filterChannel === 'mesa' ? '🍽️ Cuentas de Mesas del Salón' : '🛵 Pedidos Delivery'}
        </h3>

        <div className="flex gap-1 bg-zinc-900 p-1 rounded-xl text-xs">
          <button
            onClick={() => setFilterStatus('unpaid')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              filterStatus === 'unpaid' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Pendientes por Cobrar
          </button>
          <button
            onClick={() => setFilterStatus('paid')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              filterStatus === 'paid' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Ya Cobrados
          </button>
        </div>
      </div>

      {/* Lista de Comandas */}
      {displayedOrders.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center text-zinc-500 text-xs">
          No hay cuentas en este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedOrders.map((order) => (
            <div
              key={order.id}
              className={`bg-zinc-900 border rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-lg ${
                !order.isPaid
                  ? 'border-amber-500/60 ring-2 ring-amber-500/20'
                  : 'border-zinc-800'
              }`}
            >
              <div>
                {/* Cabecera del ticket de mesa */}
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    {order.type === 'mesa' ? (
                      <div className="bg-amber-500 text-zinc-950 font-black text-sm px-3 py-1 rounded-xl flex items-center gap-1.5 shadow-md">
                        <Utensils className="w-4 h-4" />
                        <span>MESA #{order.tableNumber}</span>
                      </div>
                    ) : (
                      <div className="bg-red-600 text-white font-black text-xs px-2.5 py-1 rounded-xl flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5" />
                        <span>Delivery</span>
                      </div>
                    )}
                    <span className="font-mono font-bold text-xs text-zinc-400">
                      #{order.orderNumber}
                    </span>
                  </div>

                  <span
                    className={`text-[11px] font-black px-2.5 py-1 rounded-full ${
                      order.isPaid
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse'
                    }`}
                  >
                    {order.isPaid ? '✓ COBRADO' : '⏳ POR COBRAR'}
                  </span>
                </div>

                <div className="mt-3 text-xs space-y-1">
                  <p className="font-bold text-white text-sm">{order.customer.name}</p>
                  <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                    <span>Atendido por: <strong className="text-zinc-200">{order.waiterName || (order.type === 'mesa' ? 'Pedido Web Mesa' : 'Pedido Web')}</strong></span>
                    <span className="capitalize font-semibold text-amber-300">
                      {order.paymentLocation === 'web' ? '💳 Web' : '🏪 Caja'} • {order.paymentMethod}
                    </span>
                  </div>
                  {order.servedByName && (
                    <div className="text-[11px] text-emerald-400 font-medium">
                      ✓ Servido en mesa por: <strong>{order.servedByName}</strong>
                    </div>
                  )}
                </div>

                {/* Desglose de Platos de la Mesa */}
                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-1 text-xs text-zinc-300">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        <strong className="text-amber-400">{it.quantity}x</strong> {it.name}
                        {it.selectedSize && ` (${it.selectedSize.name.split(' ')[0]})`}
                      </span>
                      <span className="font-mono text-zinc-400">
                        S/ {(it.unitPrice * it.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Botones de Acción de Caja */}
              <div className="pt-3 border-t border-zinc-800 space-y-2">
                <div className="flex justify-between items-center text-sm font-bold">
                  <span className="text-zinc-400">Total a Cobrar:</span>
                  <span className="font-mono text-amber-400 text-lg font-black">
                    S/ {order.total.toFixed(2)}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTicketToPrint(order)}
                    className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-zinc-700/60"
                    title="Imprimir o ver pre-cuenta para llevar a la mesa"
                  >
                    <Printer className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">Pre-cuenta</span>
                  </button>

                  {!order.isPaid ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrderForPayment(order);
                        setPaymentMethodChoice(order.paymentMethod);
                        setCashGiven('');
                      }}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-zinc-950 font-black py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 transition text-xs"
                    >
                      <CircleDollarSign className="w-4 h-4" />
                      <span>Cobrar Mesa #{order.tableNumber || order.orderNumber}</span>
                    </button>
                  ) : (
                    <div className="flex-1 text-center py-2 text-xs font-bold text-zinc-400 bg-zinc-950 rounded-xl">
                      Pagado ({order.paymentMethod})
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL COBRAR MESA CON CALCULADORA DE VUELTO */}
      {selectedOrderForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <CircleDollarSign className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-lg">
                  Cobrar {selectedOrderForPayment.type === 'mesa' ? `Mesa #${selectedOrderForPayment.tableNumber}` : `Orden #${selectedOrderForPayment.orderNumber}`}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderForPayment(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Cliente / Mesa:</span>
                <span className="font-bold text-white">{selectedOrderForPayment.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Mesero que atendió:</span>
                <span className="text-zinc-300">{selectedOrderForPayment.waiterName || 'Mesero Salón'}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-2 border-t border-zinc-800">
                <span className="text-white">Total a Cobrar:</span>
                <span className="font-mono text-amber-400 text-lg">
                  S/ {selectedOrderForPayment.total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Medio de Pago */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-300 block uppercase tracking-wider">
                ¿Cómo paga el cliente?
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

            {/* Calculadora de Vuelto si es efectivo */}
            {paymentMethodChoice === 'efectivo' && (
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-zinc-400">Paga con billete de (S/):</span>
                  <input
                    type="number"
                    placeholder="Ej. 100"
                    value={cashGiven}
                    onChange={(e) => setCashGiven(e.target.value)}
                    className="w-24 px-2 py-1 bg-zinc-900 border border-zinc-700 rounded-lg text-white font-mono font-bold text-right"
                  />
                </div>
                {calculatedChange() !== null && (
                  <div className="flex justify-between pt-1 border-t border-zinc-800 text-xs font-bold text-emerald-400">
                    <span>Vuelto a entregar:</span>
                    <span className="font-mono text-sm">S/ {calculatedChange()?.toFixed(2)}</span>
                  </div>
                )}
              </div>
            )}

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
                <span>Cobrado con Éxito</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL / VISTA DE TICKET PRE-CUENTA (PARA LLEVAR A LA MESA) */}
      {ticketToPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white text-zinc-900 rounded-3xl w-full max-w-sm p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="text-center space-y-1 border-b border-zinc-300 pb-3">
              <h3 className="font-black text-base tracking-wider">PIZZAS Y PASTAS DHANNA</h3>
              <p className="text-[10px] text-zinc-600">Auténtico Sabor a la Leña</p>
              <p className="text-[10px] text-zinc-600">Av. Principal 450 • Lima</p>
              <div className="pt-2 font-bold text-xs">
                {ticketToPrint.type === 'mesa' ? `PRE-CUENTA: MESA #${ticketToPrint.tableNumber}` : `TICKET DELIVERY #${ticketToPrint.orderNumber}`}
              </div>
            </div>

            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Orden:</span>
                <span>#{ticketToPrint.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Cliente:</span>
                <span>{ticketToPrint.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Mesero:</span>
                <span>{ticketToPrint.waiterName || 'Salón'}</span>
              </div>
              {ticketToPrint.servedByName && (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Servido por:</span>
                  <span>{ticketToPrint.servedByName}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-500 text-[10px]">
                <span>Fecha:</span>
                <span>{new Date(ticketToPrint.createdAt).toLocaleDateString()} {new Date(ticketToPrint.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            {/* Platos */}
            <div className="border-t border-b border-zinc-300 py-2 space-y-1.5">
              {ticketToPrint.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span className="truncate pr-2">
                    {it.quantity}x {it.name}
                  </span>
                  <span>S/ {(it.unitPrice * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 pt-1">
              <div className="flex justify-between font-bold text-sm">
                <span>TOTAL A PAGAR:</span>
                <span>S/ {ticketToPrint.total.toFixed(2)}</span>
              </div>
              <p className="text-[10px] text-center text-zinc-500 pt-3">
                ¡Gracias por su visita a Dhanna!
              </p>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setTicketToPrint(null)}
                className="w-full py-2.5 bg-zinc-900 text-white font-bold rounded-xl text-xs hover:bg-zinc-800 transition"
              >
                Cerrar Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
