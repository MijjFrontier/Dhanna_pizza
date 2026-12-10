import { Order, OrderStatus, MenuItem } from '@/types';
import { INITIAL_MENU } from '@/data/initialData';
import { apiRequest, getApiBaseUrl } from './apiClient';

const ORDERS_STORAGE_KEY = 'dhanna_pizza_orders_v2';
const MENU_STORAGE_KEY = 'dhanna_pizza_menu_v1';

export interface ElectronicReceipt {
  receiptNumber: string;
  verificationCode: string;
  issuedAt: string;
  issuer: {
    businessName: string;
    ruc: string;
    address: string;
  };
  customerName: string;
  orderType: string;
  paymentMethod: string;
  isPaid: boolean;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  totals: {
    opGravada: number;
    igv: number;
    deliveryFee: number;
    total: number;
  };
  runtime: string;
}

type Listener = (orders: Order[]) => void;
const listeners = new Set<Listener>();

type MenuListener = (menu: MenuItem[]) => void;
const menuListeners = new Set<MenuListener>();

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel('dhanna_orders_channel');
    broadcastChannel.onmessage = (event) => {
      if (event.data?.type === 'ORDERS_UPDATED') {
        notifyListeners(getLocalOrders());
      } else if (event.data?.type === 'MENU_UPDATED') {
        notifyMenuListeners(getLocalMenu());
      }
    };
  } catch {
    // BroadcastChannel no soportado
  }
}

function notifyListeners(orders: Order[]) {
  listeners.forEach((callback) => {
    try {
      callback(orders);
    } catch (e) {
      console.error('Error en listener de pedidos:', e);
    }
  });
}

function notifyMenuListeners(menu: MenuItem[]) {
  menuListeners.forEach((callback) => {
    try {
      callback(menu);
    } catch (e) {
      console.error('Error en listener de carta:', e);
    }
  });
}

function getLocalOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: Order[] = JSON.parse(raw);
    return parsed.filter((o) => !['ord-101', 'ord-102', 'ord-103', 'ord-104'].includes(o.id));
  } catch {
    return [];
  }
}

function saveLocalOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    notifyListeners(orders);
    broadcastChannel?.postMessage({ type: 'ORDERS_UPDATED' });
  } catch (e) {
    console.error('Error guardando pedidos en caché local:', e);
  }
}

export function getLocalMenu(): MenuItem[] {
  if (typeof window === 'undefined') return INITIAL_MENU;
  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(INITIAL_MENU));
      return INITIAL_MENU;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_MENU;
  }
}

export function saveLocalMenu(menu: MenuItem[]) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menu));
      notifyMenuListeners(menu);
      broadcastChannel?.postMessage({ type: 'MENU_UPDATED' });
    } catch (e) {
      console.error('Error guardando menú en caché local:', e);
    }
  }

  // Sincronizar con menu-service vía API Gateway
  apiRequest<{ items: MenuItem[] }>('/menu', {
    method: 'PUT',
    body: JSON.stringify({ items: menu }),
  })
    .then((res) => {
      if (Array.isArray(res.items) && typeof window !== 'undefined') {
        localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(res.items));
        notifyMenuListeners(res.items);
      }
    })
    .catch((e) => {
      console.warn('Aviso sincronizando carta con menu-service:', e);
    });
}

export async function toggleMenuItemAvailability(itemId: string, available: boolean) {
  const current = getLocalMenu();
  const updated = current.map((item) =>
    item.id === itemId ? { ...item, available } : item
  );
  if (typeof window !== 'undefined') {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(updated));
    notifyMenuListeners(updated);
    broadcastChannel?.postMessage({ type: 'MENU_UPDATED' });
  }

  try {
    await apiRequest(`/menu/${encodeURIComponent(itemId)}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ available }),
    });
  } catch (e) {
    console.warn('Aviso actualizando disponibilidad en menu-service:', e);
  }
}

export async function deleteMenuItemFromService(itemId: string) {
  try {
    await apiRequest(`/menu/${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
    });
  } catch (e) {
    console.warn('Error eliminando plato en menu-service:', e);
  }
}

// Alias de compatibilidad si alguna vista aún lo importa con el nombre previo
export const deleteMenuItemFromFirestore = deleteMenuItemFromService;

export function subscribeToMenu(callback: (menu: MenuItem[]) => void): () => void {
  menuListeners.add(callback);
  let active = true;

  const fetchMenu = async () => {
    try {
      const res = await apiRequest<{ items: MenuItem[] }>('/menu');
      if (active && Array.isArray(res.items) && res.items.length > 0) {
        if (typeof window !== 'undefined') {
          localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(res.items));
        }
        callback(res.items);
        return;
      }
    } catch {
      // Fallback al caché local si el microservicio aún está iniciando
    }
    if (active) {
      callback(getLocalMenu());
    }
  };

  fetchMenu();
  const pollId = typeof window !== 'undefined' ? window.setInterval(fetchMenu, 15000) : null;

  return () => {
    active = false;
    menuListeners.delete(callback);
    if (pollId !== null) window.clearInterval(pollId);
  };
}

