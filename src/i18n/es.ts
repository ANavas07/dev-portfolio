// Texto en español. Debe tener exactamente la misma forma que en.ts.
// El texto entre [CORCHETES] es un marcador a la espera de contenido real.
import type en from "./en";

export default {
  meta: {
    title: "Ariel Navas — Desarrollador Full-Stack y Líder Técnico",
    description:
      "Portafolio de Ariel Navas, desarrollador full-stack y líder técnico en Ambato, Ecuador. Software institucional y web con React, Node.js, Django, Oracle y Docker.",
  },
  menu: "Menú",
  nav: {
    top: "inicio",
    about: "sobre mí",
    experience: "experiencia",
    projects: "proyectos",
    pipeline: "pipeline",
    contact: "contacto",
  },
  hero: {
    role: "Dev full-stack // líder técnico // constructor",
    lead: "Construyo software de todo tipo, desde el back end hasta la interfaz que la gente realmente usa. Entran ideas, salen sistemas que funcionan.",
    profile: {
      role: "Desarrollador Full-Stack",
      works_at: "Universidad Indoamérica",
      degree: "Ing. en Software, UTA",
      location: "Ambato, Ecuador",
      stack: "React · NestJS · Django · Oracle · Docker",
    },
    viewProjects: "ver proyectos",
    downloadCv: "descargar cv",
    cvUrl: "https://drive.google.com/file/d/1IYX2pM43wkueCc9FD70AuWg5B3r_VX9m/view?usp=sharing",
    status: "SISTEMA EN LÍNEA · disponible 24/7",
    modelAlt: "Modelo 3D de Ariel escribiendo código en un escritorio",
    modelHint: "arrastra para girar",
  },
  // Consola debajo del modelo 3D (scripts/console.ts)
  console: {
    label: "Consola: escribe un comando",
    welcome: "\nEscribe help, o /ask para hablar con mi IA.",
    placeholder: "escribe aquí",
    askPlaceholder: "tu pregunta",
    help: {
      ls: "listar archivos",
      "cat <file>": "leer un archivo",
      "grep <word>": "buscar en los archivos",
      whoami: "perfil rápido",
      neofetch: "perfil con logo",
      github: "abrir mi GitHub",
      history: "comandos anteriores",
      clear: "limpiar la pantalla",
      "/ask": "pregúntale a mi IA",
    },
    notFound: "comando no encontrado. Prueba help",
    noFile: "no existe ese archivo. Prueba ls",
    noMatches: "sin resultados",
    grepUsage: "uso: grep <palabra>",
    sudo: "Buen intento. Este incidente será reportado a Ariel.",
    askIntro: "Hola, soy la IA de Ariel. Pregúntame por su experiencia, proyectos o habilidades.\nEscribe exit para volver a la consola.",
    thinking: "pensando...",
    tooMany: "Demasiadas preguntas por ahora. Inténtalo más tarde.",
    askError: "La IA no está disponible en este momento. La sección de contacto siempre funciona.",
  },
  about: {
    title: "sobre mí",
    degrees: [
      {
        year: "2026 — Actualidad",
        degree: "Máster Universitario en Inteligencia Artificial",
        university: "Universidad Internacional de Valencia (VIU)",
      },
      {
        year: "2026",
        degree: "Ingeniería en Software",
        university: "Universidad Técnica de Ambato",
      },
      {
        year: "2021",
        degree: "Suficiencia institucional en el idioma inglés",
        university: "Universidad Técnica de Ambato",
      }
    ],
    closing:
      "Soy todo oídos: las buenas ideas pueden venir de cualquier parte. ¿Zonas horarias? Ningún problema. Estoy aquí para trabajar y colaborar.",
    learning: "DevOps: porque un gran código merece una gran infraestructura.",
  },
  experience: {
    title: "experiencia",
    jobs: [
      {
        date: "Feb 2026 — hoy",
        role: "Desarrollador Full-Stack",
        company: "Universidad Indoamérica",
        text: "Lidero y desarrollo el software institucional de la universidad: el Sistema de Gestión Académica (SGA), el Sistema de Gestión Indoamérica (SGI) y la infraestructura que los sostiene.",
      },
      {
        date: "Dic 2024 — May 2025",
        role: "Desarrollador Full-Stack",
        company: "Empresa Eléctrica Ambato",
        text: "Desarrollé y puse en producción nuevas funcionalidades para sistemas empresariales sobre tecnologías Oracle.",
      },
      {
        date: "Feb — Ago 2024",
        role: "Analista y Desarrollador de Sistemas",
        company: "Plasticaucho Industrial",
        text: "Diseñé, desarrollé y mantuve sistemas empresariales en SAP ABAP.",
      },
      {
        date: "Dic 2023 — Feb 2024",
        role: "Desarrollador Web",
        company: "UTA Comunicación",
        text: "Lideré la refactorización del sitio web oficial de la universidad en Joomla.",
      },
    ],
    brand: {
      name: "UtkaSoft",
      text: "Mi pequeño emprendimiento. Nació para ayudar a empresas y personas a construir software a medida. Quiero hacerlo crecer para generar empleo y dejar huella.",
      cta: "cuéntame tu idea",
    },
  },
  projects: {
    title: "proyectos",
    descriptions: {
      "ambato-muevete": "Proyecto que facilita conocer las rutas y líneas de buses de la ciudad de Ambato, basado en la adopción del estándar de transporte GTFS.",
      "ep-ema": "Monitoreo en tiempo real de la iluminación de naves para el Mercado Mayorista de Ambato.",
      chaskipass: "SaaS de gestión de flotas para cooperativas de buses: boletería, rutas y optimización.",
      osmopurif: "Sitio web para un negocio de purificación y embotellado de agua.",
      clarksburg: "Sitio web para un centro de educación inicial y cuidado infantil.",
    },
    links: { code: "código", live: "en vivo" },
    screenshot: "Captura de",
    private: "repo: privado",
    showAll: "ver más",
    showLess: "ver menos",
    more: "más en github",
  },
  pipeline: {
    title: "cómo despliego",
    steps: {
      code: "React + Vite · NestJS",
      git: "push a GitHub",
      build: "imágenes Docker",
      vps: "servidor propio · compose",
      web: "dominio + subdominio",
      data: "contenedor Postgres",
    },
    text: "Un contenedor por responsabilidad, todos los proyectos lado a lado en mi propio VPS. Abre la versión 3D en vivo: los paquetes se despliegan de izquierda a derecha y las peticiones regresan desde el navegador.",
    cta: "abrir flujo 3d",
    close: "cerrar flujo 3d",
    // Texto más largo por etapa, visible en el flujo 3D
    details: {
      code: "Front end en React con Vite, API en NestJS, todo en TypeScript.",
      git: "Cada cambio se confirma y se sube. El repositorio es la única fuente de verdad.",
      build: "Cada parte se convierte en su propia imagen: un contenedor por responsabilidad.",
      vps: "Mi propio VPS. Un archivo docker-compose en la carpeta raíz ejecuta todos mis proyectos lado a lado.",
      web: "Un dominio y sus subdominios llevan a cada visitante al contenedor correcto, directo al navegador.",
      data: "La base de datos corre en su propio contenedor junto a la API.",
    },
    flow: {
      on: "Flujo: on",
      off: "Flujo: off",
      reset: "Reiniciar vista",
      hint: "arrastra · cursor · clic",
      stageLabel:
        "Diagrama 3D interactivo del pipeline de despliegue. Usa las flechas izquierda y derecha para moverte entre etapas; la lista de etapas de abajo tiene el mismo contenido.",
      fallback: "La vista 3D no está disponible en este dispositivo. La lista de etapas de abajo tiene el pipeline completo.",
    },
  },
  contact: {
    title: "contacto",
    lead: "¿Listo para llevar tu proyecto al siguiente nivel? Escríbeme y lo resolvemos juntos.",
    window: "mail — nuevo mensaje",
    name: "nombre",
    namePlaceholder: "tu nombre",
    email: "email",
    emailPlaceholder: "tu@dominio.com",
    message: "mensaje",
    messagePlaceholder: "¿qué vamos a construir?",
    send: "send --message",
    reply: "Respondo en 5 horas max",
  },
} satisfies typeof en;
