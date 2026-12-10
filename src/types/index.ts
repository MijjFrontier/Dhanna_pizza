export type Role = 'admin' | 'cocina' | 'mesero' | 'motorizado' | 'cajero';

export type OrderType = 'mesa' | 'delivery';

export type OrderStatus = 
  | 'pendiente'        // Recién ingresado, en espera de cocina
  | 'en_preparacion'   // Cocina tomó la orden y está horneando/cocinando
  | 'listo'            // Listo en mostrador: para servir en mesa o para que salga el delivery
  | 'en_camino'        // Repartidor en ruta con el pedido (solo delivery)
  | 'entregado'        // Servido en mesa o entregado en el domicilio
  | 'cancelado';       // Cancelado

export type PaymentMethod = 'efectivo' | 'tarjeta' | 'yape' | 'plin' | 'transferencia';

export interface MenuItemOption {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'pizzas' | 'pastas' | 'entradas_postres' | 'bebidas';
  description: string;
  basePrice: number;
  image: string;
  sizes?: { name: string; price: number }[];
  crustOptions?: string[];
  extras?: { name: string; price: number }[];
  available: boolean;
  popular?: boolean;
  vegetarian?: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  category: string;
  selectedSize?: { name: string; price: number };
  selectedCrust?: string;
  selectedExtras?: { name: string; price: number }[];
  unitPrice: number;
  quantity: number;
  notes?: string;
}

export interface OrderCustomer {
  uid?: string;
  email?: string;
  name: string;
  phone: string;
  address?: string;
  reference?: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  type: OrderType;
  tableNumber?: string;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentLocation?: 'web' | 'caja';
  isPaid: boolean;
  assignedDriver?: {
    id: string;
    name: string;
    phone: string;
  };
  waiterName?: string;
  createdByWaiter?: {
    id: string;
    name: string;
  };
  servedByName?: string;
  servedByWaiter?: {
    id: string;
    name: string;
  };
  kitchenStartedAt?: string;
  readyAt?: string;
  dispatchedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffUser {
  id: string;
  name: string;
  role: Role;
  pin: string;
  email?: string;
  phone?: string;
  active: boolean;
}
