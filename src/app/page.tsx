'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { HeroBanner } from '@/components/HeroBanner';
import { MenuCard } from '@/components/MenuCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';
import { CartDrawer } from '@/components/CartDrawer';
import { ActiveOrderBanner } from '@/components/ActiveOrderBanner';
import { MenuItem } from '@/types';
import { getLocalMenu, subscribeToMenu } from '@/lib/ordersService';
import { 
  Flame, 
  Sparkles, 
  Utensils, 
  Bike, 
  Clock, 
  MapPin, 
  Phone, 
  Heart,
  Award,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => getLocalMenu());

  React.useEffect(() => {
    const unsub = subscribeToMenu((freshMenu) => {
      setMenuItems(freshMenu);
    });
    return () => unsub();
  }, []);

  const categories = [
    { id: 'all', label: 'Todo el Menú', icon: '🍽️' },
    { id: 'pizzas', label: 'Pizzas a la Leña', icon: '🍕' },
    { id: 'pastas', label: 'Pastas Frescas', icon: '🍝' },
    { id: 'entradas_postres', label: 'Entradas & Postres', icon: '🥖' },
    { id: 'bebidas', label: 'Bebidas', icon: '🥤' },
  ];

  const filteredItems = menuItems
    .filter((item) => {
      if (selectedCategory === 'all') return true;
      return item.category === selectedCategory;
    })
    .sort((a, b) => {
      if (a.available === b.available) return 0;
      return a.available ? -1 : 1;
    });

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col selection:bg-amber-500 selection:text-zinc-950">
      {/* Barra de Navegación Principal */}
      <Navbar />

      {/* Hero Banner con selector de Mesa / Delivery */}
      <HeroBanner />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-12">
        {/* Barra de Filtro de Categorías */}
        <section className="sticky top-20 z-30 bg-zinc-950/90 backdrop-blur-md py-4 border-b border-zinc-800/80 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20 scale-102'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 border border-zinc-800'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Sección de Pizzas */}
        {(selectedCategory === 'all' || selectedCategory === 'pizzas') && (
          <section id="pizzas" className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>🍕</span> Pizzas Artesanales a la Leña
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  Masa madurada por 48 horas, salsa pomodoro casera y horneadas a la piedra.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems
                .filter((item) => item.category === 'pizzas')
                .map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onSelect={(it) => setActiveModalItem(it)}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Sección de Pastas */}
        {(selectedCategory === 'all' || selectedCategory === 'pastas') && (
          <section id="pastas" className="space-y-5 pt-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>🍝</span> Pastas Frescas & Salsas Caseras
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  Elaboradas con harina de sémola italiana y recetas tradicionales de la nonna.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems
                .filter((item) => item.category === 'pastas')
                .map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onSelect={(it) => setActiveModalItem(it)}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Sección de Entradas y Postres */}
        {(selectedCategory === 'all' || selectedCategory === 'entradas_postres') && (
          <section id="entradas_postres" className="space-y-5 pt-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>🥖</span> Entradas Rústicas & Postres
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  Panes al ajo gratinados, tiramisú artesanal y delicias dulces.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems
                .filter((item) => item.category === 'entradas_postres')
                .map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onSelect={(it) => setActiveModalItem(it)}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Sección de Bebidas */}
        {(selectedCategory === 'all' || selectedCategory === 'bebidas') && (
          <section id="bebidas" className="space-y-5 pt-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div>
                <h2 className="text-2xl font-black text-white flex items-center gap-2">
                  <span>🥤</span> Bebidas & Refrescos
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                  Limonadas artesanales, chicha morada natural y bebidas heladas.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems
                .filter((item) => item.category === 'bebidas')
                .map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    onSelect={(it) => setActiveModalItem(it)}
                  />
                ))}
            </div>
          </section>
        )}

        {/* Garantías de Sabor Dhanna */}
        <section className="bg-gradient-to-r from-zinc-900 via-zinc-850 to-zinc-900 border border-zinc-800 rounded-3xl p-8 sm:p-10 my-12">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <h3 className="text-2xl font-black text-white">
              ¿Por qué elegir Pizzas & Pastas Dhanna?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400">
              Nos apasiona la gastronomía italo-artesanal con ingredientes de la más alta calidad.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
            <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Flame className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white text-base">Horno de Leña a 400°C</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                El fuego vivo le otorga a nuestras masas esa corteza aireada, crujiente y con el inconfundible aroma ahumado tradicional.
              </p>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white text-base">Pastas 100% Frescas</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                No usamos pastas secas industriales; cada fettuccine, lasaña y ravioli se estira a mano diariamente por nuestros cocineros.
              </p>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-2xl space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white text-base">Pedidos en Tiempo Real</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Tanto si estás sentado en nuestro salón como si pides a casa, puedes seguir el progreso segundo a segundo desde tu móvil.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-800 text-zinc-400 py-12 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-black text-lg mb-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <span>PIZZAS Y PASTAS DHANNA</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Pasión por la pizza a la leña, pastas frescas hechas en casa y la mejor atención en mesa y delivery.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-xs">
              Horario & Ubicación
            </h4>
            <div className="space-y-1.5 text-zinc-400">
              <p className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Lunes a Domingo: 12:00 PM - 11:30 PM</span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-red-400" />
                <span>Av. Principal 450, Centro Gastronómico</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>Central de Pedidos: (01) 456-7890 / 987-654-321</span>
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-xs">
              Accesos Rápidos
            </h4>
            <ul className="space-y-2">
              <li>
                <Link href="/rastreo" className="hover:text-amber-400 transition">
                  🔍 Seguir mi Comanda / Pedido
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-amber-400 transition">
                  🛡️ Acceso Empleados (Cocina, Meseros, Repartidores)
                </Link>
              </li>
              <li className="text-[11px] text-zinc-500 pt-2">
                Conectado mediante API Gateway y Microservicios en la Nube (AWS / Docker).
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-zinc-900 text-center text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 PIZZAS Y PASTAS DHANNA. Todos los derechos reservados.</p>
          <p className="text-[11px]">Sistema de Gestión Gastronómica & KDS</p>
        </div>
      </footer>

      {/* Modal de Detalle de Producto */}
      {activeModalItem && (
        <ProductDetailModal
          item={activeModalItem}
          onClose={() => setActiveModalItem(null)}
        />
      )}

      {/* Drawer del Carrito */}
      <CartDrawer />

      {/* Banner flotante de pedido en curso para el cliente */}
      <ActiveOrderBanner />
    </div>
  );
}
