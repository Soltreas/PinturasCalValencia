# Pinturas Bar — landing de pintura a la cal

Landing page lista para producción para un servicio de pintura a la cal en
exteriores, empezando en **Valencia, Venezuela**. El objetivo de la página es
captar leads (propietarios e inversionistas de flipping) y guardarlos en
**Neon Postgres**. No muestra precios: el modelo es cotización por m² después de
una visita técnica.

> **Marca: Pinturas Bar.** Puedes cambiarla en `constants.ts`.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Neon Postgres con `@neondatabase/serverless`
- Server Action para el formulario
- Vercel Analytics (page views + eventos personalizados)
- `next/image` con imágenes locales (placeholders generados)
- SEO: metadata, Open Graph, JSON-LD (`LocalBusiness` + `FAQPage`), sitemap y robots

## Estructura

```text
pinturascal/
├── app/
│   ├── globals.css        # tokens de diseño, tipografía, grano, animaciones
│   ├── icon.svg           # favicon
│   ├── layout.tsx         # fuentes, metadata, JSON-LD LocalBusiness, Analytics
│   ├── page.tsx           # composición de secciones + JSON-LD FAQ
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── audience.tsx       # ¿para quién es?
│   ├── before-after.tsx   # comparador interactivo (client)
│   ├── benefits.tsx
│   ├── comparison.tsx     # cal vs. acrílico
│   ├── faq.tsx
│   ├── gallery.tsx
│   ├── hero.tsx
│   ├── icons.tsx
│   ├── inspiration.tsx    # referencias visuales (Pexels)
│   ├── lead-form.tsx      # formulario (client, useActionState + tracking)
│   ├── mobile-nav.tsx     # menú móvil (client)
│   ├── process.tsx
│   ├── services.tsx
│   ├── zones.tsx
│   ├── section-heading.tsx
│   ├── site-footer.tsx
│   ├── site-header.tsx
│   ├── whatsapp-button.tsx # botón flotante (client, tracking)
│   └── what-is.tsx
├── lib/
│   ├── actions.ts         # Server Action que inserta el lead en Neon
│   ├── db.ts              # cliente HTTP de Neon
│   └── lead.ts            # tipos y estado inicial del formulario
├── public/images/         # imágenes de muestra generadas (placeholders)
├── scripts/
│   ├── generate-placeholders.mjs
│   └── schema.sql         # tabla leads
├── constants.ts           # marca, WhatsApp, textos de FAQ, galería, keywords
├── next.config.ts
├── .env.example
└── README.md
```

## Requisitos

- Node.js 20.9 o superior (probado con Node 22/26)
- Una cuenta de Neon
- Una cuenta de Vercel

## 1. Instalación local

```bash
cd pinturascal
npm install
cp .env.example .env.local
```

Edita `.env.local` con tu cadena de conexión real de Neon:

```dotenv
DATABASE_URL="postgresql://USUARIO:PASSWORD@HOST-POOLER.REGION.aws.neon.tech/neondb?sslmode=require"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

> Usa la cadena **pooled** de Neon (la que incluye `-pooler`). Es la recomendada
> para funciones serverless y para Vercel. No subas `.env.local` al repositorio.

## 2. Crear la tabla en Neon

1. Entra a [console.neon.tech](https://console.neon.tech) y abre tu proyecto.
2. Ve a **SQL Editor**.
3. Pega y ejecuta el contenido de `scripts/schema.sql` (o este SQL):

```sql
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text,
  telefono text,
  ubicacion text,
  metros_cuadrados numeric,
  mensaje text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx
  ON leads (created_at DESC);
```

4. Verifica en **Tables** que `leads` existe con las 7 columnas.

La tabla ya fue creada en el proyecto de Neon asociado a este desarrollo. Este
paso sirve para reproducir el entorno en otra cuenta o proyecto.

## 3. Ejecutar

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Otros comandos:

```bash
npm run lint     # ESLint
npm run build    # build de producción
npm start        # servir el build
```

Para comprobar que un lead se guardó:

```sql
SELECT * FROM leads ORDER BY created_at DESC LIMIT 10;
```

## 4. Variables de entorno

| Variable | Dónde se usa | Ejemplo |
| --- | --- | --- |
| `DATABASE_URL` | Server Action (`lib/db.ts`) | `postgresql://...-pooler.../neondb?sslmode=require` |
| `NEXT_PUBLIC_SITE_URL` | SEO, Open Graph, sitemap, JSON-LD | `https://tudominio.com` |
| `GEMINI_API_KEY` | Simulador de fachadas (`app/api/visualizar/route.ts`) | `AIza...` |
| `GEMINI_IMAGE_MODEL` | Opcional: modelo de imagen de Gemini | `gemini-nano-banana-3` |

