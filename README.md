# 🍕 PIZZAS Y PASTAS DHANNA - Sistema Web de Pedidos & Panel de Control

Aplicación web completa y moderna para la pizzería y restaurante **PIZZAS Y PASTAS DHANNA**, desarrollada con **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS**, y sincronización en tiempo real con **Firebase Cloud Firestore**.

---

## 🚀 Características Principales

### 1. Experiencia del Cliente (Portal Web Público)
- **Modalidades de Pedido**:
  - 🍽️ **Comer en Mesa**: El cliente indica su número de mesa y notas especiales.
  - 🛵 **Delivery a Domicilio**: El cliente registra su dirección, referencia, teléfono de contacto y método de pago (Yape, Plin, Efectivo, Tarjeta POS).
- **Catálogo Interactivo**:
  - Pizzas artesanales a la leña con personalización de tamaño (Personal, Mediana, Familiar), tipo de masa/borde (Masa a la piedra, tradicional, borde relleno de queso mozzarella) e ingredientes extras.
  - Pastas frescas (Lasaña Bolognesa, Fettuccine Alfredo, Ravioles 4 Quesos, Spaghetti Carbonara).
  - Entradas rústicas (Pan al ajo supremo gratinado) y Postres (Tiramisú casero, Brownie con helado).
  - Bebidas artesanales (Limonada con hierbabuena, Chicha morada natural) y refrescos.
- **Carrito y Comanda Dinámica**:
  - Drawer lateral deslizable con cálculo automático de subtotales y costos de envío.
- **Seguimiento en Vivo (Live Order Tracking)**:
  - Pantalla `/pedido/[id]` con progreso en tiempo real:
    1. *Recibido* ➔ 2. *En Cocina / Horno* ➔ 3. *Listo / Empacado* ➔ 4. *En Camino con Motorizado* ➔ 5. *Entregado / Servido*.

---

### 2. Panel de Control para Empleados (`/admin`)

El panel cuenta con un **Selector de Roles** en la barra superior para alternar instantáneamente entre los diferentes puestos de trabajo:

#### 👨‍🍳 Personal de Cocina (KDS - Kitchen Display System)
- Visualización en tiempo real de todos los pedidos entrantes (tanto de salón como de delivery).
- Cronómetro de minutos transcurridos por comanda con código de colores según urgencia.
- Desglose detallado de platos, tamaños, tipos de masa, extras y notas de clientes.
- Botones de acción:
  - **"Comenzar a Preparar"**: Cambia el estado a `en_preparacion`.
  - **"¡Listo para Servir / Despachar!"**: Cambia el estado a `listo` y emite una alerta sonora.

#### 🍽️ Meseros (Atención de Salón)
- Visualización exclusiva de pedidos para **Comer en Mesa**.
- Alerta visual y sonora de comandas marcadas como **"¡LISTAS PARA SERVIR EN MESA!"**.
- Botón **"Marcar como Servido en Mesa"** para cerrar el ciclo de atención.
- Botón **"+ Tomar Pedido en Mesa"**: Permite al mesero ingresar comandas directamente desde su celular o tablet en la mesa del cliente.

#### 🛵 Motorizados (Delivery a Domicilio)
- Visualización exclusiva de pedidos con entrega a domicilio.
- Botón **"Tomar Pedido y Salir en Ruta"**: Asigna el pedido al motorizado en turno y lo pasa a `en_camino`.
- Accesos directos con un solo clic:
  - 📍 **GPS Maps**: Abre la dirección en Google Maps.
  - 📞 **Llamar**: Marcación rápida al cliente.
  - 💬 **WhatsApp**: Abre chat con mensaje predefinido con los datos del pedido.
- Botón **"Confirmar Entrega y Cobrado"**: Registra la entrega final.

#### 🛡️ Administrador General
- Métricas y KPIs en vivo: Total de ventas del día, pedidos activos, desglose de ingresos (Mesa vs Delivery).
- Tabla maestra de comandas con filtros por estado y buscador por cliente o mesa.
- **Gestor de Carta & Menú**: Habilitar/deshabilitar productos (Disponible / Agotado), editar precios y agregar nuevos platos.
- Directorio del equipo de trabajo.

---

## 🛠️ Configuración de Firebase Cloud Firestore

La aplicación incluye un adaptador híbrido (`src/lib/ordersService.ts` y `src/lib/firebase.ts`):
- **Modo Demostración / Desarrollo**: Funciona de forma automática con datos de prueba realistas y sincronización reactiva local con `BroadcastChannel` (no requiere ninguna configuración para empezar).
- **Modo Producción con Firebase**:
  Para conectar tu base de datos de Firebase Firestore, crea un archivo `.env.local` con tus credenciales:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key_aqui
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id
```

### Reglas de Seguridad recomendadas para Firestore:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /orders/{orderId} {
      allow read, write: if true; // O restringir con autenticación de usuarios
    }
    match /menu/{menuId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 💻 Comandos del Proyecto

- **Iniciar servidor de desarrollo**:
  ```bash
  npm run dev
  ```
  Accede a:
  - Web de Clientes: `http://localhost:3000`
  - Panel de Empleados / Admin: `http://localhost:3000/admin`
  - Rastreador de Pedidos: `http://localhost:3000/rastreo`

- **Compilar para producción**:
  ```bash
  npm run build
  npm run start
  ```

---

© 2026 PIZZAS Y PASTAS DHANNA. Todos los derechos reservados.
