/* =========================================================
   DATOS DE LA BARBERÍA — editar acá precios, servicios,
   profesionales, sucursales y horarios.
   Precios en pesos. "staff" = precio con el staff,
   "senior" = precio con Javier. null = no disponible.
   ========================================================= */
window.CUTMAN = {
  nombre: "The Cutman Co.",
  bajada: "Barber & Outfitters",
  whatsapp: "5491162258491",          // formato internacional, sin + ni espacios
  instagram: "https://instagram.com/cutmanco.ar",
  rating: { estrellas: 5, resenas: 220 },
  promo: "10% OFF reservando online",   // dejar "" si no hay promoción
  promoCorto: "10% OFF",                // versión corta para el botón del celular

  /* Google Calendar (uno solo para toda la barbería):
     pegá acá la URL de la "Aplicación web" de Google Apps Script
     (ver INSTRUCCIONES-GOOGLE-CALENDAR.md). Vacío = modo demo con horarios simulados. */
  apiUrl: "",

  horarios: {
    // 0 = domingo ... 6 = sábado. [apertura, cierre] en horas
    1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20],
    6: [10, 19],
    0: null,
  },
  intervaloMin: 30,   // cada cuántos minutos se ofrecen turnos
  diasVisibles: 14,   // cuántos días hacia adelante se puede reservar

  sucursales: [
    {
      id: "ven",
      nombre: "VEN Street Center",
      direccion: "Av. Italia 4950, Local 33 — Benavídez, Tigre",
      mapa: "https://maps.google.com/?q=Avenida+Italia+4950+Benavidez+Tigre",
    },
    {
      id: "vila",
      nombre: "Vila Terra",
      direccion: "Boulevard de Todos los Santos 100, Local 25 — Tigre",
      mapa: "https://maps.google.com/?q=Boulevard+de+Todos+los+Santos+100+Tigre",
    },
  ],

  profesionales: [
    // id: identificador interno (sin espacios ni acentos). No cambiarlo una vez que se usa.
    // tarifa: "senior" = precio de la columna senior · "staff" = precio de la columna staff.
    // sucursales: en qué sucursal atiende (ids de arriba: "ven" o "vila").
    // foto: imagen cuadrada dentro de la carpeta img. null = muestra la inicial del nombre.
    // horarios (opcional): si no trabaja todo el horario del local, se le pone el suyo.
    //   Ej: horarios: { 1: [10, 16], 3: [14, 20], 6: [10, 19] }  → lunes, miércoles y sábado.
    { id: "javier",   nombre: "Javier",   rol: "Master Barber", tarifa: "senior", sucursales: ["ven"],  foto: "img/javier.jpg" },
    { id: "diego",    nombre: "Diego",    rol: "Barber",        tarifa: "staff",  sucursales: ["ven"],  foto: "img/diego.jpg" },
    { id: "tadeo",    nombre: "Tadeo",    rol: "Barber",        tarifa: "staff",  sucursales: ["vila"], foto: "img/tadeo.jpg" },
    { id: "emiliano", nombre: "Emiliano", rol: "Barber",        tarifa: "staff",  sucursales: ["vila"], foto: "img/emiliano.jpg" },
  ],

  categorias: [
    { id: "corte", nombre: "Cortes" },
    { id: "combo", nombre: "Corte + Barba" },
    { id: "barba", nombre: "Barba y afeitado" },
    { id: "ninos", nombre: "Niños" },
  ],

  servicios: [
    { id: "corte-diseno", cat: "corte", nombre: "Corte + Diseño + Lavado", min: 30, staff: 30000, senior: null },
    { id: "corte-limpieza", cat: "corte", nombre: "Corte de Adulto + Limpieza Facial + Lavado", min: 30, staff: 26000, senior: 29000 },

    { id: "shaver", cat: "combo", nombre: "Corte & Barba Shaver (express) + Limpieza Facial", min: 30, staff: 27000, senior: 30000 },
    { id: "cb-limpieza", cat: "combo", nombre: "Corte & Barba c/ Toalla Caliente + Limpieza Facial + Lavado", min: 45, staff: 30000, senior: 33000, destacado: true },
    { id: "cb-color", cat: "combo", nombre: "Corte & Barba c/ Toalla Caliente + Color p/ Barba", min: 45, staff: 50000, senior: 50000 },

    { id: "barba-toalla", cat: "barba", nombre: "Barba c/ Toalla Caliente", min: 30, staff: 21000, senior: 23000,
      desc: "Hasta las barbas más completas pueden arruinarse por una mala definición de la línea del cuello." },
    { id: "afeitado", cat: "barba", nombre: "Afeitado Tradicional (toalla caliente a navaja)", min: 30, staff: 21000, senior: 23000 },
    { id: "rasurado", cat: "barba", nombre: "Rasurado Completo", min: 30, staff: 26000, senior: 29000 },

    { id: "nino", cat: "ninos", nombre: "Corte de Niño (-14) + Lavado", min: 30, staff: 24000, senior: 26000,
      desc: "La mejor atención también para los más chicos." },
    { id: "dos-ninos", cat: "ninos", nombre: "2 Cortes Niños + Lavado", min: 45, staff: 43000, senior: 47000 },
    { id: "adulto-nino", cat: "ninos", nombre: "Corte Adulto & Niño + Lavado", min: 45, staff: 45000, senior: 50000,
      desc: "Incluye jugo, café, agua o cerveza." },
  ],
};
