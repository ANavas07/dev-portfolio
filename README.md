# Portafolio — Ariel Navas

Portafolio "Terminal × Pixel" hecho con **Astro 7** y **Tailwind CSS 4.3**.
Las páginas se generan como HTML estático (sin JavaScript de framework), en inglés (`/`) y español (`/es/`).
Solo `/api/ask`, la IA de la consola, se ejecuta en el servidor (Node).

## Comandos

| Comando           | Qué hace                                      |
| :---------------- | :-------------------------------------------- |
| `npm run dev`     | Servidor local en `localhost:4321`            |
| `npm run build`   | Genera el sitio en `dist/`                    |
| `npm run preview` | Sirve `dist/` para revisar antes de desplegar |
| `npm start`       | Servidor de producción (después de `build`)   |
| `npx astro check` | Revisa tipos en todo el proyecto              |

## Dónde está cada cosa

```text
astro.config.mjs        Dominio, idiomas, fuentes, sitemap y Tailwind
src/
├── pages/              Una ruta por idioma: index.astro (en) y es/index.astro
│   └── api/ask.ts      La IA del comando /ask: modelo, instrucciones y límites de uso
├── layouts/Layout.astro  <head>: SEO, fuentes y tema guardado
├── components/
│   ├── Home.astro      La página completa, sección por sección
│   ├── Header, Hero, Marquee, About, Experience, Projects, Pipeline, Contact, Footer
│   ├── Console.astro   Terminal Linux interactiva debajo del modelo 3D
│   ├── DeployFlow.astro  Flujo 3D, oculto hasta pulsar el botón de Pipeline
│   └── Window, SectionTitle, Chip, PixelIcon   Piezas reutilizables
├── scripts/            console.ts (comandos) y escenas three.js: heroModel.ts (hero) y deployFlow.ts (flujo 3D del pipeline)
├── assets/projects/    Capturas de los proyectos; Astro las optimiza al compilar
├── data/
│   ├── site.ts         Lo que no se traduce: enlaces, stack, proyectos
│   ├── profile.ts      Archivos de la consola; también son lo que sabe la IA
│   ├── ariel.md        Información extra sobre ti, solo para la IA
│   └── icons.ts        Íconos pixel 16×16 como texto
├── i18n/               Textos: en.ts y es.ts (misma forma)
└── styles/global.css   Tokens del diseño (colores, sombras) y clases compartidas
```

## Tareas habituales

- **Cambiar un texto:** edita `src/i18n/en.ts` y `src/i18n/es.ts`.
- **Agregar un proyecto:** pon su captura (PNG, proporción 2:1) en `src/assets/projects/`, añádelo al inicio de `projects` en `src/data/site.ts` (se ven los 4 primeros; el resto, con "ver más") y su descripción en ambos archivos de `i18n`.
- **Enseñarle algo a la IA:** escríbelo en `src/data/ariel.md`. Lo que ya está en el sitio lo sabe sola.
- **Agregar un comando a la consola:** añádelo en `commands` de `src/scripts/console.ts` y en `console.help` de ambos archivos de `i18n`.
- **Cambiar un color:** edita los tokens en `src/styles/global.css` (bloque `@theme` para oscuro, `[data-theme="light"]` para claro).
- **Actualizar el modelo 3D del hero:** `blender -b blender/belnder_ariel.blend -P scripts/export-model.py` regenera `public/ariel.glb` y `public/ariel.webp`.
- **Agregar un ícono:** dibuja la cuadrícula 16×16 en `src/data/icons.ts`. Si su nombre coincide con una tecnología, el chip lo muestra solo. Para reutilizar uno existente, añádelo en `sharedIcons`.

## IA de la consola (`/ask`)

1. Copia `.env.example` como `.env` y pon tu `ANTHROPIC_API_KEY`.
2. En el servidor, pasa la misma variable al contenedor junto con `HOST=0.0.0.0` y `PORT`.

Límites por defecto: 10 preguntas por minuto por visitante y 300 al día en total. Se cambian, igual que el modelo, al inicio de `src/pages/api/ask.ts`.
Pon además un tope de gasto en la consola de Anthropic.

## Pendientes antes de publicar

- `site` en `astro.config.mjs`: poner el dominio real (también lo usan los límites de `/ask` detrás de un proxy).
- `brandUrl` en `src/data/site.ts`. El CV de cada idioma es `cvUrl` en `src/i18n/`.
- Textos entre `[CORCHETES]` en `src/i18n/`.
