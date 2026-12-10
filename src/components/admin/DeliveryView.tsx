'use client';

import React, { useState, useEffect } from 'react';
import { Order } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { assignDriverToOrder, updateOrderStatus } from '@/lib/ordersService';
import { 
  Bike, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  Banknote, 
  QrCode, 
  CreditCard,
  Navigation,
  Lock,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface DeliveryViewProps {
  orders: Order[];
}

export const DeliveryView: React.FC<DeliveryViewProps> = ({ orders }) => {
  const { currentUser } = useAuth();
  const [driverName, setDriverName] = useState(
    currentUser?.name || 'Motorizado'
  );
  const [routeFilter, setRouteFilter] = useState<'all' | 'mine' | 'others'>('all');

  useEffect(() => {
    if (currentUser?.name) {
      setDriverName(currentUser.name);
    }
  }, [currentUser]);

  // Filtrar pedidos de delivery
  const deliveryOrders = orders.filter((o) => o.type === 'delivery');

  // Pedidos listos o en preparación para llevar que NO han sido tomados aún
  const availableOrders = deliveryOrders.filter(
    (o) =>
      (o.status === 'listo' || o.status === 'en_preparacion' || o.status === 'pendiente') &&
      !o.assignedDriver
  );

  // Pedidos actualmente en camino / en ruta
  const inRouteOrders = deliveryOrders.filter((o) => o.status === 'en_camino');

  // Historial de entregas completadas
  const deliveredOrders = deliveryOrders
    .filter((o) => o.status === 'entregado')
    .slice(0, 5);

  // Determinar si el pedido fue tomado por el motorizado en sesión (o si es admin)
  const isDriverOwner = (order: Order) => {
    if (currentUser?.role === 'admin') return true;

    const currentUserId = currentUser?.id;
    const currentName = (currentUser?.name || driverName || '').trim().toLowerCase();
    const assignedId = order.assignedDriver?.id;
    const assignedName = (order.assignedDriver?.name || '').trim().toLowerCase();

    if (assignedId && currentUserId && assignedId === currentUserId) {
      return true;
    }
    if (assignedName && currentName && assignedName === currentName) {
      return true;
    }
    return false;
  };

  const myInRouteOrders = inRouteOrders.filter((o) => isDriverOwner(o));
  const otherInRouteOrders = inRouteOrders.filter((o) => !isDriverOwner(o));

  const displayedInRouteOrders = inRouteOrders.filter((order) => {
    if (routeFilter === 'mine') return isDriverOwner(order);
    if (routeFilter === 'others') return !isDriverOwner(order);
    return true;
  });

  const handleTakeDelivery = async (orderId: string) => {
    // Verificación de seguridad: evitar que se tome un pedido ya asignado
    const currentOrder = orders.find((o) => o.id === orderId);
    if (currentOrder?.assignedDriver || currentOrder?.status === 'en_camino') {
      alert(`⚠️ Este pedido ya fue tomado previamente por ${currentOrder.assignedDriver?.name || 'otro motorizado'}.`);
      return;
    }

    const activeDriverName = driverName.trim() || currentUser?.name || 'Motorizado';
    await assignDriverToOrder(orderId, {
      id: currentUser?.id || `driver-${Date.now()}`,
      name: activeDriverName,
      phone: currentUser?.phone || '987-654-321',
    });
    playChimeSound();
  };

  const handleCompleteDelivery = async (orderId: string) => {
    const orderToComplete = orders.find((o) => o.id === orderId);
    if (orderToComplete && !isDriverOwner(orderToComplete)) {
      alert(`⚠️ No puedes completar esta entrega porque fue tomada por ${orderToComplete.assignedDriver?.name || 'otro motorizado'}.`);
      return;
    }

    await updateOrderStatus(orderId, 'entregado', {
      isPaid: true,
      completedAt: new Date().toISOString(),
    });
    playChimeSound();
  };

  return (
    <div className="space-y-8">
      {/* Barra de Motorizado */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20">
            <Bike className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              Panel de Motorizados & Despacho Delivery
            </h2>
            <p className="text-xs text-zinc-400">
              Asignación de rutas, llamadas directas y confirmación de entregas
            </p>
          </div>
        </div>

        {/* Identificación de motorizado activo */}
        <div className="flex items-center gap-2 bg-zinc-950 px-3.5 py-2 rounded-2xl border border-zinc-800">
          <span className="text-xs text-zinc-400">Repartidor en turno:</span>
          <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-lg text-xs border border-amber-500/30">
            {driverName}
          </span>
        </div>
      </div>

      {/* SECCIÓN 1: PEDIDOS EN RUTA (ACTUALMENTE EN CAMINO) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-full bg-blue-500/20 text-blue-400">
              <Navigation className="w-5 h-5 animate-spin" />
            </span>
            <h3 className="text-lg font-black text-white">
              En Ruta de Entrega ({inRouteOrders.length})
            </h3>
          </div>

          {/* Filtro Rápido entre Mis Pedidos y Otros Repartidores */}
          {inRouteOrders.length > 0 && (
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-2xl border border-zinc-800 text-xs">
              <button
                onClick={() => setRouteFilter('all')}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  routeFilter === 'all'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Todos ({inRouteOrders.length})
              </button>
              <button
                onClick={() => setRouteFilter('mine')}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition ${
                  routeFilter === 'mine'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mis Entregas ({myInRouteOrders.length})</span>
              </button>
              {otherInRouteOrders.length > 0 && (
                <button
                  onClick={() => setRouteFilter('others')}
                  className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition ${
                    routeFilter === 'others'
                      ? 'bg-amber-600 text-white shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Otros Repartidores ({otherInRouteOrders.length})</span>
                </button>
              )}
            </div>
          )}
        </div>

        {displayedInRouteOrders.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 text-center text-zinc-500 text-xs">
            {inRouteOrders.length === 0
              ? 'No hay pedidos en ruta en este momento. Toma un pedido listo a continuación.'
              : 'No hay pedidos en esta pestaña de filtro.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedInRouteOrders.map((order) => {
              const isOwner = isDriverOwner(order);
              const assignedName = order.assignedDriver?.name || 'Otro Motorizado';

              return (
                <div
                  key={order.id}
                  className={`rounded-3xl p-6 text-white flex flex-col justify-between space-y-4 relative overflow-hidden transition ${
                    isOwner
                      ? 'bg-zinc-900 border-2 border-emerald-500/80 shadow-xl shadow-emerald-500/10 ring-4 ring-emerald-500/10'
                      : 'bg-zinc-900/70 border-2 border-zinc-800'
                  }`}
                >
                  {/* Encabezado con Identificación del Motorizado */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      <div className={`font-black px-3 py-1.5 rounded-xl text-xs sm:text-sm flex items-center gap-1.5 ${
                        isOwner ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'
                      }`}>
                        <Bike className="w-4 h-4" />
                        <span>EN RUTA #{order.orderNumber}</span>
                      </div>

                      {isOwner ? (
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Tomado por ti ({assignedName})</span>
                        </span>
                      ) : (
                        <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-black px-2.5 py-1 rounded-xl flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Tomado por: {assignedName}</span>
                        </span>
                      )}
                    </div>

                    <span className="text-xs font-mono font-bold text-amber-400">
                      Cobrar: S/ {order.total.toFixed(2)}
                    </span>
                  </div>

                  {/* Banner de Aviso cuando el pedido no es suyo */}
                  {!isOwner && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-2.5 text-xs text-amber-200">
                      <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        Orden tomada por <strong>{assignedName}</strong>. Solo este repartidor puede gestionar llamadas y confirmar entrega.
                      </span>
                    </div>
                  )}

                  {/* Datos del Cliente y Dirección */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-bold text-white flex items-center gap-1.5">
                        {order.customer.name}
                      </h4>
                      <span className="text-[11px] text-zinc-400 font-semibold">
                        Hora salida: {order.dispatchedAt ? new Date(order.dispatchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Reciente'}
                      </span>
                    </div>
                    
                    <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-1.5 text-xs">
                      <div className="flex items-start gap-2 text-zinc-200">
                        <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block text-white">{order.customer.address}</strong>
                          {order.customer.reference && (
                            <span className="text-zinc-400 text-[11px] block mt-0.5">
                              Ref: {order.customer.reference}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-zinc-400">
                        <span>Teléfono: <strong className="text-white">{order.customer.phone}</strong></span>
                        <span className="capitalize font-semibold text-amber-400">
                          Pago: {order.paymentMethod}
                        </span>
                      </div>

                      {order.customer.notes && (
                        <p className="text-[11px] text-amber-300 italic pt-1">
                          &ldquo;{order.customer.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Botones de Contacto y Navegación */}
                  <div className="grid grid-cols-3 gap-2">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        order.customer.address || ''
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                      <span>GPS Maps</span>
                    </a>

                    {isOwner ? (
                      <a
                        href={`tel:${order.customer.phone}`}
                        className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Llamar</span>
                      </a>
                    ) : (
                      <div
                        className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed select-none opacity-60"
                        title="Bloqueado: no eres el repartidor a cargo"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Llamar</span>
                      </div>
                    )}

                    {isOwner ? (
                      <a
                        href={`https://wa.me/51${order.customer.phone.replace(
                          /\D/g,
                          ''
                        )}?text=Hola%20${encodeURIComponent(
                          order.customer.name
                        )},%20soy%20el%20motorizado%20de%20Pizzas%20Dhanna,%20estoy%20cerca%20de%20tu%20dirección.`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    ) : (
                      <div
                        className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed select-none opacity-60"
                        title="Bloqueado: no eres el repartidor a cargo"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </div>
                    )}
                  </div>

                  {/* Botón Finalizar Entrega vs Botón Bloqueado */}
                  {isOwner ? (
                    <button
                      onClick={() => handleCompleteDelivery(order.id)}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-zinc-950 font-black py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition text-sm"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Confirmar Entrega y Cobrado</span>
                    </button>
                  ) : (
                    <div
                      className="w-full bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs cursor-not-allowed select-none"
                    >
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span>Tomado por {assignedName} (Acción Bloqueada)</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECCIÓN 2: PEDIDOS LISTOS Y EN ESPERA DE MOTORIZADO */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-black text-white">
            Pedidos de Delivery en Cocina / Listos ({availableOrders.length})
          </h3>
        </div>

        {availableOrders.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 text-center text-zinc-500 text-xs">
            No hay pedidos de delivery en espera.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {availableOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex flex-col justify-between space-y-4 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                    <span className="font-mono font-black text-base text-white">
                      Orden #{order.orderNumber}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        order.status === 'listo'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {order.status === 'listo' ? '✅ ¡Listo para Salir!' : '⏳ En Preparación'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <p className="font-bold text-white text-sm">{order.customer.name}</p>
                    <p className="text-zinc-300 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      <span>{order.customer.address}</span>
                    </p>
                    {order.customer.reference && (
                      <p className="text-zinc-500 text-[11px]">
                        Ref: {order.customer.reference}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-zinc-800 text-xs space-y-1 text-zinc-400">
                    {order.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{it.quantity}x {it.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Total a Cobrar:</span>
                    <span className="font-mono font-black text-amber-400 text-sm">
                      S/ {order.total.toFixed(2)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleTakeDelivery(order.id)}
                    className="w-full bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md active:scale-98 transition text-xs"
                  >
                    <Bike className="w-4 h-4" />
                    <span>Tomar Pedido y Salir en Ruta</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECCIÓN 3: HISTORIAL DE ENTREGAS */}
      {deliveredOrders.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
            Últimas Entregas Realizadas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {deliveredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 text-xs space-y-1"
              >
                <div className="flex justify-between font-bold text-white">
                  <span>Orden #{order.orderNumber}</span>
                  <span className="text-emerald-400">✓ Entregado</span>
                </div>
                <p className="text-zinc-400 truncate">{order.customer.address}</p>
                <p className="text-zinc-500 font-mono text-[11px]">
                  Total: S/ {order.total.toFixed(2)} • {order.paymentMethod}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

