# Pendientes y checklist de lanzamiento

Documento de seguimiento basado en el brief del proyecto (*Brief de proyecto: landing page de pintura a la cal para exteriores*) y la auditoría técnica sobre Vercel, Neon y Next.js.

---

## 1. Definiciones de negocio y marca (Brief — Sección 9)

### 1.1 Nombre definitivo y dominio
- Marca definida: **`Pinturas Bar`** (`constants.ts`). Falta validar dominio y disponibilidad de redes.
- Validar disponibilidad del dominio elegido:
  - Prioridad 1: `.com.ve`
  - Plan B: `.com`
  - Criterios del brief: corto, fácil de dictar por teléfono, sin guiones ni tildes, vinculado al nicho (fachadas / exteriores / cal).

### 1.2 Datos de contacto reales
- Reemplazar en `constants.ts`:
  - `whatsappNumber` (actualmente `584120000000`) y `whatsappDisplay` (`+58 412 000 0000`).
  - `email` (actualmente `hola@pinturasbar.com`).
  - `instagram` (actualmente apunta a `https://www.instagram.com/` sin usuario).

### 1.3 Precio por m² y alcance comercial
- Definir el precio de venta por m² (mano de obra + materiales + herramientas + transporte; el costo de materiales de la primera prueba fue ~$0,13/m² / $26 por tanda de ~120 L).
- Decidir si el precio por m² seguirá oculto tras el lanzamiento o si se mostrará un rango referencial en el sitio y en el FAQ #5.

### 1.4 Zonas de servicio iniciales y paleta de colores
- Precisar las zonas cubiertas en Valencia y Carabobo (urbanizaciones, municipios o recargos por traslado fuera de Valencia) para detallarlo en el FAQ y en el formulario.
- Definir la paleta exacta de tonos que se ofrecerá al cliente (blanco cremoso base + variantes tierra/arena/ocre).

---

## 2. Material visual y evidencia de durabilidad

### 2.1 Reemplazar imágenes placeholder
Las 9 imágenes actuales en `public/images/` son maquetas generadas (`scripts/generate-placeholders.mjs`). Deben sustituirse por fotos reales de la casa piloto:
- `public/images/hero-villa.jpg` (`1200×1500`)
- `public/images/about-texture.jpg` (`1000×1250`)
- `public/images/antes-fachada.jpg` y `despues-fachada.jpg` (`1200×900`)
- `public/images/antes-lateral.jpg` y `despues-lateral.jpg` (`1200×900`)
- `public/images/antes-entrada.jpg` y `despues-entrada.jpg` (`1200×900`)
- `public/images/og-image.jpg` (`1200×630`)
- Quitar las etiquetas de *«Imagen de muestra»* y *«Placeholder · fotos reales próximamente»* en `hero.tsx`, `what-is.tsx`, `gallery.tsx` y `site-footer.tsx` cuando las fotos sean reales.
- Si se conserva el mismo nombre de archivo, usar nombres versionados (ej. `hero-villa-real.jpg`) o purgar caché de imágenes en Vercel al desplegar.
- Prompts fotorrealistas para generar estas imágenes con Gemini: `docs/PROMPTS-IMAGENES-GEMINI.md`.

### 2.2 Seguimiento fotográfico a mediano/largo plazo (Brief — Sección 8)
- Tomar fotos fechadas de la casa de prueba a **1, 3, 6 y 12 meses**.
- Mantener la prohibición de términos como *«impermeable»*, *«para siempre»* o cifras de durabilidad en años hasta contar con evidencia real documentada.

---

## 3. Operación de leads, analítica y seguridad

### 3.1 Notificaciones al recibir un lead
- Actualmente el formulario guarda los leads en Neon Postgres (`public.leads`), pero no envía alerta automática.
- Recomendado antes de pauta paga: conectar un correo de aviso (p. ej. **Resend**) o un webhook hacia WhatsApp/Telegram/Slack dentro de `lib/actions.ts` para responder en minutos.

### 3.2 Gestión de leads
- Definir cómo consultará el equipo los leads:
  - Opción inmediata: **Neon Console → Tables → `leads`**.
  - Opción futura: añadir columnas de estado (`estado`, `notas`) o un pequeño panel protegido con autenticación.

### 3.3 Subida directa de fotos (opcional)
- Hoy las fotos se solicitan por WhatsApp después de enviar el formulario para no requerir almacenamiento ni modificar la tabla `leads`.
- Si se requiere adjuntar fotos dentro del propio formulario, integrar **Neon Storage** (S3-compatible) o **Vercel Blob** y guardar las URLs en una columna adicional.

### 3.4 Protección anti-spam avanzada
- El formulario ya tiene validación y campo honeypot (`empresa`). Si aumenta el tráfico de campañas pagas, agregar rate limiting (por ejemplo Upstash Redis) o Cloudflare Turnstile.

---

## 4. Vercel, Dominio, SEO y GitHub

### 4.1 Dominio personalizado y `NEXT_PUBLIC_SITE_URL`
- Agregar el dominio definitivo en **Vercel → Project → Settings → Domains**.
- Actualizar la variable de entorno `NEXT_PUBLIC_SITE_URL` en Vercel (Production) con la URL final (`https://tudominio.com.ve`) y hacer un **Redeploy** para que `canonical`, Open Graph, `robots.txt` y `sitemap.xml` apunten al dominio real.

### 4.2 Activar Web Analytics en Vercel
- Verificar en **Vercel → Project → Analytics** que Web Analytics esté habilitado para comenzar a registrar visitas y los eventos personalizados `lead_submit` y `whatsapp_click`.

### 4.3 Revisar Google Search Console y palabras clave
- Dar de alta el dominio final en **Google Search Console** y enviar `https://tudominio.../sitemap.xml`.
- Validar las palabras clave objetivo con datos reales de búsqueda (el brief sugiere revisar volumen local en Venezuela/Valencia).

### 4.4 Configuración de Vercel si se conecta con GitHub
- Este repositorio tiene la aplicación Next.js en la **raíz del repo**.
- El proyecto en Vercel (`pinturascalvalencia`) ya tiene **`Root Directory` vacío** (raíz `.`), que es lo correcto para este repo.
- Deploys manuales: ejecutar `vercel --prod` desde `pinturascal/` (no desde la carpeta padre, que no tiene Next.js).
- Deploys automáticos: falta conectar GitHub como *Login Connection* en la cuenta de Vercel (Settings → Login Connections). Después se puede ejecutar `vercel git connect https://github.com/Soltreas/PinturasCalValencia.git` o importar el repo desde el panel.

### 4.5 Revisión legal de la política de privacidad
- Se incluyó una página base en `/privacidad` (`app/privacidad/page.tsx`) para facilitar campañas de Google Ads / Meta Ads. Revisarla y ajustarla con la razón social y correo definitivo cuando se lance comercialmente.

---

## 5. Punto de retorno en Git

- Antes de las mejoras de UX (preservación de valores en errores del formulario, `/privacidad`, página `404` personalizada y este documento), se creó el tag **`punto-de-retorno-base`** en Git.
- Para volver exactamente a ese estado base en cualquier momento:
  ```bash
  git checkout punto-de-retorno-base
  ```
  O para crear una rama desde ese punto:
  ```bash
  git switch -c respaldo-base punto-de-retorno-base
  ```