`NEXT_PUBLIC_SITE_URL` es pública (se incrusta en el HTML). `DATABASE_URL` y
`GEMINI_API_KEY` son secretas: solo deben estar en `.env.local` y en las
variables de Vercel. Nunca uses el prefijo `NEXT_PUBLIC_` con la API key.

## 5. Desplegar en Vercel

1. Sube el proyecto a un repositorio de GitHub (o GitLab/Bitbucket).
   ```bash
   git init
   git add .
   git commit -m "Landing Pinturas Bar"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
   git push -u origin main
   ```
2. En [vercel.com/new](https://vercel.com/new), importa el repositorio.
3. Framework preset: **Next.js** (se detecta solo). Este repo ya tiene la app
   en la raíz, así que deja **Root Directory** vacío (`.`).
4. En **Environment Variables** agrega:
   - `DATABASE_URL` → cadena pooled de Neon.
   - `NEXT_PUBLIC_SITE_URL` → `https://tu-dominio.vercel.app` (o tu dominio final).
5. Haz clic en **Deploy**.
6. Cuando termine, abre la URL de producción y prueba el formulario.
7. En **Project → Settings → Domains**, agrega tu dominio. Luego actualiza
   `NEXT_PUBLIC_SITE_URL` al dominio final y vuelve a desplegar
   (**Deployments → Redeploy**) para que sitemap, canonical y Open Graph usen la
   URL correcta.
8. Verifica:
   - `https://tu-dominio/sitemap.xml`
   - `https://tu-dominio/robots.txt`
   - el formulario guarda filas en `leads`
   - el botón flotante abre WhatsApp con el número configurado

### Vercel Analytics

`@vercel/analytics` ya está integrado en `app/layout.tsx`. Al desplegar en
Vercel, habilita **Web Analytics** en el panel del proyecto si aún no está
activo. Los eventos personalizados se envían con `track()` y aparecen en
**Analytics → Events** (la disponibilidad de eventos personalizados depende del
plan de Vercel).

Eventos registrados:

| Evento | Cuándo | Propiedades |
| --- | --- | --- |
| `lead_submit` | El Server Action confirma que guardó el lead | `{ origen: "formulario_cotizacion" }` |
| `whatsapp_click` | Clic en cualquier enlace de WhatsApp | `{ ubicacion: "boton_flotante" \| "seccion_cotizacion" \| "exito_formulario" \| "preguntas_frecuentes" \| "pie_de_pagina" }` |

No se envían datos personales a Analytics.

## 6. Personalización

Todo lo editable está centralizado en `constants.ts`:

- `SITE.name`: nombre de la marca (`Pinturas Bar`).
- `SITE.whatsappNumber`: número en formato internacional, solo dígitos
  (ej. `584121234567`). **Reemplaza el placeholder `584120000000`.**
- `SITE.whatsappDisplay`: cómo se muestra el número en pantalla.
- `SITE.email` e `SITE.instagram`: placeholders de contacto.
- `SITE.url`: se toma de `NEXT_PUBLIC_SITE_URL`.
- `FAQS`, `BENEFITS`, `PROCESS_STEPS`, `GALLERY`: textos e imágenes de las
  secciones.
- `SEARCH_KEYWORDS`: keywords usadas en la metadata.


### Colores y tipografía

- Tokens de color, sombras y grano: `app/globals.css` (`@theme`).
- Fuentes: `app/layout.tsx` — Fraunces (display) y General Sans (texto, vía Fontshare).

## 7. Imágenes de muestra (placeholders)

Las imágenes del hero, «¿Qué es?» y Open Graph **no son fotos reales**: son
maquetas generadas y marcadas como “imagen de muestra”. Reemplázalas manteniendo
los nombres:

| Archivo | Tamaño recomendado | Uso |
| --- | --- | --- |
| `public/images/hero-villa.jpg` | 1200×1500 (4:5) | Hero |
| `public/images/about-texture.jpg` | 1000×1250 | Sección “¿Qué es?” |
| `public/images/og-image.jpg` | 1200×630 | Open Graph / Twitter |

La galería «Antes y después» usa **simulaciones de color** sobre fotos de
referencia de Pexels: `simulacion-antes-*.jpg` y `simulacion-despues-*.jpg`
(`1200×900`). El «después» es la misma foto con un tinte digital de blanco
cremoso; **no son proyectos propios**. Ver `docs/CREDITOS-IMAGENES.md`.

Además, la sección «Inspiración» usa fotos de referencia de Pexels
(`inspiracion-*.jpg`), que **no son proyectos propios**. Ver
`docs/CREDITOS-IMAGENES.md` para las fuentes y la licencia.

Si usas otros nombres, actualiza `GALLERY` en `constants.ts` y las rutas del
hero y de “¿Qué es?”. Para regenerar las maquetas:

```bash
npm run images
```

Requiere `sharp` (incluido en `devDependencies`) y las fuentes Liberation
instaladas.

> **Caché de imágenes:** Next.js optimiza y cachea las imágenes por URL. Si
> reemplazas un archivo conservando el mismo nombre, puede seguir sirviendo la
> versión anterior. En local borra `.next/cache/images` y reinicia. En Vercel,
> usa nombres nuevos de archivo (por ejemplo, `hero-villa-2026.jpg`) o haz un
> redeploy que invalide la caché.

## 8. Reglas de marketing (importante)

La fórmula se probó en **una sola casa** (206,1 m² pintados en una mano,
rendimiento aproximado de 1,7 m²/L). No hay datos de durabilidad a largo plazo.

- **Permitido:** transpirable, aspecto natural, resistente a la intemperie,
  acabado artesanal, textura sedosa, estilo villa.
- **Prohibido:** “impermeable”, “para siempre”, durabilidad en años, garantías
  o cifras que no se puedan sostener con la evidencia disponible.

Antes de publicar cambios de copy, revisa `components/`, `constants.ts` y el
FAQ. La respuesta sobre impermeabilidad y durabilidad del FAQ está redactada
para ser honesta: no la cambies por una promesa más fuerte.

## 9. SEO

- `app/layout.tsx`: title, description, keywords, canonical, Open Graph,
  Twitter Card, robots y JSON-LD `LocalBusiness`.
- `app/page.tsx`: JSON-LD `FAQPage`.
- `app/sitemap.ts` y `app/robots.ts`.
- `NEXT_PUBLIC_SITE_URL` debe apuntar al dominio final antes de lanzar campañas.

Keywords trabajadas en titulares y textos:

- pintura de fachadas en Valencia
- pintura exterior de casas
- pintura a la cal Venezuela
- renovar fachada de casa
- remodelación de exteriores
- reacondicionamiento de fachadas
- pintura para flipping de casas
- cuánto cuesta pintar una casa por m²

## 10. Notas de producción

- **Spam:** el formulario incluye un honeypot (`empresa`). Para más volumen,
  agrega rate limiting (por ejemplo, Upstash Rate Limit) o Cloudflare Turnstile.
- **Fotos:** el formulario no sube archivos: invita a enviar fotos por WhatsApp
  después de guardar el lead. El simulador de fachadas sí envía la foto a la API
  de Gemini en memoria, pero no la guarda ni la escribe en disco.
- **Precios:** no se muestran. Cuando se defina la tarifa por m², agrega una
  sección o actualiza el FAQ.
- **Privacidad:** añade una página de política de privacidad antes de hacer
  campañas pagas. El aviso actual es un resumen, no un documento legal.
- **Notificaciones:** no hay email automático al recibir un lead. Puedes
  consultar la tabla en Neon o agregar un webhook/Resend.
- **Marca:** `Pinturas Bar`; el correo y el número siguen siendo placeholders.

## 11. Simulador de fachadas con IA (Nano Banana)

La sección «Simulador con IA» permite subir una foto de una fachada y ver una
vista previa pintada en blanco cremoso. Usa los modelos de imagen de Gemini
(Nano Banana) a través de `@google/genai`.

- **UI:** `components/facade-preview.tsx` (client component). Redimensiona la
  foto en el navegador a 1600 px y la envía como JPEG para no superar el límite
  de 4 MB de Vercel.
- **API:** `app/api/visualizar/route.ts` (`POST /api/visualizar`). Valida tipo y
  tamaño, aplica un límite básico de 5 simulaciones cada 10 minutos por IP y
  llama al modelo.
- **Modelo:** por defecto `gemini-nano-banana-3`. Puedes cambiarlo con
  `GEMINI_IMAGE_MODEL` (por ejemplo `gemini-nano-banana-2.1` o
  `gemini-2.5-flash-image`).
- **Privacidad:** la foto se procesa en memoria y no se almacena. Aun así, se
  envía a Google; el aviso de la sección lo indica.

Para activarlo en local, añade la clave a `.env.local`:

```dotenv
GEMINI_API_KEY="tu_api_key_de_aistudio"
```

Y en Vercel: **Settings → Environment Variables → `GEMINI_API_KEY`** (entorno
Production y Preview) y redeploy. Si falta la clave, la API responde `503` y la
UI muestra un aviso; el resto del sitio sigue funcionando.

Notas operativas:

- Cada simulación tiene coste en la API de Gemini. El límite de 5 por IP es
  best-effort (memoria del proceso); para volumen alto usa Upstash Rate Limit.
- Las imágenes generadas llevan la marca SynthID de Google. La simulación es
  orientativa y no sustituye la visita técnica.
