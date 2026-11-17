'use client';

import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '@/types';
import { updateOrderStatus } from '@/lib/ordersService';
import { 
  ChefHat, 
  Clock, 
  Utensils, 
  Bike, 
  CheckCircle2, 
  Play, 
  AlertTriangle, 
  Filter, 
  History 
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface KitchenViewProps {
  orders: Order[];
}

export const KitchenView: React.FC<KitchenViewProps> = ({ orders }) => {
  const [filterType, setFilterType] = useState<'all' | 'mesa' | 'delivery'>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [currentTime, setCurrentTime] = useState<number | null>(null);

  // Actualizar temporizadores cada 30 segundos en el cliente
  useEffect(() => {
    setCurrentTime(Date.now());
    const timer = setInterval(() => setCurrentTime(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Filtrado de pedidos activos para cocina (pendientes y en preparación)
  const activeOrders = orders.filter((o) => {
    const matchesStatus = showHistory 
      ? ['listo', 'en_camino', 'entregado'].includes(o.status)
      : ['pendiente', 'en_preparacion'].includes(o.status);

    const matchesType = filterType === 'all' || o.type === filterType;
    return matchesStatus && matchesType;
  });

  const handleStartPrep = async (orderId: string) => {
    await updateOrderStatus(orderId, 'en_preparacion');
  };

  const handleFinishPrep = async (orderId: string) => {
    await updateOrderStatus(orderId, 'listo');
    playChimeSound();
  };

  const getMinutesElapsed = (dateStr: string) => {
    if (!currentTime) return 0;
    const diff = currentTime - new Date(dateStr).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60)));
  };

  return (
    <div className="space-y-6">
      {/* Barra de Controles de Cocina */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              KDS • Pantalla de Cocina & Hornos
            </h2>
            <p className="text-xs text-zinc-400">
              {showHistory ? 'Historial de comandas terminadas' : `${activeOrders.length} comandas en espera de cocción`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro Tipo */}
          <div className="flex bg-zinc-950 p-1 rounded-2xl border border-zinc-800 text-xs font-semibold">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl transition ${
                filterType === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Todos ({orders.filter((o) => ['pendiente', 'en_preparacion'].includes(o.status)).length})
            </button>
            <button
              onClick={() => setFilterType('mesa')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition ${
                filterType === 'mesa' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Salón Mesa</span>
            </button>
            <button
              onClick={() => setFilterType('delivery')}
              className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition ${
                filterType === 'delivery' ? 'bg-red-500 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>Delivery</span>
            </button>
          </div>

          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition ${
              showHistory
                ? 'bg-zinc-800 text-white border-zinc-700'
                : 'bg-zinc-950 text-zinc-400 hover:text-white border-zinc-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{showHistory ? 'Ver Activos' : 'Ver Terminados'}</span>
          </button>
        </div>
      </div>

      {/* Grid de Comandas */}
      {activeOrders.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-12 text-center text-zinc-500 space-y-3">
          <ChefHat className="w-12 h-12 mx-auto text-zinc-700" />
          <h3 className="text-lg font-bold text-white">¡Cocina al día! No hay pedidos pendientes</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Cuando un cliente haga un pedido desde la web para su mesa o delivery, aparecerá aquí al instante en tiempo real.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeOrders.map((order) => {
            const minutes = getMinutesElapsed(order.createdAt);
            const isLate = minutes >= 20;
            const isWarning = minutes >= 12 && minutes < 20;

            return (
              <div
                key={order.id}
                className={`rounded-3xl border text-white flex flex-col justify-between overflow-hidden shadow-xl transition-all ${
                  order.status === 'en_preparacion'
                    ? 'bg-zinc-900 border-amber-500/50 ring-1 ring-amber-500/20'
                    : isLate
                    ? 'bg-zinc-900 border-red-500/60 ring-1 ring-red-500/30'
                    : 'bg-zinc-900 border-zinc-800'
                }`}
              >
                {/* Cabecera del Ticket */}
                <div
                  className={`p-4 border-b flex items-center justify-between ${
                    order.type === 'mesa'
                      ? 'bg-amber-950/40 border-amber-500/20 text-amber-300'
                      : 'bg-red-950/40 border-red-500/20 text-red-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {order.type === 'mesa' ? (
                      <div className="flex items-center gap-1.5 font-black text-base bg-amber-500 text-zinc-950 px-3 py-1 rounded-xl">
                        <Utensils className="w-4 h-4" />
                        <span>MESA #{order.tableNumber}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 font-black text-base bg-red-600 text-white px-3 py-1 rounded-xl">
                        <Bike className="w-4 h-4" />
                        <span>DELIVERY</span>
                      </div>
                    )}
                    <span className="font-mono font-bold text-sm text-zinc-300">
                      #{order.orderNumber}
                    </span>
                  </div>

                  {/* Timer de tiempo transcurrido */}
                  <div
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-mono text-xs font-bold ${
                      isLate
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                        : isWarning
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{minutes} min</span>
                  </div>
                </div>

                {/* Cliente y Notas de Comanda */}
                <div className="p-4 bg-zinc-950/50 border-b border-zinc-800/80 text-xs">
                  <div className="flex justify-between items-center text-zinc-400">
                    <span>Cliente: <strong className="text-white">{order.customer.name}</strong></span>
                    <span className="capitalize font-semibold text-amber-400">
                      {order.status === 'pendiente' ? '⏳ En Espera' : '🔥 Preparando'}
                    </span>
                  </div>
                  {order.customer.notes && (
                    <div className="mt-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-[11px] font-medium flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                      <span>Nota: &ldquo;{order.customer.notes}&rdquo;</span>
                    </div>
                  )}
                </div>

                {/* Lista de Platos y Preparaciones */}
                <div className="p-4 flex-1 space-y-3 divide-y divide-zinc-800/80">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="pt-2.5 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-base font-black text-white">
                          <span className="text-amber-400 text-lg mr-1.5">{item.quantity}x</span>
                          {item.name}
                        </span>
                      </div>

                      {/* Detalles del Tamaño, Masa y Extras */}
                      <div className="mt-1 space-y-0.5 text-xs">
                        {item.selectedSize && (
                          <div className="inline-block bg-zinc-800 text-amber-300 px-2 py-0.5 rounded-md font-bold mr-1.5 text-[11px]">
                            {item.selectedSize.name}
                          </div>
                        )}
                        {item.selectedCrust && (
                          <div className="text-zinc-300 font-medium text-[11px]">
                            Masa: <span className="text-amber-200">{item.selectedCrust}</span>
                          </div>
                        )}
                        {item.selectedExtras && item.selectedExtras.length > 0 && (
                          <div className="text-emerald-400 font-medium text-[11px]">
                            + Extras: {item.selectedExtras.map((e) => e.name).join(', ')}
                          </div>
                        )}
                        {item.notes && (
                          <div className="text-yellow-300 italic text-[11px] bg-yellow-950/30 px-2 py-0.5 rounded mt-0.5">
                            👉 {item.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Acciones de la Cocina */}
                <div className="p-4 bg-zinc-950 border-t border-zinc-800">
                  {order.status === 'pendiente' ? (
                    <button
                      onClick={() => handleStartPrep(order.id)}
                      className="w-full bg-amber-500 hover:bg-amber-600 active:scale-98 text-zinc-950 font-black py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition text-sm"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Comenzar a Preparar</span>
                    </button>
                  ) : order.status === 'en_preparacion' ? (
                    <button
                      onClick={() => handleFinishPrep(order.id)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-zinc-950 font-black py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition text-sm animate-pulse"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>¡Listo para Servir / Despachar!</span>
                    </button>
                  ) : (
                    <div className="text-center py-2 text-xs font-bold text-zinc-400 bg-zinc-900 rounded-xl">
                      Comanda Completada en Cocina ({order.status})
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
