import { Order } from '@/types';
import { subscribeToOrders } from './ordersService';

const CUSTOMER_ORDERS_STORAGE_KEY = 'dhanna_customer_order_ids_v1';

export function saveCustomerOrderId(orderId: string) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(CUSTOMER_ORDERS_STORAGE_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const updated = [orderId, ...list.filter((id) => id !== orderId)].slice(0, 30);
    localStorage.setItem(CUSTOMER_ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignorar error de almacenamiento
  }
}

export function getCustomerOrderIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOMER_ORDERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function filterCustomerOrders(
  allOrders: Order[],
  customerUid?: string | null,
  customerEmail?: string | null
): Order[] {
  const localIds = new Set(getCustomerOrderIds());

  return allOrders.filter((order) => {
    // Coincide por UID o Email de Google Auth
    if (customerUid && order.customer?.uid === customerUid) return true;
    if (customerEmail && order.customer?.email === customerEmail) return true;

    // Coincide por almacenamiento local en este dispositivo/navegador
    if (localIds.has(order.id) || localIds.has(String(order.orderNumber))) return true;

    return false;
  });
}
