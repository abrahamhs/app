// Mock data for MicrolinkVPN modernized clone
import { Banknote, Globe2, Shield, Smartphone, Wifi, Lock, Zap, HeadphonesIcon, MapPin, CreditCard, Receipt, Send } from 'lucide-react';

export const navLinks = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'OpenVPN', href: '#openvpn' },
  { label: 'Beneficios', href: '#beneficios' },
  { label: 'Testimonios', href: '#testimonios' },
  { label: 'Soporte', href: '#soporte' },
];

export const useCases = [
  {
    icon: Banknote,
    title: 'Acceso a Banca Venezolana',
    text: 'Estás fuera de Venezuela y quieres seguir usando la plataforma bancaria sin ser bloqueado.',
  },
  {
    icon: Globe2,
    title: 'Contenido Geo-restringido',
    text: 'Necesitas acceder desde el extranjero a contenido online disponible solo en Venezuela.',
  },
  {
    icon: MapPin,
    title: 'Geolocalización en Venezuela',
    text: 'Quieres geolocalizar la IP de tu ordenador o móvil dentro del territorio venezolano.',
  },
  {
    icon: CreditCard,
    title: 'Puntos de Venta',
    text: 'Usas internet satelital extranjero y necesitas operar puntos de venta con la banca local.',
  },
  {
    icon: Shield,
    title: 'Privacidad Total',
    text: 'Protege tus datos y activos personales sin depender de intermediarios de confianza.',
  },
  {
    icon: Send,
    title: 'Envío de Remesas',
    text: 'Realiza y vigila el envío de remesas con total seguridad y control sobre tus operaciones.',
  },
];

export const features = [
  {
    icon: Zap,
    title: 'Fácil de Usar',
    text: 'Interfaz intuitiva de fácil acceso para OpenVPN, conexión a nuestros servidores en Venezuela sin tediosas configuraciones.',
  },
  {
    icon: Lock,
    title: 'Encriptación Rápida y Segura',
    text: 'Ciframos tus datos de manera segura, encapsulando tu conexión hasta nuestros servidores, evitando violaciones a tu privacidad.',
  },
  {
    icon: Wifi,
    title: 'Obtén Más por Menos',
    text: 'Elige el paquete que mejor se adapte a tus necesidades, con servicios que comienzan desde $1.75 y siguen mejorando.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Soporte 365 Días',
    text: 'Ofrecemos soporte técnico los 365 días del año, listos para resolver cualquier incidencia técnica en cualquier momento.',
  },
];

export const prepaidPlans = [
  {
    name: 'Prepago 2 Días',
    price: '1.75',
    period: '/ 48h',
    description: 'Conexión VPN Segura a Venezuela',
    features: [
      'Acceso para 1 usuario',
      'Sin registro ni compromiso',
      'Conexión Ilimitada',
      'Panel de control para auditar',
      'Velocidad hasta 4 Mb/s',
      'Serial con usuario y contraseña',
    ],
    badge: null,
  },
  {
    name: 'Prepago 5 Días',
    price: '2.75',
    period: '/ 5 días',
    description: 'Conexión VPN Segura a Venezuela',
    features: [
      'Acceso para 2 usuarios',
      'Sin registro ni compromiso',
      'Conexión Ilimitada',
      'Panel de control para auditar',
      'Velocidad hasta 4 Mb/s',
      'Serial con usuario y contraseña',
    ],
    badge: 'Popular',
  },
  {
    name: 'Prepago 30 Días',
    price: '8.95',
    period: '/ mes',
    description: 'Conexión VPN Segura a Venezuela',
    features: [
      'Acceso para 1 usuario',
      'Sin registro ni compromiso',
      'Conexión Ilimitada',
      'Panel de control para auditar',
      'Velocidad hasta 4 Mb/s',
      'Serial con usuario y contraseña',
    ],
    badge: null,
  },
];

export const rechargePlans = [
  {
    name: 'Crédito Mensual',
    price: '8.95',
    period: '/ mes',
    saving: '0% de ahorro',
    features: [
      'Solo para clientes registrados',
      'Usuario y contraseña personalizado',
      'Elección de planes flexible',
      'Panel de control para auditar',
      'Configurable en router',
      'Conexión Ilimitada',
    ],
    badge: null,
  },
  {
    name: 'Crédito Semestral',
    price: '7.16',
    period: '/ 6 meses',
    saving: '20% de ahorro · $42.95 total',
    features: [
      'Solo para clientes registrados',
      'Usuario y contraseña personalizado',
      'Elección de planes flexible',
      'Panel de control para auditar',
      'Configurable en router',
      'Conexión Ilimitada',
    ],
    badge: 'Recomendado',
  },
  {
    name: 'Crédito Anual',
    price: '5.82',
    period: '/ año',
    saving: '35% de ahorro · $69.95 total',
    features: [
      'Solo para clientes registrados',
      'Usuario y contraseña personalizado',
      'Elección de planes flexible',
      'Panel de control para auditar',
      'Configurable en router',
      'Conexión Ilimitada',
    ],
    badge: 'Mejor Valor',
  },
];

