'use client';

import React, { useState } from 'react';
import { Order, MenuItem } from '@/types';
import { updateOrderStatus, createOrder, getLocalMenu } from '@/lib/ordersService';
import { 
  UtensilsCrossed, 
  BellRing, 
  CheckCircle2, 
  Clock, 
  Plus, 
  X, 
  ShoppingBag,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

interface WaiterViewProps {
  orders: Order[];
}

export const WaiterView: React.FC<WaiterViewProps> = ({ orders }) => {
  const [isTakeOrderModalOpen, setIsTakeOrderModalOpen] = useState(false);

  // Filtrar pedidos de salón (MESA)
  const mesaOrders = orders.filter((o) => o.type === 'mesa');

  // Pedidos listos para servir (URGENTE)
  const readyOrders = mesaOrders.filter((o) => o.status === 'listo');

  // Pedidos en cocina (en preparación o pendientes)
  const cookingOrders = mesaOrders.filter(
    (o) => o.status === 'pendiente' || o.status === 'en_preparacion'
  );

  // Pedidos servidos recientemente
  const completedOrders = mesaOrders
    .filter((o) => o.status === 'entregado')
    .slice(0, 6);

  const handleServeOrder = async (orderId: string) => {
    await updateOrderStatus(orderId, 'entregado', {
      completedAt: new Date().toISOString(),
    });
    playChimeSound();
  };

  return (
    <div className="space-y-8">
      {/* Barra de cabecera con botón Tomar Pedido */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              Panel de Meseros & Salón
            </h2>
            <p className="text-xs text-zinc-400">
              Control de comandas de salón y atención de platos listos para servir
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsTakeOrderModalOpen(true)}
          className="bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-600 hover:to-red-700 text-white font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-lg shadow-amber-600/20 active:scale-98 transition text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Tomar Pedido en Mesa</span>
        </button>
      </div>

      {/* SECCIÓN URGENTE: PLATOS LISTOS PARA SERVIR EN MESA */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 animate-pulse">
            <BellRing className="w-5 h-5" />
          </span>
          <h3 className="text-lg font-black text-white">
            ¡Listos para Servir en Mesa! ({readyOrders.length})
          </h3>
          <span className="text-xs text-zinc-400 hidden sm:inline">
            La cocina ha terminado la cocción • Servir inmediatamente caliente
          </span>
        </div>

        {readyOrders.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 text-center text-zinc-500 text-xs">
            No hay platos pendientes de servir en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {readyOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900 border-2 border-emerald-500/80 rounded-3xl p-5 text-white shadow-xl shadow-emerald-500/10 flex flex-col justify-between space-y-4 relative overflow-hidden ring-4 ring-emerald-500/20 animate-fadeIn"
              >
                <div className="flex items-center justify-between">
                  <div className="bg-emerald-500 text-zinc-950 font-black px-3.5 py-1.5 rounded-xl text-base flex items-center gap-2">
                    <UtensilsCrossed className="w-4 h-4" />
                    <span>MESA #{order.tableNumber}</span>
                  </div>
                  <span className="font-mono font-bold text-xs text-emerald-400">
                    Comanda #{order.orderNumber}
                  </span>
                </div>

                <div>
                  <h4 className="font-semibold text-sm text-zinc-200">
                    {order.customer.name}
                  </h4>
                  {order.customer.notes && (
                    <p className="text-xs text-amber-300 italic mt-0.5">
                      &ldquo;{order.customer.notes}&rdquo;
                    </p>
                  )}
                </div>

                {/* Lista de Platos a Llevar */}
                <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800/80 space-y-1.5 text-xs">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between font-medium">
                      <span>
                        <strong className="text-amber-400">{item.quantity}x</strong> {item.name}
                        {item.selectedSize && ` (${item.selectedSize.name.split(' ')[0]})`}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleServeOrder(order.id)}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-zinc-950 font-black py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition text-sm"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Marcar como Servido en Mesa</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECCIÓN EN COCINA / PREPARACIÓN */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <h3 className="text-lg font-black text-white">
            En el Horno & Cocina ({cookingOrders.length})
          </h3>
        </div>

        {cookingOrders.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-6 text-center text-zinc-500 text-xs">
            No hay comandas de mesa en preparación.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cookingOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="bg-zinc-800 text-amber-400 font-black px-3 py-1 rounded-xl text-sm flex items-center gap-1.5">
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>MESA #{order.tableNumber}</span>
                  </div>
                  <span className="text-xs font-semibold text-amber-400">
                    {order.status === 'pendiente' ? '⏳ En cola' : '🔥 Horneando'}
                  </span>
                </div>

                <div className="text-xs text-zinc-300">
                  <span className="text-zinc-500">Cliente:</span> {order.customer.name}
                </div>

                <div className="space-y-1 text-xs text-zinc-400 border-t border-zinc-800 pt-2">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                    </div>
                  ))}
                </div>

                <div className="text-right text-xs font-mono font-bold text-amber-400 pt-2 border-t border-zinc-800">
                  Total: S/ {order.total.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECCIÓN SERVIDOS RECIENTEMENTE */}
      {completedOrders.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
            Mesas Atendidas Recientemente
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {completedOrders.map((order) => (
              <div
                key={order.id}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3 text-center"
              >
                <span className="text-xs font-bold text-zinc-300 block">
                  Mesa #{order.tableNumber}
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                  ✓ Servido
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  S/ {order.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODAL PARA TOMAR PEDIDO EN MESA DIRECTO */}
      {isTakeOrderModalOpen && (
        <WaiterTakeOrderModal onClose={() => setIsTakeOrderModalOpen(false)} />
      )}
    </div>
  );
};

// Sub-componente para tomar comanda en mesa directamente por el mesero
function WaiterTakeOrderModal({ onClose }: { onClose: () => void }) {
  const [table, setTable] = useState('1');
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedItems, setSelectedItems] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [menu] = useState<MenuItem[]>(() => getLocalMenu());
  const [submitting, setSubmitting] = useState(false);

  const addItem = (item: MenuItem) => {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.item.id === item.id);
      if (exists) {
        return prev.map((i) =>
          i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const removeItem = (itemId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.item.id !== itemId));
  };

  const total = selectedItems.reduce(
    (acc, curr) => acc + curr.item.basePrice * curr.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert('Agrega al menos un plato a la comanda.');
      return;
    }

    setSubmitting(true);
    try {
      await createOrder({
        type: 'mesa',
        tableNumber: table,
        customer: {
          name: customerName.trim() || `Mesa #${table}`,
          phone: 'Salón',
          notes: notes.trim() || undefined,
        },
        items: selectedItems.map((si) => ({
          id: `item-${Date.now()}-${Math.random()}`,
          menuItemId: si.item.id,
          name: si.item.name,
          category: si.item.category,
          unitPrice: si.item.basePrice,
          quantity: si.quantity,
        })),
        subtotal: total,
        deliveryFee: 0,
        total,
        status: 'pendiente',
        paymentMethod: 'efectivo',
        isPaid: false,
        waiterName: 'Mesero en Salón',
      });

      playChimeSound();
      onClose();
    } catch {
      alert('Error al enviar comanda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-amber-400" />
            <h3 className="font-black text-lg">Tomar Pedido de Mesa (Mesero)</h3>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1">Mesa N°</label>
              <select
                value={table}
                onChange={(e) => setTable(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-sm text-white font-bold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                  <option key={num} value={num}>
                    Mesa #{num}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-zinc-400 block mb-1">Cliente / Comensal</label>
              <input
                type="text"
                placeholder="Ej. Familia López"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Indicaciones especiales</label>
            <input
              type="text"
              placeholder="Ej. Sin salchicha, salsas aparte"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-sm text-white"
            />
          </div>

          {/* Menú para agregar rápido */}
          <div>
            <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-2">
              Seleccionar Platos de la Carta
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {menu.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addItem(item)}
                  className="p-2.5 bg-zinc-800/70 hover:bg-zinc-800 border border-zinc-700/60 rounded-xl text-left text-xs flex items-center justify-between transition"
                >
                  <span className="font-semibold text-white truncate max-w-[170px]">
                    {item.name}
                  </span>
                  <span className="font-mono text-amber-400 font-bold">
                    +S/ {item.basePrice.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Comanda en construcción */}
          {selectedItems.length > 0 && (
            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 space-y-2">
              <span className="text-xs font-bold text-amber-400 block">
                Comanda de Mesa #{table}:
              </span>
              <div className="space-y-1.5 text-xs">
                {selectedItems.map((si) => (
                  <div key={si.item.id} className="flex items-center justify-between">
                    <span>
                      {si.quantity}x {si.item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold">
                        S/ {(si.item.basePrice * si.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(si.item.id)}
                        className="text-red-400 text-xs hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-zinc-800 flex justify-between font-bold text-sm">
                <span>Total Mesa</span>
                <span className="text-amber-400 font-mono">S/ {total.toFixed(2)}</span>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || selectedItems.length === 0}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-zinc-950 font-black py-3 rounded-2xl text-sm transition"
          >
            {submitting ? 'Enviando a cocina...' : `Enviar Comanda a Cocina (Mesa #${table})`}
          </button>
        </form>
      </div>
    </div>
  );
}

