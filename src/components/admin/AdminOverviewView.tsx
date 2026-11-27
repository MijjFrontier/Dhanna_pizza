'use client';

import React, { useState } from 'react';
import { Order, OrderStatus, MenuItem, StaffUser, Role } from '@/types';
import { updateOrderStatus, getLocalMenu, saveLocalMenu } from '@/lib/ordersService';
import { 
  DollarSign, 
  ShoppingBag, 
  Utensils, 
  Bike, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Eye, 
  EyeOff,
  Users, 
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Key,
  Trash2,
  Lock,
  CircleDollarSign
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface AdminOverviewViewProps {
  orders: Order[];
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({ orders }) => {
  const { staffList, createStaffUser, updateStaffUser, deleteStaffUser } = useAuth();
  const [activeSection, setActiveSection] = useState<'orders' | 'menu' | 'staff'>('orders');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => getLocalMenu());
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffUser | null>(null);
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({});

  const togglePinVisibility = (staffId: string) => {
    setVisiblePins((prev) => ({ ...prev, [staffId]: !prev[staffId] }));
  };

  // Cálculos de Métricas
  const totalSales = orders
    .filter((o) => o.status !== 'cancelado')
    .reduce((acc, curr) => acc + curr.total, 0);

  const activeOrdersCount = orders.filter((o) =>
    ['pendiente', 'en_preparacion', 'listo', 'en_camino'].includes(o.status)
  ).length;

  const mesaOrders = orders.filter((o) => o.type === 'mesa');
  const deliveryOrders = orders.filter((o) => o.type === 'delivery');

  // Filtrado de pedidos
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchesSearch =
      o.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(o.orderNumber).includes(searchTerm) ||
      (o.tableNumber && o.tableNumber.includes(searchTerm));
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus);
  };

  const toggleItemAvailability = (itemId: string) => {
    const updated = menuItems.map((item) =>
      item.id === itemId ? { ...item, available: !item.available } : item
    );
    setMenuItems(updated);
    saveLocalMenu(updated);
  };

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Ventas Totales
            </span>
            <span className="text-2xl font-black text-amber-400 mt-1 block font-mono">
              S/ {totalSales.toFixed(2)}
            </span>
            <span className="text-[11px] text-zinc-500 mt-1 block">
              {orders.length} órdenes registradas
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Pedidos en Vivo
            </span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">
              {activeOrdersCount}
            </span>
            <span className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Cocina / Ruta activa
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Salón Mesa
            </span>
            <span className="text-2xl font-black text-amber-300 mt-1 block font-mono">
              {mesaOrders.length}
            </span>
            <span className="text-[11px] text-zinc-500 mt-1 block">
              S/ {mesaOrders.reduce((a, b) => a + b.total, 0).toFixed(2)} acumulado
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-600/10 text-amber-400 border border-amber-600/20">
            <Utensils className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 text-white flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Delivery Domicilio
            </span>
            <span className="text-2xl font-black text-red-400 mt-1 block font-mono">
              {deliveryOrders.length}
            </span>
            <span className="text-[11px] text-zinc-500 mt-1 block">
              S/ {deliveryOrders.reduce((a, b) => a + b.total, 0).toFixed(2)} acumulado
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-red-500/10 text-red-400 border border-red-500/20">
            <Bike className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Selector de sub-sección Admin */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
        <button
          onClick={() => setActiveSection('orders')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeSection === 'orders'
              ? 'bg-amber-500 text-zinc-950'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Gestión de Comandas</span>
        </button>

        <button
          onClick={() => setActiveSection('menu')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeSection === 'menu'
              ? 'bg-amber-500 text-zinc-950'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Carta & Platos ({menuItems.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('staff')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
            activeSection === 'staff'
              ? 'bg-amber-500 text-zinc-950'
              : 'bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Personal & Roles</span>
        </button>
      </div>

      {/* SECCIÓN 1: GESTIÓN DE COMANDAS */}
      {activeSection === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Buscador */}
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder="Buscar por cliente, orden #, mesa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-amber-400"
              />
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>

            {/* Filtros de estado */}
            <div className="flex flex-wrap gap-1 text-xs">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'pendiente', label: 'Pendiente' },
                { id: 'en_preparacion', label: 'En Cocina' },
                { id: 'listo', label: 'Listo' },
                { id: 'en_camino', label: 'En Camino' },
                { id: 'entregado', label: 'Entregado' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                    statusFilter === st.id
                      ? 'bg-zinc-800 text-amber-400 border border-amber-400/40'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tabla de Pedidos */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-800">
                  <tr>
                    <th className="py-4 px-4">Orden</th>
                    <th className="py-4 px-4">Tipo</th>
                    <th className="py-4 px-4">Cliente / Mesa</th>
                    <th className="py-4 px-4">Platos</th>
                    <th className="py-4 px-4">Total</th>
                    <th className="py-4 px-4">Estado</th>
                    <th className="py-4 px-4 text-right">Acción Rápida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-zinc-500">
                        No se encontraron comandas con los filtros actuales.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-zinc-850/50 transition">
                        <td className="py-3 px-4 font-mono font-bold text-white">
                          #{order.orderNumber}
                        </td>
                        <td className="py-3 px-4">
                          {order.type === 'mesa' ? (
                            <span className="bg-amber-500/15 text-amber-400 font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 text-[11px]">
                              <Utensils className="w-3 h-3" />
                              Mesa #{order.tableNumber}
                            </span>
                          ) : (
                            <span className="bg-red-500/15 text-red-400 font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 text-[11px]">
                              <Bike className="w-3 h-3" />
                              Delivery
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <strong className="text-white block">{order.customer.name}</strong>
                          <span className="text-[11px] text-zinc-400">
                            {order.type === 'delivery' ? order.customer.address : order.customer.phone}
                          </span>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="line-clamp-1">
                            {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-amber-400">
                          S/ {order.total.toFixed(2)}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                              order.status === 'entregado'
                                ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/40'
                                : order.status === 'listo'
                                ? 'bg-amber-950/80 text-amber-400 border-amber-500/40'
                                : order.status === 'en_camino'
                                ? 'bg-blue-950/80 text-blue-400 border-blue-500/40'
                                : order.status === 'en_preparacion'
                                ? 'bg-orange-950/80 text-orange-400 border-orange-500/40'
                                : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                            }`}
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="en_preparacion">En Preparación</option>
                            <option value="listo">Listo</option>
                            <option value="en_camino">En Camino</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <a
                            href={`/pedido/${order.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-amber-400 hover:underline font-semibold"
                          >
                            Ver en Vivo
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN 2: ADMINISTRADOR DEL MENÚ */}
      {activeSection === 'menu' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-white">
              Gestión de Carta (Disponibilidad y Precios)
            </h3>
            <button
              onClick={() => setIsAddProductOpen(true)}
              className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Plato / Pizza</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <span className="text-[10px] uppercase font-bold text-zinc-500 block mt-0.5">
                      Categoría: {item.category}
                    </span>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>
                  <span className="font-mono font-black text-amber-400 text-sm whitespace-nowrap">
                    S/ {item.basePrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleItemAvailability(item.id)}
                      className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition ${
                        item.available
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-red-500/15 text-red-400 border-red-500/30'
                      }`}
                    >
                      {item.available ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Disponible</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Agotado</span>
                        </>
                      )}
                    </button>
                  </div>

                  <span className="text-[11px] text-zinc-500">
                    {item.sizes ? `${item.sizes.length} tamaños` : 'Estándar'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Modal para agregar producto al menú */}
          {isAddProductOpen && (
            <AddMenuItemModal
              onClose={() => setIsAddProductOpen(false)}
              onAdd={(newItem) => {
                const updated = [newItem, ...menuItems];
                setMenuItems(updated);
                saveLocalMenu(updated);
                setIsAddProductOpen(false);
              }}
            />
          )}
        </div>
      )}

      {/* SECCIÓN 3: PERSONAL, ROLES & PINS DE ACCESO */}
      {activeSection === 'staff' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                <span>Gestión de Empleados & PINs de Acceso</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Crea y administra los perfiles con su respectivo PIN para Cocina, Meseros, Deliverys, Cajeros y Admins.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingStaff(null);
                setIsStaffModalOpen(true);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold px-4 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 shadow-md active:scale-98 transition"
            >
              <Plus className="w-4 h-4" />
              <span>+ Crear Nuevo Empleado</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffList.map((member) => {
              const isPinVisible = visiblePins[member.id] || false;
              return (
                <div
                  key={member.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-4 flex flex-col justify-between shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] uppercase font-black px-2.5 py-1 rounded-full ${
                          member.role === 'admin'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : member.role === 'cocina'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : member.role === 'mesero'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : member.role === 'motorizado'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                        }`}
                      >
                        Rol: {member.role}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Activo
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-white text-base">{member.name}</h4>
                      {member.email && (
                        <p className="text-xs text-zinc-400 mt-0.5">{member.email}</p>
                      )}
                      {member.phone && (
                        <p className="text-xs text-zinc-500 mt-0.5">Tel: {member.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* PIN Display y Acciones */}
                  <div className="pt-3 border-t border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-xl border border-zinc-800">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Key className="w-3.5 h-3.5 text-amber-400" />
                        <span>PIN de Ingreso:</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-amber-400 text-sm tracking-widest">
                          {isPinVisible ? member.pin : '••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePinVisibility(member.id)}
                          className="p-1 text-zinc-400 hover:text-white transition"
                          title={isPinVisible ? 'Ocultar PIN' : 'Ver PIN'}
                        >
                          {isPinVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStaff(member);
                          setIsStaffModalOpen(true);
                        }}
                        className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-750 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition border border-zinc-700/60"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Editar PIN</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`¿Estás seguro de eliminar el perfil de ${member.name}?`)) {
                            const res = deleteStaffUser(member.id);
                            if (!res.success) alert(res.error);
                          }
                        }}
                        className="p-2 bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 rounded-xl transition border border-zinc-700/60"
                        title="Eliminar empleado"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal de Crear / Editar Empleado con PIN */}
          {isStaffModalOpen && (
            <AddEditStaffModal
              staffToEdit={editingStaff}
              onClose={() => {
                setIsStaffModalOpen(false);
                setEditingStaff(null);
              }}
              onSave={(data) => {
                if (editingStaff) {
                  const res = updateStaffUser(editingStaff.id, data);
                  if (!res.success) {
                    alert(res.error);
                    return false;
                  }
                } else {
                  const res = createStaffUser(data);
                  if (!res.success) {
                    alert(res.error);
                    return false;
                  }
                }
                setIsStaffModalOpen(false);
                setEditingStaff(null);
                return true;
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

function AddMenuItemModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (item: MenuItem) => void;
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'pizzas' | 'pastas' | 'entradas_postres' | 'bebidas'>('pizzas');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('32');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newItem: MenuItem = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category,
      description: description.trim(),
      basePrice: parseFloat(price) || 25,
      image,
      available: true,
      sizes:
        category === 'pizzas'
          ? [
              { name: 'Personal (4 porciones)', price: parseFloat(price) || 24 },
              { name: 'Mediana (6 porciones)', price: (parseFloat(price) || 24) + 14 },
              { name: 'Familiar (8 porciones)', price: (parseFloat(price) || 24) + 28 },
            ]
          : undefined,
    };

    onAdd(newItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <h3 className="font-black text-lg">Agregar Nuevo Plato a la Carta</h3>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1">Nombre del Plato / Pizza</label>
            <input
              type="text"
              required
              placeholder="Ej. Pizza Fugazzeta Especial"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white font-bold"
            >
              <option value="pizzas">Pizzas</option>
              <option value="pastas">Pastas</option>
              <option value="entradas_postres">Entradas & Postres</option>
              <option value="bebidas">Bebidas</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Precio Base (S/)</label>
            <input
              type="number"
              step="0.5"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Descripción</label>
            <textarea
              rows={2}
              placeholder="Ingredientes, preparación tradicional..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 font-bold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold"
            >
              Guardar Plato
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddEditStaffModal({
  staffToEdit,
  onClose,
  onSave,
}: {
  staffToEdit: StaffUser | null;
  onClose: () => void;
  onSave: (data: Omit<StaffUser, 'id'>) => boolean;
}) {
  const [name, setName] = useState(staffToEdit?.name || '');
  const [role, setRole] = useState<Role>(staffToEdit?.role || 'cocina');
  const [pin, setPin] = useState(staffToEdit?.pin || '');
  const [phone, setPhone] = useState(staffToEdit?.phone || '');
  const [email, setEmail] = useState(staffToEdit?.email || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Por favor ingresa el nombre del empleado.');
      return;
    }

    if (!/^\d{4,6}$/.test(pin.trim())) {
      setError('El PIN debe tener entre 4 y 6 dígitos numéricos (ej. 1234, 5555).');
      return;
    }

    onSave({
      name: name.trim(),
      role,
      pin: pin.trim(),
      phone: phone.trim() || undefined,
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@dhannapizza.com`,
      active: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-amber-400" />
            <h3 className="font-black text-lg">
              {staffToEdit ? 'Editar Perfil y PIN' : 'Crear Perfil de Empleado'}
            </h3>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white text-xs font-bold">
            Cerrar
          </button>
        </div>

        {error && (
          <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1 font-semibold">
              Nombre Completo <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Roberto Salcedo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-400 mb-1 font-semibold">
                Rol / Puesto <span className="text-red-400">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white font-bold focus:outline-none focus:border-amber-400"
              >
                <option value="cocina">👨‍🍳 Cocina</option>
                <option value="mesero">🍽️ Mesero</option>
                <option value="motorizado">🛵 Delivery</option>
                <option value="cajero">💵 Cajero</option>
                <option value="admin">🛡️ Administrador</option>
              </select>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-semibold">
                PIN de Acceso <span className="text-red-400">*</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                placeholder="4 a 6 dígitos"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white font-mono font-bold tracking-widest focus:outline-none focus:border-amber-400 text-center"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-semibold">Teléfono / WhatsApp (Opcional)</label>
            <input
              type="tel"
              placeholder="Ej. 987-654-321"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-semibold">Correo de Contacto (Opcional)</label>
            <input
              type="email"
              placeholder="empleado@dhannapizza.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="pt-3 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-750 text-white rounded-xl font-bold text-xs transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl font-black text-xs transition shadow-md"
            >
              {staffToEdit ? 'Guardar Cambios' : 'Crear Empleado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