export const membership = {
  name: 'Membresía 30 GB',
  price: '12',
  period: '/ 3 meses',
  description: 'Ideal para el router WiFi de tu Datáfono',
  features: [
    '30 GB de datos o 3 Meses',
    'Panel de control para auditar',
    'Velocidad de 1 Mb/s',
    'Usuario y contraseña aleatorio cada 3 meses',
  ],
};

export const testimonials = [
  {
    name: '@publicidadgraficadigital',
    platform: 'Instagram',
    rating: 5,
    text: 'Es lo mejor que he probado… Gracias.',
    date: '04/03/2020',
  },
  {
    name: 'Agustin Prado',
    platform: 'YouTube',
    rating: 5,
    text: 'Funciona perfecto 100% bueno el aporte.',
    date: '25/09/2019',
  },
  {
    name: 'Freddy Palacios',
    platform: 'YouTube',
    rating: 5,
    text: 'Gracias me funcionó correctamente, realice mi transferencia bancaria sin problemas como si tuviera en Venezuela. Mil bendiciones.',
    date: 'Hace 5 meses',
  },
  {
    name: 'Walter Villavicencio',
    platform: 'YouTube',
    rating: 5,
    text: 'Excelente aporte estimado… Muchas muchas gracias, funcionó al 100%. Saludos y éxitos.',
    date: '09/09/2019',
  },
  {
    name: 'Diana Breto',
    platform: 'Facebook',
    rating: 5,
    text: 'Sí lo recomiendo y con los ojos cerrados como diríamos en mi país. Su calidad de servicio (no solo en la parte técnica) sino atención al cliente es MAGNÍFICA, respuestas inmediatas. Estoy feliz por su emprendimiento.',
    date: '2020',
  },
  {
    name: 'Scarlett Barroyeta',
    platform: 'Facebook',
    rating: 5,
    text: 'Excelente! Necesitaba urgente hacer un trámite bancario desde Argentina para mis abuelos y funcionó perfecto y super rápido. La función de 48hs funciona perfecto. Muchas gracias por su servicio.',
    date: '2021',
  },
];

export const benefits = [
  {
    title: 'Garantía Incondicional de 15 Días',
    text: 'Te garantizamos servidores VPN dentro del país, para que puedas obtener una conexión con dirección IP real en Venezuela. Para la banca serás simplemente un venezolano más dentro del país accediendo a sus servicios.',
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHw0fHxvbmxpbmUlMjBiYW5raW5nJTIwbGFwdG9wfGVufDB8fHx8MTc4MTYxOTQ2MXww&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Configuración en Windows y Android',
    text: 'En menos de 2 minutos te mostramos gráficamente cómo configurar tu computadora, smartphone, tablet o router. Nuestra aplicación VPN Conector en Windows está lista para usar sin complicaciones: la descargas, instalas y en dos clics te conectas.',
    image: 'https://images.unsplash.com/photo-1695668548342-c0c1ad479aee?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1Mjh8MHwxfHNlYXJjaHwxfHxzZXJ2ZXIlMjBzZWN1cml0eXxlbnwwfHx8fDE3ODE2MTk0NjF8MA&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Acceso a Contenido Geo-Restringido',
    text: 'Usa Microlink VPN para asegurarte que sin importar dónde estés, puedas acceder a páginas y contenidos online disponibles solo para residentes en Venezuela. Tendrás control absoluto de tus trámites y gestiones por internet sin intermediarios que pongan en riesgo tus datos.',
    image: 'https://images.unsplash.com/photo-1780087899603-0e4e248415da?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwxfHxDYXJhY2FzJTIwc2t5bGluZXxlbnwwfHx8fDE3ODE2MTk0NjF8MA&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Cuidamos de Nuestros Clientes',
    text: 'Ofrecemos soporte técnico los 365 días del año. Respondemos a tus dudas y estamos listos para resolver cualquier incidencia técnica, brindándote la más oportuna solución en cualquier momento.',
    image: 'https://images.pexels.com/photos/8867631/pexels-photo-8867631.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
  },
];

export const stats = [
  { value: '14+', label: 'Años de experiencia' },
  { value: '5★', label: 'Calificación promedio' },
  { value: '365', label: 'Días de soporte' },
  { value: '15', label: 'Días de garantía' },
];

export const vpnUses = [
  'Hacer y vigilar envío de remesas',
  'Pagar facturas de servicios',
  'Acceder a páginas webs disponibles solo en Venezuela',
  'Usar puntos de venta de tarjetas inalámbricos',
  'Hacer transferencias bancarias',
  'Y muchas más utilidades de una conexión VPN',
];
