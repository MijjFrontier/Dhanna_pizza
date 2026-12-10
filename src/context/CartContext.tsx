'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { OrderItem, OrderType, PaymentMethod, MenuItem, Order } from '@/types';
import { createOrder } from '@/lib/ordersService';
import { useCustomerAuth } from './CustomerAuthContext';
import { saveCustomerOrderId } from '@/lib/customerOrders';

interface CartContextType {
  items: OrderItem[];
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  tableNumber: string;
  setTableNumber: (table: string) => void;
  customerName: string;
  setCustomerName: (name: string) => void;
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;
  deliveryAddress: string;
  setDeliveryAddress: (address: string) => void;
  deliveryReference: string;
  setDeliveryReference: (ref: string) => void;
  customerNotes: string;
  setCustomerNotes: (notes: string) => void;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (pm: PaymentMethod) => void;
  paymentLocation: 'web' | 'caja';
  setPaymentLocation: (loc: 'web' | 'caja') => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    item: MenuItem,
    selectedSize?: { name: string; price: number },
    selectedCrust?: string,
    selectedExtras?: { name: string; price: number }[],
    notes?: string,
    quantity?: number
  ) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
  submitOrder: () => Promise<Order>;
  isSubmitting: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'dhanna_cart_items_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { customer } = useCustomerAuth();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [tableNumber, setTableNumber] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');

  // Auto-completar nombre si el cliente inicia sesión con Google
  useEffect(() => {
    if (customer?.displayName && !customerName) {
      setCustomerName(customer.displayName);
    }
  }, [customer, customerName]);
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [deliveryReference, setDeliveryReference] = useState<string>('');
  const [customerNotes, setCustomerNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');
  const [paymentLocation, setPaymentLocation] = useState<'web' | 'caja'>('caja');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Cargar carrito de localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // Ignorar error de carga inicial
    }
  }, []);

  // Guardar en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar error de guardado
    }
  }, [items]);

  const addToCart = (
    item: MenuItem,
    selectedSize?: { name: string; price: number },
    selectedCrust?: string,
    selectedExtras?: { name: string; price: number }[],
    notes?: string,
    quantity: number = 1
  ) => {
    // Calcular precio unitario
    let unitPrice = selectedSize ? selectedSize.price : item.basePrice;
    if (selectedExtras && selectedExtras.length > 0) {
      unitPrice += selectedExtras.reduce((acc, curr) => acc + curr.price, 0);
    }
    if (selectedCrust?.includes('+S/ 8.00')) {
      unitPrice += 8;
    }

    const uniqueId = `ci-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    const newItem: OrderItem = {
      id: uniqueId,
      menuItemId: item.id,
      name: item.name,
      category: item.category,
      selectedSize,
      selectedCrust,
      selectedExtras,
      unitPrice,
      quantity,
      notes: notes?.trim() || undefined,
    };

    setItems((prev) => [...prev, newItem]);
    setIsCartOpen(true);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter((item): item is OrderItem => item !== null)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Error silencioso
    }
  };

  const subtotal = items.reduce((acc, curr) => acc + curr.unitPrice * curr.quantity, 0);
  const deliveryFee = orderType === 'delivery' && items.length > 0 ? 5 : 0;
  const total = subtotal + deliveryFee;

  const submitOrder = async (): Promise<Order> => {
    if (items.length === 0) {
      throw new Error('El carrito está vacío.');
    }

    if (orderType === 'mesa' && !tableNumber.trim()) {
      throw new Error('Por favor ingresa o selecciona el número de mesa.');
    }

    if (orderType === 'delivery') {
      if (!customerName.trim()) throw new Error('Por favor ingresa tu nombre.');
      if (!customerPhone.trim()) throw new Error('Por favor ingresa un teléfono de contacto.');
      if (!deliveryAddress.trim()) throw new Error('Por favor ingresa la dirección de entrega.');
    }

    setIsSubmitting(true);
    try {
      const finalPaymentLocation: 'web' | 'caja' = orderType === 'delivery' ? 'web' : paymentLocation;
      const isPaidFinal = finalPaymentLocation === 'web';

      const order = await createOrder({
        type: orderType,
        tableNumber: orderType === 'mesa' ? tableNumber.trim() : undefined,
        customer: {
          uid: customer?.uid,
          email: customer?.email || undefined,
          name: customerName.trim() || customer?.displayName || (orderType === 'mesa' ? `Mesa #${tableNumber}` : 'Cliente'),
          phone: customerPhone.trim() || 'No especificado',
          address: orderType === 'delivery' ? deliveryAddress.trim() : undefined,
          reference: deliveryReference.trim() || undefined,
          notes: customerNotes.trim() || undefined,
        },
        items: [...items],
        subtotal,
        deliveryFee,
        total,
        status: 'pendiente',
        paymentMethod,
        paymentLocation: finalPaymentLocation,
        isPaid: isPaidFinal,
      });

      clearCart();
      saveCustomerOrderId(order.id);
      saveCustomerOrderId(String(order.orderNumber));
      return order;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        orderType,
        setOrderType,
        tableNumber,
        setTableNumber,
        customerName,
        setCustomerName,
        customerPhone,
        setCustomerPhone,
        deliveryAddress,
        setDeliveryAddress,
        deliveryReference,
        setDeliveryReference,
        customerNotes,
        setCustomerNotes,
        paymentMethod,
        setPaymentMethod,
        paymentLocation,
        setPaymentLocation,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        deliveryFee,
        total,
        submitOrder,
        isSubmitting,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe utilizarse dentro de un CartProvider');
  }
  return context;
};

