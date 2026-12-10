'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import logoImg from '../../../../public/logo.png';
import { Order, OrderStatus } from '@/types';
import { subscribeToOrders, generateElectronicReceipt, ElectronicReceipt } from '@/lib/ordersService';
import { 
  Flame, 
  Utensils, 
  Bike, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ArrowLeft, 
  Share2,
  Receipt
} from 'lucide-react';
import { playChimeSound } from '@/lib/soundAlert';

function OrderTrackingContent() {
  const params = useParams();
  const orderId = (params?.id as string) || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<ElectronicReceipt | null>(null);
  const [loadingReceipt, setLoadingReceipt] = useState(false);

  const handleGenerateReceipt = async () => {
    if (!order) return;
    setLoadingReceipt(true);
    try {
      const data = await generateElectronicReceipt(order);
      setReceipt(data);
    } catch {
      alert('No se pudo conectar con receipt-lambda.');
    } finally {
      setLoadingReceipt(false);
    }
  };

  useEffect(() => {
    if (!orderId) return;

    // Suscripción reactiva en tiempo real (Firestore o Local)
    const unsubscribe = subscribeToOrders((orders) => {
      const found = orders.find(
        (o) => o.id === orderId || String(o.orderNumber) === orderId
      );
      if (found) {
        setOrder((prev) => {
          // Sonido si el estado cambió a 'listo' o 'en_camino'
          if (prev && prev.status !== found.status) {
            playChimeSound();
          }
          return found;
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4">
        <div className="h-12 w-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mb-4" />
        <p className="text-zinc-400 font-medium">Buscando comanda en tiempo real...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4 text-center">
        <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-500 mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black mb-2">Pedido no encontrado</h1>
        <p className="text-zinc-400 text-sm max-w-sm mb-6">
          No pudimos localizar un pedido con el identificador #{orderId}. Verifica el enlace o ingresa a la carta.
        </p>
        <Link
          href="/"
          className="bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-6 py-3 rounded-xl transition"
        >
          Volver a la carta
        </Link>
      </div>
    );
  }

  // Definición de etapas según tipo de pedido
  const getStepProgress = (status: OrderStatus) => {
    if (order.type === 'mesa') {
      switch (status) {
        case 'pendiente':
          return 1;
        case 'en_preparacion':
          return 2;
        case 'listo':
          return 3;
        case 'entregado':
          return 4;
        default:
          return 1;
      }
    } else {
      switch (status) {
        case 'pendiente':
          return 1;
        case 'en_preparacion':
          return 2;
        case 'listo':
          return 3;
        case 'en_camino':
          return 4;
        case 'entregado':
          return 5;
        default:
          return 1;
      }
    }
  };

  const currentStep = getStepProgress(order.status);
  const totalSteps = order.type === 'mesa' ? 4 : 5;

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-20">
      {/* Top Header */}
      <header className="bg-zinc-900 border-b border-zinc-800 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la carta</span>
          </Link>
          <Link href="/" className="flex items-center gap-2 group">
            <Image
              src={logoImg}
              alt="Pizzas & Pastas Dhanna"
              className="h-8 sm:h-9 w-auto object-contain group-hover:scale-105 transition"
              priority
            />
          </Link>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: `Seguimiento de Pedido #${order.orderNumber} - Dhanna`,
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Enlace copiado al portapapeles');
              }
            }}
            className="p-2 text-zinc-400 hover:text-white rounded-lg bg-zinc-800 transition"
            title="Compartir enlace de rastreo"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8 space-y-6">
        {/* Banner de Estado en Vivo */}
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-850 border border-zinc-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Actualización en Vivo
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Orden #{order.orderNumber}
              </h1>
              <div className="flex items-center gap-2 mt-2">
                {order.type === 'mesa' ? (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-black uppercase tracking-wider shadow-sm">
                    <Utensils className="w-4 h-4 text-amber-400" />
                    Comer en Salón — Mesa #{order.tableNumber || '1'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-black uppercase tracking-wider shadow-sm">
                    <Bike className="w-4 h-4 text-red-400" />
                    Entrega a Domicilio (Delivery)
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {order.type === 'mesa' ? (
                <div className="flex items-center gap-3 bg-amber-500/15 border-2 border-amber-500/50 px-4 py-3 rounded-2xl shadow-lg">
                  <div className="w-11 h-11 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center font-black shadow">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-amber-400 uppercase font-black tracking-wider block">
                      Modalidad
                    </span>
                    <span className="text-base font-black text-white">
                      Mesa #{order.tableNumber || '1'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-red-500/15 border-2 border-red-500/50 px-4 py-3 rounded-2xl shadow-lg">
                  <div className="w-11 h-11 rounded-xl bg-red-500 text-white flex items-center justify-center font-black shadow">
                    <Bike className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-red-400 uppercase font-black tracking-wider block">
                      Modalidad
                    </span>
                    <span className="text-base font-black text-white">
                      Delivery
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Estado Actual y Mensaje Principal */}
          <div className="py-6 text-center space-y-3">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/30 text-amber-400 text-3xl shadow-lg">
              {order.status === 'pendiente' && '📋'}
              {order.status === 'en_preparacion' && '🍕'}
              {order.status === 'listo' && (order.type === 'mesa' ? '🍽️' : '📦')}
              {order.status === 'en_camino' && '🛵'}
              {order.status === 'entregado' && '🎉'}
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {order.status === 'pendiente' &&
                (order.type === 'mesa'
                  ? `¡Pedido Recibido! — Mesa #${order.tableNumber || '1'}`
                  : '¡Pedido Recibido! — Para Delivery')}
              {order.status === 'en_preparacion' &&
                (order.type === 'mesa'
                  ? `Horneando para Mesa #${order.tableNumber || '1'}`
                  : 'Horneando para Envío a Domicilio')}
              {order.status === 'listo' &&
                (order.type === 'mesa'
                  ? `¡Platos Listos! El mesero va hacia la Mesa #${order.tableNumber || '1'}`
                  : '¡Tu pedido está listo y empacado!')}
              {order.status === 'en_camino' && '¡Repartidor en Ruta hacia tu Casa!'}
              {order.status === 'entregado' && '¡Pedido Entregado! Buen Provecho'}
            </h2>

            <p className="text-zinc-400 text-xs sm:text-sm max-w-md mx-auto">
              {order.status === 'pendiente' &&
                (order.type === 'mesa'
                  ? `Tu comanda ha ingresado al sistema de cocina. El chef la preparará para servirla calientita en tu Mesa #${order.tableNumber || '1'}.`
                  : 'Tu orden ha ingresado a cocina. El chef la preparará con dedicación para su despacho a domicilio.')}
              {order.status === 'en_preparacion' &&
                (order.type === 'mesa'
                  ? `Estamos estirando la masa artesanal y horneando tus platos para servirlos en tu Mesa #${order.tableNumber || '1'}.`
                  : 'Estamos estirando la masa artesanal y horneando tus platos para enviarlos calientes a tu dirección.')}
              {order.status === 'listo' &&
                (order.type === 'mesa'
                  ? `¡Platos Listos! El mesero ${order.servedByName || order.waiterName || ''} los está llevando a tu Mesa #${order.tableNumber || '1'}.`
                  : '¡Tu pedido está listo y empacado!')}
              {order.status === 'en_camino' &&
                `El motorizado ${order.assignedDriver?.name || 'Dhanna Express'} lleva tu pedido caliente hacia ${order.customer.address || 'tu domicilio'}.`}
              {order.status === 'entregado' &&
                (order.type === 'mesa'
                  ? `¡Comanda servida en Mesa #${order.tableNumber || '1'}${order.servedByName ? ` por ${order.servedByName}` : ''}! Buen provecho.`
                  : 'Muchas gracias por confiar en Pizzas y Pastas Dhanna. ¡Esperamos que lo disfrutes al máximo!')}
            </p>
          </div>

          {/* Stepper Visual de Progreso */}
          <div className="pt-4 border-t border-zinc-800">
            <div className="relative">
              {/* Barra de fondo */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-zinc-800 -translate-y-1/2 z-0" />
              {/* Barra de progreso activo */}
              <div
                className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-amber-500 to-red-500 -translate-y-1/2 z-0 transition-all duration-700"
                style={{
                  width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%`,
                }}
              />

              <div className="relative z-10 flex justify-between items-center">
                {order.type === 'mesa' ? (
                  <>
                    <StepIndicator step={1} currentStep={currentStep} label="Recibido" />
                    <StepIndicator step={2} currentStep={currentStep} label="Cocinando" />
                    <StepIndicator step={3} currentStep={currentStep} label="Listo p/ Servir" />
                    <StepIndicator step={4} currentStep={currentStep} label="Servido" />
                  </>
                ) : (
                  <>
                    <StepIndicator step={1} currentStep={currentStep} label="Recibido" />
                    <StepIndicator step={2} currentStep={currentStep} label="Cocinando" />
                    <StepIndicator step={3} currentStep={currentStep} label="Empacado" />
                    <StepIndicator step={4} currentStep={currentStep} label="En Camino" />
                    <StepIndicator step={5} currentStep={currentStep} label="Entregado" />
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tarjeta de Motorizado (si aplica y está en camino) */}
        {order.type === 'delivery' && order.assignedDriver && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center font-bold">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-zinc-400">
                  Repartidor Asignado
                </span>
                <h4 className="font-bold text-white text-base">
                  {order.assignedDriver.name}
                </h4>
                <p className="text-xs text-zinc-400">Tel: {order.assignedDriver.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${order.assignedDriver.phone}`}
                className="p-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white transition"
                title="Llamar al repartidor"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/51${order.assignedDriver.phone.replace(/\D/g, '')}?text=Hola%20${encodeURIComponent(order.assignedDriver.name)},%20te%20consulto%20por%20mi%20pedido%20%23${order.orderNumber}`}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition flex items-center gap-1.5 text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {/* Estado del Pago */}
        <div className={`p-5 rounded-3xl border flex items-center justify-between gap-3 ${
          order.isPaid
            ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
            : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${order.isPaid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
              {order.isPaid ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-white">
                  {order.isPaid ? 'Pedido Pagado en la Web' : 'Pago Pendiente en Caja'}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  order.isPaid ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {order.isPaid ? '✓ ABONADO' : '⏳ POR PAGAR'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {order.isPaid
                  ? `Comanda cancelada vía ${order.paymentMethod.toUpperCase()} en la web. ¡No tienes que pagar nada al salir!`
                  : `Se abonará al finalizar tu consumo en el local (Efectivo, Tarjeta POS o Yape en caja).`}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] text-zinc-400 uppercase block font-semibold">Total</span>
            <span className="font-mono font-black text-white text-base">S/ {order.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Resumen de Productos */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="font-black text-lg text-white">
              Resumen de Productos
            </h3>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border flex items-center gap-1.5 ${
              order.type === 'mesa'
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'bg-red-500/10 text-red-300 border-red-500/30'
            }`}>
              {order.type === 'mesa' ? (
                <>
                  <Utensils className="w-3.5 h-3.5 text-amber-400" />
                  <span>Servicio en Salón • Mesa #{order.tableNumber || '1'}</span>
                </>
              ) : (
                <>
                  <Bike className="w-3.5 h-3.5 text-red-400" />
                  <span>Envío a Domicilio</span>
                </>
              )}
            </span>
          </div>

          <div className="divide-y divide-zinc-800/80">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">
                      {item.quantity}x {item.name}
                    </span>
                  </div>
                  {item.selectedSize && (
                    <p className="text-xs text-amber-400 mt-0.5">
                      Tamaño: {item.selectedSize.name}
                    </p>
                  )}
                  {item.selectedCrust && (
                    <p className="text-[11px] text-zinc-400">
                      Masa: {item.selectedCrust}
                    </p>
                  )}
                  {item.selectedExtras && item.selectedExtras.length > 0 && (
                    <p className="text-[11px] text-zinc-400">
                      Extras: {item.selectedExtras.map((e) => e.name).join(', ')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-[11px] text-amber-300 italic mt-0.5">
                      Nota: &ldquo;{item.notes}&rdquo;
                    </p>
                  )}
                </div>
                <span className="font-mono font-bold text-white">
                  S/ {(item.unitPrice * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-800 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="font-mono">S/ {order.subtotal.toFixed(2)}</span>
            </div>
            {order.deliveryFee > 0 && (
              <div className="flex justify-between text-zinc-400">
                <span>Costo de Delivery</span>
                <span className="font-mono">S/ {order.deliveryFee.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-white pt-2 border-t border-zinc-800">
              <span>Total Comanda</span>
              <span className="font-mono text-amber-400 text-lg">
                S/ {order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Datos del Cliente y Ubicación */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-xs text-zinc-300 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h4 className="font-bold text-white text-sm">Información del Servicio</h4>
            <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-xl border ${
              order.type === 'mesa'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-red-500/20 text-red-300 border-red-500/40'
            }`}>
              {order.type === 'mesa' ? `Comer en Mesa #${order.tableNumber || '1'}` : 'Delivery a Domicilio'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800">
              <span className="text-zinc-500 block text-[11px]">Tipo de Servicio:</span>
              <span className="font-bold text-white text-sm flex items-center gap-1.5 mt-0.5">
                {order.type === 'mesa' ? (
                  <>
                    <Utensils className="w-4 h-4 text-amber-400" />
                    <span>Consumo en Salón — Mesa #{order.tableNumber || '1'}</span>
                  </>
                ) : (
                  <>
                    <Bike className="w-4 h-4 text-red-400" />
                    <span>Entrega por Delivery</span>
                  </>
                )}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800">
              <span className="text-zinc-500 block text-[11px]">Cliente / Solicitante:</span>
              <span className="font-bold text-white text-sm mt-0.5 block">{order.customer.name}</span>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800">
              <span className="text-zinc-500 block text-[11px]">Teléfono de Contacto:</span>
              <span className="font-bold text-white text-sm mt-0.5 block">{order.customer.phone}</span>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800">
              <span className="text-zinc-500 block text-[11px]">Hora del Pedido:</span>
              <span className="font-semibold text-white flex items-center gap-1 text-sm mt-0.5">
                <Clock className="w-3.5 h-3.5 text-zinc-400" />
                {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Reciente'}
              </span>
            </div>

            {order.type === 'delivery' && (
              <div className="sm:col-span-2 p-3 rounded-2xl bg-red-950/20 border border-red-500/20">
                <span className="text-red-400 block text-[11px] font-semibold">Dirección de Entrega:</span>
                <span className="font-semibold text-white flex items-center gap-1.5 mt-1 text-sm">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0" />
                  {order.customer.address}
                </span>
                {order.customer.reference && (
                  <span className="text-xs text-zinc-400 block mt-1">
                    Referencia: {order.customer.reference}
                  </span>
                )}
              </div>
            )}

            {order.type === 'mesa' && (
              <div className="sm:col-span-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-amber-400 block text-[11px] font-bold">Atención en Salón:</span>
                  <div className="flex flex-wrap items-center gap-3 mt-0.5 text-xs text-white">
                    <span>
                      Tomado por: <strong className="text-amber-300">{order.waiterName || order.createdByWaiter?.name || 'Comanda Web'}</strong>
                    </span>
                    {order.servedByName && (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        ✓ Servido por: {order.servedByName}
                      </span>
                    )}
                  </div>
                </div>
                {order.status === 'entregado' && (
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase px-2 py-0.5 rounded-lg">
                    Plato en Mesa
                  </span>
                )}
              </div>
            )}

            <div className="sm:col-span-2 p-3 rounded-2xl bg-zinc-950/60 border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-zinc-500 block text-[11px]">Método de Pago:</span>
                <span className="font-semibold uppercase text-amber-400 flex items-center gap-1.5 mt-0.5 text-sm">
                  {order.paymentMethod}
                  {order.paymentLocation === 'web' ? (
                    <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded-md lowercase font-normal">
                      (pagado en web)
                    </span>
                  ) : (
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-md lowercase font-normal">
                      (pagar en caja)
                    </span>
                  )}
                </span>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-xl ${
                order.isPaid ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {order.isPaid ? '✓ PAGADO' : '⏳ PAGO PENDIENTE'}
              </span>
            </div>
          </div>
        </div>

        {/* Comprobante Electrónico generado vía AWS Lambda */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-xs text-zinc-300 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-400" />
                <span>Comprobante Electrónico (AWS Lambda)</span>
              </h4>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Calculado de forma serverless con desglose de IGV (18%) y código de verificación.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateReceipt}
              disabled={loadingReceipt}
              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black px-4 py-2 rounded-xl text-xs transition disabled:opacity-60"
            >
              {loadingReceipt ? 'Emitiendo...' : receipt ? 'Actualizar Boleta' : 'Emitir Boleta'}
            </button>
          </div>

          {receipt && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 font-mono space-y-2">
              <div className="flex justify-between border-b border-zinc-800 pb-2">
                <span className="font-bold text-amber-400">{receipt.issuer.businessName}</span>
                <span className="text-white">{receipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between text-[11px] text-zinc-400">
                <span>RUC: {receipt.issuer.ruc}</span>
                <span>Entorno: {receipt.runtime}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span>Op. Gravada:</span>
                <span>S/ {receipt.totals.opGravada.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>IGV (18%):</span>
                <span>S/ {receipt.totals.igv.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-white border-t border-zinc-800 pt-2">
                <span>Total:</span>
                <span className="text-amber-400">S/ {receipt.totals.total.toFixed(2)}</span>
              </div>
              <div className="text-[10px] text-zinc-500 pt-1">
                Código Verificación: {receipt.verificationCode}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4">
          <div className="h-12 w-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin mb-4" />
          <p className="text-zinc-400 font-medium">Cargando seguimiento de comanda...</p>
        </div>
      }
    >
      <OrderTrackingContent />
    </Suspense>
  );
}

function StepIndicator({
  step,
  currentStep,
  label,
}: {
  step: number;
  currentStep: number;
  label: string;
}) {
  const isCompleted = step < currentStep;
  const isCurrent = step === currentStep;

  return (
    <div className="flex flex-col items-center">
      <div
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm transition-all ${
          isCompleted
            ? 'bg-emerald-500 text-zinc-950 ring-4 ring-emerald-500/20'
            : isCurrent
            ? 'bg-amber-500 text-zinc-950 ring-4 ring-amber-500/30 animate-pulse'
            : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
        }`}
      >
        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step}
      </div>
      <span
        className={`text-[10px] sm:text-xs font-semibold mt-2 text-center whitespace-nowrap ${
          isCurrent ? 'text-amber-400' : isCompleted ? 'text-zinc-300' : 'text-zinc-600'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
