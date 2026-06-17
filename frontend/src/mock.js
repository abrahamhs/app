// Mock data for MicrolinkVPN modernized clone
import { Banknote, Globe2, Shield, Smartphone, Wifi, Lock, Zap, HeadphonesIcon, MapPin, CreditCard, Receipt, Send } from 'lucide-react';

export const navLinks = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Servidores', href: '#servidores' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'OpenVPN', href: '#openvpn' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contacto', href: '/contacto' },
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
    text: 'Interfaz intuitiva con OpenVPN Connect, conexión a nuestros servidores en Venezuela sin tediosas configuraciones.',
  },
  {
    icon: Lock,
    title: 'Encriptación Rápida y Segura',
    text: 'Ciframos tus datos con AES-256, encapsulando tu conexión hasta nuestros servidores, evitando violaciones a tu privacidad.',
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
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHw0fHxvbmxpbmUlMjBiYW5raW5nJTIwbGFwdG9wfGVufDB8fHx8MTc4MTYzNjYyNHww&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Configuración en Windows y Android',
    text: 'En menos de 2 minutos te mostramos gráficamente cómo configurar tu computadora, smartphone, tablet o router. Nuestra aplicación VPN Conector en Windows está lista para usar sin complicaciones: la descargas, instalas y en dos clics te conectas.',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzV8MHwxfHNlYXJjaHwyfHxtb2JpbGUlMjBhcHAlMjBwaG9uZXxlbnwwfHx8fDE3ODE2MzY2MjR8MA&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Acceso a Contenido Geo-Restringido',
    text: 'Usa Microlink VPN para asegurarte que sin importar dónde estés, puedas acceder a páginas y contenidos online disponibles solo para residentes en Venezuela. Tendrás control absoluto de tus trámites y gestiones por internet sin intermediarios que pongan en riesgo tus datos.',
    image: 'https://images.unsplash.com/photo-1575540782119-0bf88a2ace17?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzJ8MHwxfHNlYXJjaHw0fHxDYXJhY2FzJTIwVmVuZXp1ZWxhfGVufDB8fHx8MTc4MTYzNjYyM3ww&ixlib=rb-4.1.0&q=85',
  },
  {
    title: 'Cuidamos de Nuestros Clientes',
    text: 'Ofrecemos soporte técnico los 365 días del año. Respondemos a tus dudas y estamos listos para resolver cualquier incidencia técnica, brindándote la más oportuna solución en cualquier momento.',
    image: 'https://images.unsplash.com/photo-1603714228681-b399854b8f80?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTJ8MHwxfHNlYXJjaHw0fHxjdXN0b21lciUyMHN1cHBvcnQlMjBoZWFkc2V0fGVufDB8fHx8MTc4MTYzNjYyM3ww&ixlib=rb-4.1.0&q=85',
  },
];

export const venezuelaServers = [
  { id: 'ccs', name: 'Caracas', country: 'Venezuela', flag: '🇻🇪', code: 'MLV-01-CCS', x: 28, y: 56, load: 64, latency: 28, users: 412, primary: true, region: 'Latam' },
  { id: 'mia', name: 'Miami', country: 'Estados Unidos', flag: '🇺🇸', code: 'MLV-02-MIA', x: 24, y: 42, load: 38, latency: 78, users: 287, region: 'Norteamérica' },
  { id: 'mad', name: 'Madrid', country: 'España', flag: '🇪🇸', code: 'MLV-03-MAD', x: 47, y: 35, load: 51, latency: 142, users: 198, region: 'Europa' },
  { id: 'fra', name: 'Frankfurt', country: 'Alemania', flag: '🇩🇪', code: 'MLV-04-FRA', x: 51, y: 31, load: 29, latency: 156, users: 142, region: 'Europa' },
];

export const upcomingFeatures = [
  {
    title: 'App nativa Android',
    text: 'Nuestra propia aplicación Android con conexión en un toque, gestión de PIN, QR scanner y notificaciones de uso. En desarrollo activo.',
    badge: 'Q1 2026',
    icon: 'Smartphone',
    progress: 70,
  },
  {
    title: 'Protocolo WireGuard',
    text: 'Velocidad ultrarrápida y latencia mínima con el protocolo más moderno. Se sumará a OpenVPN en los próximos meses.',
    badge: 'Próximos meses',
    icon: 'Zap',
    progress: 45,
  },
];

