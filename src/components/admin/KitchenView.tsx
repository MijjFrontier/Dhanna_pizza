'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Order, OrderStatus, MenuItem } from '@/types';
import { updateOrderStatus, getLocalMenu, subscribeToMenu, toggleMenuItemAvailability } from '@/lib/ordersService';
import { 
  ChefHat, 
  Clock, 
  Utensils, 
  Bike, 
  CheckCircle2, 
  Play, 
  AlertTriangle, 
  Filter, 
  History,
  PackageX,
  Search,
  Check,
  X
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface KitchenViewProps {
  orders: Order[];
}

export const KitchenView: React.FC<KitchenViewProps> = ({ orders }) => {
  const [filterType, setFilterType] = useState<'all' | 'mesa' | 'delivery'>('all');
  const [showHistory, setShowHistory] = useState(false);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => getLocalMenu());
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  // Suscripción reactiva en tiempo real al menú para disponibilidad de insumos
  useEffect(() => {
    const unsub = subscribeToMenu((fresh) => {
      setMenuItems(fresh);
    });
    return () => unsub();
  }, []);

  const outOfStockCount = menuItems.filter((i) => !i.available).length;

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

          {/* Botón Interruptor de Disponibilidad de Insumos / Carta (KDS) */}
          <button
            onClick={() => setIsStockModalOpen(true)}
            className={`px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition active:scale-98 ${
              outOfStockCount > 0
                ? 'bg-red-500/15 text-red-400 border-red-500/40 hover:bg-red-500/25 shadow-lg shadow-red-500/10'
                : 'bg-zinc-950 text-zinc-300 hover:text-white border-zinc-800 hover:border-zinc-700'
            }`}
            title="Interruptor de disponibilidad en vivo de insumos y platos"
          >
            <PackageX className="w-4 h-4 text-amber-400" />
            <span>Insumos / Carta</span>
            {outOfStockCount > 0 ? (
              <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full animate-pulse ml-0.5">
                {outOfStockCount} agotados
              </span>
            ) : (
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded-full">
                100% OK
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Alerta de platos agotados en el turno */}
      {outOfStockCount > 0 && (
        <div className="bg-red-950/40 border border-red-500/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-red-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
            <span>
              <strong>Agotamiento en turno:</strong> Hay <strong className="text-white">{outOfStockCount} plato(s)</strong> marcados como agotados por falta de insumos. Clientes y meseros no pueden pedirlos.
            </span>
          </div>
          <button
            onClick={() => setIsStockModalOpen(true)}
            className="text-xs font-black text-amber-400 hover:text-amber-300 underline underline-offset-2 flex items-center gap-1"
          >
            Ver o reponer insumos →
          </button>
        </div>
      )}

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

                  {order.type === 'mesa' && (
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-zinc-400 bg-zinc-900/60 px-2.5 py-1 rounded-lg border border-zinc-800/60">
                      <span>
                        Mesero:{' '}
                        <strong className="text-amber-300">
                          {order.waiterName || order.createdByWaiter?.name || 'Comanda Web'}
                        </strong>
                      </span>
                      {order.servedByName && (
                        <span className="text-emerald-400 font-semibold">
                          ✓ Servido por: {order.servedByName}
                        </span>
                      )}
                    </div>
                  )}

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

      {/* Modal de Agotamiento de Insumos & Disponibilidad en Vivo (KDS) */}
      {isStockModalOpen && (
        <KitchenStockModal
          onClose={() => setIsStockModalOpen(false)}
          menuItems={menuItems}
        />
      )}
    </div>
  );
};

// Modal de gestión de disponibilidad de carta e insumos directo en KDS
function KitchenStockModal({
  onClose,
  menuItems,
}: {
  onClose: () => void;
  menuItems: MenuItem[];
}) {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'pizzas' | 'pastas' | 'entradas_postres' | 'bebidas'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = async (item: MenuItem) => {
    setUpdatingId(item.id);
    try {
      await toggleMenuItemAvailability(item.id, !item.available);
      playChimeSound();
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = menuItems.filter((i) => {
    const matchesCat = categoryFilter === 'all' || i.category === categoryFilter;
    const matchesSearch =
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const outOfStockTotal = menuItems.filter((i) => !i.available).length;

  if (!mounted) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Cabecera del Modal */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
              <PackageX className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                Disponibilidad de Carta e Insumos (KDS)
                {outOfStockTotal > 0 && (
                  <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/40 px-2 py-0.5 rounded-full font-bold">
                    {outOfStockTotal} agotados
                  </span>
                )}
              </h3>
              <p className="text-xs text-zinc-400">
                Interruptor rápido: marca un plato como agotado cuando se acaben sus insumos en cocina
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-800/60 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Buscador y Filtro de Categorías */}
        <div className="p-4 border-b border-zinc-800 space-y-3 bg-zinc-950/60">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por plato o insumo (ej. Pepperoni, Cuatro Quesos, Lasagna)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
            {[
              { id: 'all', label: 'Todos los Platos' },
              { id: 'pizzas', label: 'Pizzas' },
              { id: 'pastas', label: 'Pastas' },
              { id: 'entradas_postres', label: 'Entradas & Postres' },
              { id: 'bebidas', label: 'Bebidas' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id as any)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-semibold transition ${
                  categoryFilter === cat.id
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-800/70 text-zinc-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Platos con Interruptor en Vivo */}
        <div className="p-4 flex-1 overflow-y-auto space-y-2 max-h-[55vh]">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 text-xs">
              No se encontraron platos con el término buscado.
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                  item.available
                    ? 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700'
                    : 'bg-red-950/20 border-red-500/40 ring-1 ring-red-500/20'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`font-bold text-sm truncate ${item.available ? 'text-white' : 'text-zinc-300 line-through'}`}>
                      {item.name}
                    </h4>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 shrink-0">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {item.description}
                  </p>
                </div>

                {/* Interruptor Toggle en Vivo */}
                <button
                  type="button"
                  disabled={updatingId === item.id}
                  onClick={() => handleToggle(item)}
                  className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 border transition shrink-0 active:scale-95 ${
                    item.available
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                      : 'bg-red-600 text-white border-red-500 hover:bg-red-500 shadow-lg shadow-red-600/30'
                  }`}
                  title={item.available ? 'Clic para marcar como Agotado' : 'Clic para reponer y marcar como Disponible'}
                >
                  {item.available ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Disponible</span>
                    </>
                  ) : (
                    <>
                      <PackageX className="w-4 h-4 text-white" />
                      <span>Agotado (86)</span>
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Informativo */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Sincronizado al instante con la Carta Web y Comandas de Meseros
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition text-xs"
          >
            Listo, volver a Cocina
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
