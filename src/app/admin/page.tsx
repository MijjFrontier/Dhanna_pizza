'use client';

import React, { useState, useEffect } from 'react';
import { Order, Role } from '@/types';
import { subscribeToOrders } from '@/lib/ordersService';
import { useAuth } from '@/context/AuthContext';
import { AdminNavbar } from '@/components/admin/AdminNavbar';
import { AdminOverviewView } from '@/components/admin/AdminOverviewView';
import { KitchenView } from '@/components/admin/KitchenView';
import { WaiterView } from '@/components/admin/WaiterView';
import { DeliveryView } from '@/components/admin/DeliveryView';
import { playChimeSound } from '@/lib/soundAlert';

export default function AdminPage() {
  const { currentRole, setRole } = useAuth();
  const [activeTab, setActiveTab] = useState<Role>(currentRole);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Mantener sincronizado activeTab si cambia currentRole
  useEffect(() => {
    setActiveTab(currentRole);
  }, [currentRole]);

  // Suscripción reactiva en tiempo real a las comandas (Firestore o Local Broadcast)
  useEffect(() => {
    let previousOrdersCount = 0;

    const unsubscribe = subscribeToOrders((newOrders) => {
      // Si entra un nuevo pedido, sonar campana para el personal
      if (previousOrdersCount > 0 && newOrders.length > previousOrdersCount) {
        playChimeSound();
      }
      previousOrdersCount = newOrders.length;
      setOrders(newOrders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Barra de navegación superior con selector de roles */}
      <AdminNavbar
        orders={orders}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setRole(tab);
        }}
      />

      {/* Contenido principal según el rol seleccionado */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-zinc-500 text-xs">Cargando sistema de comandas...</p>
          </div>
        ) : (
          <>
            {activeTab === 'admin' && <AdminOverviewView orders={orders} />}
            {activeTab === 'cocina' && <KitchenView orders={orders} />}
            {activeTab === 'mesero' && <WaiterView orders={orders} />}
            {activeTab === 'motorizado' && <DeliveryView orders={orders} />}
          </>
        )}
      </main>
    </div>
  );
}