export function subscribeToOrders(callback: (orders: Order[]) => void): () => void {
  listeners.add(callback);
  let active = true;
  let eventSource: EventSource | null = null;
  let pollInterval: number | null = null;

  const fetchOrdersSnapshot = async () => {
    try {
      const res = await apiRequest<{ orders: Order[] }>('/orders');
      if (active && Array.isArray(res.orders)) {
        if (typeof window !== 'undefined') {
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(res.orders));
        }
        callback(res.orders);
        return true;
      }
    } catch {
      // Si el backend no responde, usar caché local
    }
    return false;
  };

  // Cargar snapshot inicial
  fetchOrdersSnapshot().then((ok) => {
    if (!ok && active) {
      callback(getLocalOrders());
    }
  });

  // Suscripción en tiempo real mediante Server-Sent Events (SSE) hacia orders-service
  if (typeof window !== 'undefined' && typeof EventSource !== 'undefined') {
    try {
      const streamUrl = `${getApiBaseUrl()}/orders/stream`;
      eventSource = new EventSource(streamUrl);
      eventSource.onmessage = (event) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(event.data);
          if (Array.isArray(parsed.orders)) {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(parsed.orders));
            callback(parsed.orders);
          }
        } catch {
          // Ignorar mensaje malformado
        }
      };
      eventSource.onerror = () => {
        // El navegador reintenta SSE automáticamente; mantenemos polling de respaldo cada 6s
      };
    } catch {
      // Fallback a polling si EventSource falla
    }

    pollInterval = window.setInterval(fetchOrdersSnapshot, 6000);
  }

  return () => {
    active = false;
    listeners.delete(callback);
    if (eventSource) eventSource.close();
    if (pollInterval !== null) window.clearInterval(pollInterval);
  };
}

export async function createOrder(
  orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  try {
    const res = await apiRequest<{ order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    const existing = getLocalOrders().filter((o) => o.id !== res.order.id);
    saveLocalOrders([res.order, ...existing]);
    return res.order;
  } catch (err) {
    console.warn('Error llamando a orders-service, usando respaldo local:', err);
    const now = new Date().toISOString();
    const existing = getLocalOrders();
    const nextNumber = existing.length > 0 ? Math.max(...existing.map((o) => o.orderNumber || 100)) + 1 : 101;
    const newOrder: Order = {
      ...orderData,
      id: 'ord-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
      orderNumber: nextNumber,
      createdAt: now,
      updatedAt: now,
    };
    saveLocalOrders([newOrder, ...existing]);
    return newOrder;
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  extraData?: Partial<Order>
): Promise<void> {
  const now = new Date().toISOString();

  const current = getLocalOrders();
  const index = current.findIndex((o) => o.id === orderId);
  if (index !== -1) {
    const order = current[index];
    const updatedOrder: Order = {
      ...order,
      status,
      updatedAt: now,
      ...extraData,
    };

    if (status === 'en_preparacion' && !order.kitchenStartedAt) {
      updatedOrder.kitchenStartedAt = now;
    } else if (status === 'listo' && !order.readyAt) {
      updatedOrder.readyAt = now;
    } else if (status === 'en_camino' && !order.dispatchedAt) {
      updatedOrder.dispatchedAt = now;
    } else if (status === 'entregado' && !order.completedAt) {
      updatedOrder.completedAt = now;
    }

    current[index] = updatedOrder;
    saveLocalOrders([...current]);
  }

  try {
    const res = await apiRequest<{ order: Order }>(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, extraData }),
    });
    if (res.order) {
      const list = getLocalOrders();
      const idx = list.findIndex((o) => o.id === res.order.id);
      if (idx !== -1) {
        list[idx] = res.order;
        saveLocalOrders([...list]);
      }
    }
  } catch (err) {
    console.warn('Aviso actualizando estado en orders-service:', err);
  }
}

export async function assignDriverToOrder(
  orderId: string,
  driver: { id: string; name: string; phone: string }
): Promise<void> {
  await updateOrderStatus(orderId, 'en_camino', {
    assignedDriver: driver,
    dispatchedAt: new Date().toISOString(),
  });
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  try {
    const res = await apiRequest<{ order: Order }>(`/orders/${encodeURIComponent(orderId)}`);
    if (res.order) return res.order;
  } catch {
    // Buscar en caché local si no responde
  }

  const orders = getLocalOrders();
  return orders.find((o) => o.id === orderId || String(o.orderNumber) === orderId) || null;
}

export async function generateElectronicReceipt(order: Order): Promise<ElectronicReceipt> {
  const res = await apiRequest<{ receipt: ElectronicReceipt }>('/receipt', {
    method: 'POST',
    body: JSON.stringify({ order }),
  });
  return res.receipt;
}

export function resetDemoData() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('dhanna_pizza_orders_v1');
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
    notifyListeners([]);
    broadcastChannel?.postMessage({ type: 'ORDERS_UPDATED' });
  }
}
