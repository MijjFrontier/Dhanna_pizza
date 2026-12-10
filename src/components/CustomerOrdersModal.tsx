'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Order, OrderStatus } from '@/types';
import { subscribeToOrders } from '@/lib/ordersService';
import { filterCustomerOrders } from '@/lib/customerOrders';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { 
  X, 
  Utensils, 
  Bike, 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  Search, 
  ShoppingBag,
  ExternalLink
} from 'lucide-react';

interface CustomerOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { customer } = useCustomerAuth();
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [manualCode, setManualCode] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = subscribeToOrders((orders) => {
      setAllOrders(orders);
    });
    return () => unsubscribe();
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const myOrders = filterCustomerOrders(allOrders, customer?.uid, customer?.email);

  const activeOrders = myOrders.filter(
    (o) => o.status !== 'entregado' && o.status !== 'cancelado'
  );
  const completedOrders = myOrders.filter((o) => o.status === 'entregado');

  const getStatusBadge = (status: OrderStatus, type: 'mesa' | 'delivery') => {
    switch (status) {
      case 'pendiente':
        return {
          text: 'Comanda recibida',
          color: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          icon: '📋',
        };
      case 'en_preparacion':
        return {
          text: 'En el horno a la leña',
          color: 'bg-orange-500/20 text-orange-300 border-orange-500/40 animate-pulse',
          icon: '🔥',
        };
      case 'listo':
        return {
          text: type === 'mesa' ? '¡Listo para servir!' : '¡Listo para enviar!',
          color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse',
          icon: '✨',
        };
      case 'en_camino':
        return {
          text: 'En camino con repartidor',
          color: 'bg-blue-500/20 text-blue-300 border-blue-500/40 animate-pulse',
          icon: '🛵',
        };
      case 'entregado':
        return {
          text: 'Entregado con éxito',
          color: 'bg-zinc-800 text-zinc-300 border-zinc-700',
          icon: '✓',
        };
      default:
        return {
          text: status,
          color: 'bg-zinc-800 text-zinc-400 border-zinc-700',
          icon: '•',
        };
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onClose();
    router.push(`/pedido/${manualCode.trim()}`);
  };

  return createPortal(
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6 flex justify-center items-start sm:items-center animate-fadeIn"
    >
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-lg my-auto max-h-[85vh] flex flex-col overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div>
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <span>Mis Pedidos & Comandas</span>
              {activeOrders.length > 0 && (
                <span className="bg-amber-500 text-zinc-950 text-xs px-2 py-0.5 rounded-full font-black animate-pulse">
                  {activeOrders.length} activo{activeOrders.length > 1 ? 's' : ''}
                </span>
              )}
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Consulta en tiempo real el estado de cocina y ruta de tus platos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Búsqueda rápida por código / orden */}
          <form onSubmit={handleManualSearch} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rastrear otro pedido por N° (ej. 101)"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="submit"
              className="bg-zinc-800 hover:bg-zinc-750 text-amber-400 font-bold px-3 py-2 rounded-xl text-xs border border-zinc-700 transition shrink-0"
            >
              Buscar
            </button>
          </form>

          {/* Pedidos Activos */}
          {activeOrders.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                🔥 Pedidos en Proceso ({activeOrders.length})
              </span>
              <div className="space-y-3">
                {activeOrders.map((order) => {
                  const badge = getStatusBadge(order.status, order.type);
                  return (
                    <div
                      key={order.id}
                      className="bg-zinc-950 border border-amber-500/40 rounded-2xl p-4 space-y-3 shadow-lg ring-1 ring-amber-500/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-white">
                            Orden #{order.orderNumber}
                          </span>
                          <span className="text-xs text-zinc-400">•</span>
                          <span className="text-xs text-zinc-300 font-semibold flex items-center gap-1">
                            {order.type === 'mesa' ? (
                              <>
                                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                                <span>Mesa #{order.tableNumber}</span>
                              </>
                            ) : (
                              <>
                                <Bike className="w-3.5 h-3.5 text-red-400" />
                                <span>Delivery</span>
                              </>
                            )}
                          </span>
                        </div>

                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${badge.color} flex items-center gap-1`}
                        >
                          <span>{badge.icon}</span>
                          <span>{badge.text}</span>
                        </span>
                      </div>

                      {/* Lista de productos breve */}
                      <p className="text-xs text-zinc-400 line-clamp-1">
                        {order.items.map((it) => `${it.quantity}x ${it.name}`).join(', ')}
                      </p>

                      <div className="pt-2 border-t border-zinc-850 flex items-center justify-between">
                        <div className="text-xs">
                          <span className="text-zinc-500">Total: </span>
                          <strong className="text-amber-400 font-mono">
                            S/ {order.total.toFixed(2)}
                          </strong>
                          <span className="text-[10px] text-zinc-400 ml-2">
                            ({order.isPaid ? 'Pagado en Web' : 'Pago en Caja'})
                          </span>
                        </div>

                        <Link
                          href={`/pedido/${order.id}`}
                          onClick={onClose}
                          className="bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 shadow-md transition"
                        >
                          <span>Rastrear en Vivo</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Historial de Entregados */}
          {completedOrders.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                Historial de Pedidos Anteriores
              </span>
              <div className="space-y-2">
                {completedOrders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white">
                          #{order.orderNumber}
                        </span>
                        <span className="text-zinc-400">
                          {order.type === 'mesa' ? `Mesa #${order.tableNumber}` : 'Delivery'}
                        </span>
                        <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Entregado</span>
                        </span>
                      </div>
                      <span className="text-zinc-500 text-[11px] block mt-0.5">
                        {order.items.length} productos • S/ {order.total.toFixed(2)}
                      </span>
                    </div>

                    <Link
                      href={`/pedido/${order.id}`}
                      onClick={onClose}
                      className="text-amber-400 hover:text-amber-300 font-bold text-xs flex items-center gap-1 p-1 hover:underline"
                    >
                      <span>Ver</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Si no tiene pedidos registrados en este navegador */}
          {myOrders.length === 0 && (
            <div className="text-center py-10 space-y-3">
              <div className="w-14 h-14 rounded-full bg-zinc-800 text-zinc-500 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-sm text-white">No tienes pedidos registrados</h4>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                Cuando hagas un pedido para comer en mesa o delivery a domicilio, aparecerá aquí en tiempo real para que veas el avance de tu comanda.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-4 py-2 rounded-xl text-xs transition"
              >
                Ver la Carta y Pedir
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
