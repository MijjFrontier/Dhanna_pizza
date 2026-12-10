'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Order } from '@/types';
import { subscribeToOrders } from '@/lib/ordersService';
import { filterCustomerOrders } from '@/lib/customerOrders';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { Utensils, Bike, ChevronRight, X } from 'lucide-react';

export const ActiveOrderBanner: React.FC = () => {
  const { customer } = useCustomerAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToOrders((all) => {
      setOrders(all);
    });
    return () => unsubscribe();
  }, []);

  const myOrders = filterCustomerOrders(orders, customer?.uid, customer?.email);
  const activeOrder = myOrders.find(
    (o) => o.status !== 'entregado' && o.status !== 'cancelado'
  );

  if (!activeOrder || dismissed) return null;

  const getStatusText = () => {
    switch (activeOrder.status) {
      case 'pendiente':
        return 'Comanda recibida en cocina';
      case 'en_preparacion':
        return 'En el horno a la leña';
      case 'listo':
        return activeOrder.type === 'mesa' ? '¡Platos listos para servir!' : '¡Pedido listo y empacado!';
      case 'en_camino':
        return '¡Repartidor en camino a tu casa!';
      default:
        return 'En preparación';
    }
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 animate-slideUp">
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-850 border border-amber-500/50 rounded-2xl p-3.5 shadow-2xl text-white flex items-center justify-between gap-3 ring-2 ring-amber-500/20 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center shrink-0 font-bold shadow-md">
            {activeOrder.type === 'mesa' ? (
              <Utensils className="w-5 h-5" />
            ) : (
              <Bike className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-xs text-white">
                Orden #{activeOrder.orderNumber}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <p className="text-[11px] text-amber-300 font-semibold truncate">
              {getStatusText()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href={`/pedido/${activeOrder.id}`}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-0.5 transition shadow"
          >
            <span>Rastrear</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="p-1 text-zinc-400 hover:text-white rounded-lg transition"
            title="Ocultar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
