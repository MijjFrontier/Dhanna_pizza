import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC25YZaPKvSMSPvzbyz1ES5m8rDNLh1mqI",
  authDomain: "dannapizza.firebaseapp.com",
  projectId: "dannapizza",
  storageBucket: "dannapizza.firebasestorage.app",
  messagingSenderId: "884348089416",
  appId: "1:884348089416:web:8b5602f91fd2c650b8147d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const MENU = [
  // PIZZAS
  {
    id: 'pizza-dhanna-especial',
    name: 'Pizza Dhanna Especial',
    category: 'pizzas',
    description: 'Nuestra pizza estrella: salsa pomodoro de la casa, mozzarella premium, jamón ahumado, pepperoni, champiñones frescos, pimientos asados y orégano silvestre.',
    basePrice: 34,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 26 },
      { name: 'Mediana (6 porciones - 30cm)', price: 42 },
      { name: 'Familiar (8 porciones - 38cm)', price: 58 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente', 'Borde relleno de Queso Mozzarella (+S/ 8.00)'],
    extras: [
      { name: 'Extra queso mozzarella', price: 6 },
      { name: 'Extra pepperoni', price: 5 },
      { name: 'Champiñones salteados', price: 4 },
      { name: 'Tocino crocante', price: 5 },
    ],
  },
  {
    id: 'pizza-cuatro-quesos',
    name: 'Pizza 4 Quesos Fontana',
    category: 'pizzas',
    description: 'Delicada combinación de mozzarella, gorgonzola cremoso, fontina fundida y láminas de parmesano gratinado con toque de miel y romero.',
    basePrice: 32,
    image: 'https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=800&q=80',
    popular: true,
    vegetarian: true,
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 25 },
      { name: 'Mediana (6 porciones - 30cm)', price: 40 },
      { name: 'Familiar (8 porciones - 38cm)', price: 56 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente', 'Borde relleno de Queso Mozzarella (+S/ 8.00)'],
    extras: [
      { name: 'Extra gorgonzola', price: 7 },
      { name: 'Nueces caramelizadas', price: 4 },
      { name: 'Aceite de trufa', price: 6 },
    ],
  },
  {
    id: 'pizza-pepperoni-suprema',
    name: 'Pizza Pepperoni Suprema',
    category: 'pizzas',
    description: 'Doble porción de pepperoni premium americano, abundante queso mozzarella fundido y salsa marinara especial.',
    basePrice: 28,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 23 },
      { name: 'Mediana (6 porciones - 30cm)', price: 38 },
      { name: 'Familiar (8 porciones - 38cm)', price: 52 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente', 'Borde relleno de Queso Mozzarella (+S/ 8.00)'],
    extras: [
      { name: 'Extra pepperoni crocante', price: 5 },
      { name: 'Jalapeños picantes', price: 3 },
      { name: 'Cebolla caramelizada', price: 3 },
    ],
  },
  {
    id: 'pizza-carnivora-bbq',
    name: 'Pizza Carnívora BBQ',
    category: 'pizzas',
    description: 'Para los amantes de la carne: carne mechada artesanal, tocino ahumado, salchicha italiana, jamón y un hilo de salsa BBQ ahumada.',
    basePrice: 35,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
    popular: false,
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 26 },
      { name: 'Mediana (6 porciones - 30cm)', price: 42 },
      { name: 'Familiar (8 porciones - 38cm)', price: 58 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente', 'Borde relleno de Queso Mozzarella (+S/ 8.00)'],
    extras: [
      { name: 'Extra tocino', price: 5 },
      { name: 'Cebolla frita crocante', price: 4 },
    ],
  },
  {
    id: 'pizza-hawaiana-gourmet',
    name: 'Pizza Hawaiana Gourmet',
    category: 'pizzas',
    description: 'El clásico reinventado: trozos de piña caramelizada al horno de leña, jamón inglés premium y queso mozzarella de fundo.',
    basePrice: 28,
    image: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=800&q=80',
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 22 },
      { name: 'Mediana (6 porciones - 30cm)', price: 36 },
      { name: 'Familiar (8 porciones - 38cm)', price: 50 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente', 'Borde relleno de Queso Mozzarella (+S/ 8.00)'],
    extras: [
      { name: 'Extra piña asada', price: 3 },
      { name: 'Cerezas al marrasquino', price: 4 },
    ],
  },
  {
    id: 'pizza-vegetariana-huerto',
    name: 'Pizza Del Huerto Silvestre',
    category: 'pizzas',
    description: 'Champiñones salteados, pimientos tricolor, aceitunas negras, tomates cherry asados, cebolla morada y espinaca fresca.',
    basePrice: 29,
    image: 'https://images.unsplash.com/photo-1511688878353-3a2f5be94cd7?auto=format&fit=crop&w=800&q=80',
    vegetarian: true,
    available: true,
    sizes: [
      { name: 'Personal (4 porciones - 22cm)', price: 22 },
      { name: 'Mediana (6 porciones - 30cm)', price: 36 },
      { name: 'Familiar (8 porciones - 38cm)', price: 50 },
    ],
    crustOptions: ['Artesanal a la piedra', 'Masa tradicional crujiente'],
    extras: [
      { name: 'Alcachofas tiernas', price: 5 },
      { name: 'Queso feta desmenuzado', price: 5 },
    ],
  },

  // PASTAS
  {
    id: 'lasana-bolognesa-tradicional',
    name: 'Lasaña Tradicional Bolognesa',
    category: 'pastas',
    description: 'Capas de pasta fresca artesanal rellenas de ragú de res cocinado a fuego lento por 6 horas, salsa bechamel sedosa y gratinado con parmesano y mozzarella.',
    basePrice: 32,
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
    extras: [
      { name: 'Porción extra de Pan al Ajo (2 uds)', price: 4 },
      { name: 'Queso Parmesano extra 50g', price: 4 },
    ],
  },
  {
    id: 'fettuccine-alfredo-pollo',
    name: 'Fettuccine Alfredo con Pechuga a la Parrilla',
    category: 'pastas',
    description: 'Fettuccine hecho a mano en salsa crema de mantequilla artesanal y parmesano Reggiano, acompañado de jugosa pechuga de pollo marinada a las finas hierbas.',
    basePrice: 34,
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
    extras: [
      { name: 'Cambiar por lomo saltado (+S/ 8.00)', price: 8 },
      { name: 'Champiñones salteados a la crema', price: 4 },
    ],
  },
  {
    id: 'ravioles-ricotta-espinaca',
    name: 'Ravioles Ricotta & Espinaca en Salsa 4 Quesos',
    category: 'pastas',
    description: 'Pasta rellena artesanal con queso ricotta fresco y espinaca andina, bañada en una cremosa salsa de cuatro quesos con nueces tostadas.',
    basePrice: 36,
    image: 'https://images.unsplash.com/photo-1587740908075-9e245070dfaa?auto=format&fit=crop&w=800&q=80',
    vegetarian: true,
    available: true,
    extras: [
      { name: 'Prosciutto crujiente', price: 6 },
      { name: 'Aceite aromatizado con trufa blanca', price: 5 },
    ],
  },
  {
    id: 'spaghetti-carbonara-autentica',
    name: 'Spaghetti a la Carbonara Romana',
    category: 'pastas',
    description: 'La receta clásica italiana sin crema: yemas de huevo pasteurizadas, panceta ahumada crujiente, queso Pecorino Romano y abundante pimienta negra recién molida.',
    basePrice: 33,
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80',
    popular: false,
    available: true,
    extras: [
      { name: 'Doble porción de panceta', price: 6 },
    ],
  },

  // ENTRADAS Y POSTRES
  {
    id: 'pan-al-ajo-supremo',
    name: 'Pan al Ajo Supremo con Mozzarella',
    category: 'entradas_postres',
    description: '4 rebanadas de baguette rústico horneado con mantequilla de ajo asado, finas hierbas y una capa generosa de queso mozzarella gratinado.',
    basePrice: 16,
    image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=800&q=80',
    popular: true,
    vegetarian: true,
    available: true,
  },
  {
    id: 'tiramisu-artesanal',
    name: 'Tiramisú Artesanal de la Casa',
    category: 'entradas_postres',
    description: 'Bizcotelas italianas embebidas en café espresso seleccionado y licor Amaretto, intercaladas con crema suave de mascarpone y cacao amargo.',
    basePrice: 18,
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
  },
  {
    id: 'brownie-helado',
    name: 'Brownie Tibio de Chocolate con Helado',
    category: 'entradas_postres',
    description: 'Brownie húmedo con 70% cacao cusqueño servido caliente con una bola de helado de vainilla francesa y fudge casero.',
    basePrice: 17,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    available: true,
  },

  // BEBIDAS
  {
    id: 'limonada-dhanna-hierbabuena',
    name: 'Limonada Dhanna con Hierbabuena (Jarra 1L)',
    category: 'bebidas',
    description: 'Refrescante limonada frappé elaborada al momento con limones frescos y hojas de hierbabuena de nuestro huerto.',
    basePrice: 16,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    popular: true,
    available: true,
  },
  {
    id: 'chicha-morada-artesanal',
    name: 'Chicha Morada de Maíz Morado (Jarra 1L)',
    category: 'bebidas',
    description: 'Hervida con piña dorada, manzana, membrillo, clavo y canela aromática. Receta tradicional limeña.',
    basePrice: 15,
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
    available: true,
  },
  {
    id: 'gaseosa-inca-kola-500',
    name: 'Inca Kola / Coca Cola 500ml',
    category: 'bebidas',
    description: 'Botella personal de 500ml helada (Sabor original o Zero azúcar).',
    basePrice: 6,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    available: true,
  },
];

async function uploadMenu() {
  console.log(`Subiendo ${MENU.length} platos a Cloud Firestore en el proyecto dannapizza...`);
  let count = 0;
  for (const item of MENU) {
    try {
      const cleanItem = JSON.parse(JSON.stringify(item));
      const docRef = doc(db, 'menu', item.id);
      await setDoc(docRef, cleanItem);
      count++;
      console.log(`[${count}/${MENU.length}] ✓ Guardado en /menu/${item.id} (${item.name})`);
    } catch (e) {
      console.error(`Error guardando ${item.id}:`, e);
    }
  }
  console.log(`\n¡Éxito! Se han subido ${count} platos de la carta a Firestore.`);
  process.exit(0);
}

uploadMenu();
