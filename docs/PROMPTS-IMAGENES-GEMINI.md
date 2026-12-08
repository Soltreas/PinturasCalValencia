# Prompts de imágenes para Gemini (reemplazo de placeholders)

Estas imágenes sustituyen las maquetas de `public/images/` por fotografía
realista generada con Gemini (Imagen / Nano Banana). **Conserva los nombres de
archivo** para no tocar `constants.ts` ni el código. Cuando estén listas, quita
las etiquetas «Imagen de muestra» en `hero.tsx`, `what-is.tsx`, `gallery.tsx` y
`site-footer.tsx`.

## Reglas comunes para todos los prompts

Añade siempre este bloque al final de cada prompt para mantener coherencia:

> Fotografía arquitectónica realista, luz natural cálida de tarde en Valencia,
> Venezuela. Lente 35 mm, f/8, sin personas, sin texto, sin logos, sin marcas de
> agua. Paleta cálida: blanco cremoso, arena, ocre suave. Estilo editorial de
> revista de arquitectura, no ilustración ni render 3D.

Y este bloque negativo:

> Evitar: dibujo, caricatura, render CGI, saturación excesiva, HDR artificial,
> texto o letras, personas, autos modernos, cielo plano, ruido, deformaciones.

## 1. `hero-villa.jpg` — 1200×1500 (4:5, vertical)

> Casa de una planta de estilo villa mediterránea en Valencia, Venezuela, con
> fachada recién pintada en blanco cremoso a la cal, textura sedosa y ligeramente
> irregular. Puertas de madera oscura, buganvilla y palmas en el jardín frontal,
> camino de piedra, cielo azul suave con nubes dispersas. Plano frontal ligeramente
> en ángulo, mostrando el volumen de la casa y la calidez del acabado.

## 2. `about-texture.jpg` — 1000×1250 (4:5, vertical)

> Primer plano de un muro exterior con pintura a la cal color blanco cremoso.
> Textura sedosa y mate, con variaciones sutiles de tono hechas a mano, grietas
> finas y porosidad natural. Luz rasante de tarde que revela el relieve. Sin
> objetos, sin texto. Composición abstracta y táctil, enfoque nítido.

## 3. Galería antes/después (misma cámara y encuadre en cada par)

> Nota: la galería actual usa simulaciones de color sobre fotos de referencia
> (`simulacion-antes-*.jpg` / `simulacion-despues-*.jpg`). Estos prompts quedan
> como guía para cuando se generen o fotografíen pares reales de una misma casa.

Genera cada par con la **misma composición**; solo cambia el estado del muro.
Así el comparador deslizante se siente real.

### 3.1 `antes-fachada.jpg` / `despues-fachada.jpg` — 1200×900

Antes:

> Fachada frontal de una casa de una planta en Valencia, Venezuela, con pintura
> vieja descascarada, manchas de humedad, grietas y color deslucido. Jardinera
> descuidada. Mismo encuadre frontal a la altura de los ojos, luz de tarde.

Después:

> La misma casa, mismo encuadre y misma luz, con fachada recién pintada en blanco
> cremoso a la cal, textura sedosa, muro limpio y uniforme. Jardinera arreglada.
> Solo cambia el estado de la pintura.

### 3.2 `antes-lateral.jpg` / `despues-lateral.jpg` — 1200×900

Antes:

> Muro lateral de una casa en Valencia, Venezuela, con pintura opaca, eflorescencia
> y parches. Vista en ángulo de tres cuartos, luz natural de tarde.

Después:

> El mismo muro lateral, mismo ángulo y luz, recién pintado en blanco cremoso a la
> cal con textura sedosa y artesanal. Solo cambia la pintura.

### 3.3 `antes-entrada.jpg` / `despues-entrada.jpg` — 1200×900

Antes:

> Entrada de una casa con puerta de madera oscura y muro con pintura gastada,
> manchas y descascarado. Plano medio, luz cálida de tarde.

Después:

> La misma entrada, mismo encuadre y luz, con el muro recién pintado en blanco
> cremoso a la cal y la puerta de madera oscura reluciente. Solo cambia la pintura.

## 4. `og-image.jpg` — 1200×630 (horizontal)

> Fotografía horizontal de una fachada de casa estilo villa recién pintada en
> blanco cremoso a la cal, con buganvilla y palmas, luz cálida de tarde. Deja
> espacio limpio a la izquierda para superponer el logotipo «Pinturas Bar» en
> tipografía serif. Sin texto en la imagen generada.

## Después de generar

1. Guarda los archivos con los nombres exactos de la tabla del README.
2. Comprime a JPG calidad ~82 (o usa `sharp`).
3. Borra `.next/cache/images` en local; en Vercel usa nombres nuevos o redeploy.
4. Quita las etiquetas de «Imagen de muestra» del código cuando sean fotos
   definitivas.