export const faqs = [
  {
    q: '¿Qué es MicrolinkVPN y cómo funciona?',
    a: 'MicrolinkVPN es un servicio de red privada virtual (VPN) con IP real de Venezuela que enmascara tu ubicación real y enruta tu tráfico a través de servidores en Caracas (Venezuela), Miami (EE.UU.), Madrid (España) y Frankfurt (Alemania). Esto te permite acceder a la banca venezolana, servicios geo-restringidos y proteger tu privacidad con encriptación AES-256.',
  },
  {
    q: '¿Qué protocolos VPN soporta MicrolinkVPN?',
    a: 'Actualmente soportamos OpenVPN Connect (compatible con Windows, macOS, iOS y Android). En los próximos meses añadiremos WireGuard, el protocolo VPN más moderno y rápido. Además, lanzaremos nuestra propia aplicación Android nativa en el primer trimestre de 2026.',
  },
  {
    q: '¿Desde qué países puedo conectarme?',
    a: 'Puedes conectarte desde cualquier país del mundo. Nuestros servidores están ubicados estratégicamente en 4 países: Venezuela (Caracas), Estados Unidos (Miami), España (Madrid) y Alemania (Frankfurt) para ofrecer la menor latencia posible a usuarios en Latinoamérica, Norteamérica y Europa.',
  },
  {
    q: '¿Cuánto cuesta MicrolinkVPN?',
    a: 'Nuestros planes comienzan desde $1.75 USD por 48 horas (sin registro). El plan más popular es Prepago 5 Días por $2.75. Para uso recurrente ofrecemos planes mensuales ($8.95), semestrales ($7.16/mes con 20% de ahorro) y anuales ($5.82/mes con 35% de ahorro).',
  },
  {
    q: '¿Funciona MicrolinkVPN con la banca venezolana?',
    a: 'Sí. MicrolinkVPN está diseñado específicamente para venezolanos en el extranjero que necesitan acceder a banca local (BDV, Banesco, Mercantil, Provincial, Banco Plaza, etc.), realizar transferencias, usar puntos de venta de tarjetas y pagar servicios. Ofrecemos garantía incondicional de 15 días.',
  },
  {
    q: '¿Necesito registrarme para usar MicrolinkVPN?',
    a: 'No. Los planes prepago (2, 5 y 30 días) se entregan como un PIN MCR-XXXXXX con usuario y contraseña aleatorios, sin necesidad de cuenta ni datos personales. Para clientes recurrentes ofrecemos cuentas registradas con usuario y contraseña personalizado.',
  },
  {
    q: '¿Cuántos dispositivos puedo conectar a la vez?',
    a: 'Depende del plan: Prepago 2 Días permite 1 usuario, Prepago 5 Días permite 2 usuarios simultáneos, y los planes Crédito (Mensual, Semestral, Anual) son flexibles según tu necesidad.',
  },
  {
    q: '¿Cómo se compara MicrolinkVPN con NordVPN o ExpressVPN?',
    a: 'MicrolinkVPN se especializa en ofrecer IP real venezolana, algo que VPN globales como NordVPN o ExpressVPN no ofrecen (no tienen servidores en Venezuela). Si tu objetivo es acceder a banca y servicios venezolanos, MicrolinkVPN es la opción correcta. Para uso global general, las VPN internacionales son una alternativa.',
  },
  {
    q: '¿Cómo contacto al soporte de MicrolinkVPN?',
    a: 'Puedes contactarnos a través del formulario de contacto en /contacto. No publicamos correos directos para evitar spam, pero respondemos en menos de 24 horas, los 365 días del año. Si ya tienes un PIN activo, también puedes revisar el estado de tu servicio en el panel cliente.',
  },
];

export const calculatorQuestions = [
  {
    id: 'duration',
    title: '¿Por cuánto tiempo lo necesitas?',
    subtitle: 'Elige la duración que mejor se adapta a tu uso.',
    options: [
      { value: '2', label: '1-2 días', detail: 'Trámite puntual', icon: 'Clock' },
      { value: '5', label: 'Hasta 5 días', detail: 'Pocos días seguidos', icon: 'Calendar' },
      { value: '30', label: 'Un mes completo', detail: 'Uso recurrente', icon: 'CalendarDays' },
      { value: '180', label: '6 meses o más', detail: 'Plan ahorro', icon: 'Repeat' },
    ],
  },
  {
    id: 'use',
    title: '¿Para qué lo vas a usar?',
    subtitle: 'Esto nos ayuda a recomendar la velocidad ideal.',
    options: [
      { value: 'banking', label: 'Solo banca y trámites', detail: 'Bajo consumo de datos', icon: 'Banknote' },
      { value: 'mixed', label: 'Banca + algo de streaming', detail: 'Uso medio', icon: 'Tv' },
      { value: 'heavy', label: 'Streaming intensivo', detail: 'Alta velocidad', icon: 'Zap' },
      { value: 'router', label: 'Router/Datáfono', detail: 'Conexión estable', icon: 'Router' },
    ],
  },
  {
    id: 'devices',
    title: '¿Cuántos dispositivos?',
    subtitle: 'Conexiones simultáneas que necesitarás.',
    options: [
      { value: '1', label: '1 dispositivo', detail: 'Personal', icon: 'Smartphone' },
      { value: '2', label: '2 dispositivos', detail: 'PC + móvil', icon: 'Laptop' },
      { value: '3+', label: '3 o más', detail: 'Familia/equipo', icon: 'Users' },
    ],
  },
];

export const liveActivities = [
  { name: 'María', city: 'Buenos Aires', plan: 'Prepago 5 Días', flag: '🇦🇷' },
  { name: 'Carlos', city: 'Madrid', plan: 'Crédito Anual', flag: '🇪🇸' },
  { name: 'Andrea', city: 'Bogotá', plan: 'Prepago 2 Días', flag: '🇨🇴' },
  { name: 'José', city: 'Santiago', plan: 'Crédito Semestral', flag: '🇨🇱' },
  { name: 'Luisa', city: 'Lima', plan: 'Membresía 30 GB', flag: '🇵🇪' },
  { name: 'Diego', city: 'Ciudad de México', plan: 'Prepago 30 Días', flag: '🇲🇽' },
  { name: 'Sofía', city: 'Miami', plan: 'Crédito Mensual', flag: '🇺🇸' },
  { name: 'Pablo', city: 'Guayaquil', plan: 'Prepago 5 Días', flag: '🇪🇨' },
  { name: 'Camila', city: 'Panamá', plan: 'Prepago 2 Días', flag: '🇵🇦' },
  { name: 'Ricardo', city: 'São Paulo', plan: 'Crédito Anual', flag: '🇧🇷' },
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
