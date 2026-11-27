import { db, isFirebaseConfigured } from './firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  doc, 
  updateDoc, 
  getDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { Order, OrderStatus, MenuItem } from '@/types';
import { INITIAL_ORDERS, INITIAL_MENU } from '@/data/initialData';

const ORDERS_STORAGE_KEY = 'dhanna_pizza_orders_v1';
const MENU_STORAGE_KEY = 'dhanna_pizza_menu_v1';

// Event bus para sincronización en tiempo real local entre pestañas
type Listener = (orders: Order[]) => void;
const listeners = new Set<Listener>();

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel('dhanna_orders_channel');
    broadcastChannel.onmessage = (event) => {
      if (event.data?.type === 'ORDERS_UPDATED') {
        notifyListeners(getLocalOrders());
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

function getLocalOrders(): Order[] {
  if (typeof window === 'undefined') return INITIAL_ORDERS;
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ORDERS;
  }
}

function saveLocalOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    notifyListeners(orders);
    broadcastChannel?.postMessage({ type: 'ORDERS_UPDATED' });
  } catch (e) {
    console.error('Error guardando pedidos en localStorage:', e);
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
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menu));
    broadcastChannel?.postMessage({ type: 'MENU_UPDATED' });
  } catch (e) {
    console.error('Error guardando menú en localStorage:', e);
  }
}

// Suscripción reactiva en tiempo real (Soporta Firestore y emulador local sincronizado)
export function subscribeToOrders(callback: (orders: Order[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    try {
      const ordersCol = collection(db, 'orders');
      const q = query(ordersCol, orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (snapshot.empty) {
            // Si la colección de Firestore está vacía, mostrar datos iniciales locales
            const current = getLocalOrders();
            callback(current);
            return;
          }
          const list: Order[] = [];
          snapshot.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...docSnap.data() } as Order);
          });
          callback(list);
        },
        (error) => {
          console.warn('Aviso en Firestore onSnapshot (usando almacenamiento local sincronizado):', error);
          const current = getLocalOrders();
          callback(current);
        }
      );
      return unsubscribe;
    } catch (e) {
      console.warn('Fallo al suscribirse a Firestore, usando fallback local:', e);
    }
  }

  // Fallback local en tiempo real
  listeners.add(callback);
  // Emitir estado inicial
  callback(getLocalOrders());

  return () => {
    listeners.delete(callback);
  };
}

export async function createOrder(
  orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>
): Promise<Order> {
  const now = new Date().toISOString();

  if (isFirebaseConfigured && db) {
    try {
      const ordersCol = collection(db, 'orders');
      const randomOrderNumber = Math.floor(100 + Math.random() * 900);
      const newDocData = {
        ...orderData,
        orderNumber: randomOrderNumber,
        createdAt: now,
        updatedAt: now,
      };
      const docRef = await addDoc(ordersCol, newDocData);
      return {
        id: docRef.id,
        ...newDocData,
      } as Order;
    } catch (err) {
      console.warn('Error al guardar en Firestore, guardando en local:', err);
    }
  }

  const existing = getLocalOrders();
  const nextNumber = existing.length > 0 ? Math.max(...existing.map((o) => o.orderNumber || 100)) + 1 : 101;
  const newOrder: Order = {
    ...orderData,
    id: 'ord-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
    orderNumber: nextNumber,
    createdAt: now,
    updatedAt: now,
  };

  const updatedList = [newOrder, ...existing];
  saveLocalOrders(updatedList);
  return newOrder;
}

export async function updateOrderStatus(
  orderId: string, 
  status: OrderStatus, 
  extraData?: Partial<Order>
): Promise<void> {
  const now = new Date().toISOString();

  if (isFirebaseConfigured && db) {
    try {
      const orderRef = doc(db, 'orders', orderId);
      const patch: Record<string, unknown> = {
        status,
        updatedAt: now,
        ...extraData,
      };

      if (status === 'en_preparacion' && !extraData?.kitchenStartedAt) {
        patch.kitchenStartedAt = now;
      } else if (status === 'listo' && !extraData?.readyAt) {
        patch.readyAt = now;
      } else if (status === 'en_camino' && !extraData?.dispatchedAt) {
        patch.dispatchedAt = now;
      } else if (status === 'entregado' && !extraData?.completedAt) {
        patch.completedAt = now;
      }

      await updateDoc(orderRef, patch);
      return;
    } catch (err) {
      console.warn('Error actualizando en Firestore, guardando en local:', err);
    }
  }

  const current = getLocalOrders();
  const index = current.findIndex((o) => o.id === orderId);
  if (index !== -1) {
    const order = current[index];
    const updated: Order = {
      ...order,
      status,
      updatedAt: now,
      ...extraData,
    };

    if (status === 'en_preparacion' && !order.kitchenStartedAt) {
      updated.kitchenStartedAt = now;
    } else if (status === 'listo' && !order.readyAt) {
      updated.readyAt = now;
    } else if (status === 'en_camino' && !order.dispatchedAt) {
      updated.dispatchedAt = now;
    } else if (status === 'entregado' && !order.completedAt) {
      updated.completedAt = now;
    }

    current[index] = updated;
    saveLocalOrders([...current]);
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
  if (isFirebaseConfigured && db) {
    try {
      const docRef = doc(db, 'orders', orderId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Order;
      }
    } catch (e) {
      console.warn('Error buscando en Firestore, buscando en local:', e);
    }
  }

  const orders = getLocalOrders();
  return orders.find((o) => o.id === orderId || String(o.orderNumber) === orderId) || null;
}

export async function seedFirestoreWithInitialData(): Promise<boolean> {
  if (!isFirebaseConfigured || !db) return false;
  try {
    const ordersCol = collection(db, 'orders');
    for (const order of INITIAL_ORDERS) {
      await addDoc(ordersCol, order);
    }
    return true;
  } catch (err) {
    console.error('Error al poblar Firestore con datos iniciales:', err);
    return false;
  }
}

export function resetDemoData() {
  if (typeof window !== 'undefined') {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(INITIAL_MENU));
    notifyListeners(INITIAL_ORDERS);
    broadcastChannel?.postMessage({ type: 'ORDERS_UPDATED' });
  }
}

