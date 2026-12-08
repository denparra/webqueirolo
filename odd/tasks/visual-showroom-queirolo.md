# ODD · Renovación visual «sala de exhibición» · Queirolo Autos

**Objetivo:** que elegir un auto tenga continuidad desde la portada hasta la ficha: categoría con destino real, catálogo legible, galería que se inspecciona sin modal y movimiento que nunca oculta datos. **Rama:** `feat/visual-showroom` desde `main` actualizado. **Entrega:** `ask-on-risk`, un commit por tarea, solo si el owner los autoriza (regla del repo). **Pruebas:** Jest (`npm run test`), `npm run lint`, `npx tsc --noEmit --pretty false` y recorrido en navegador con Playwright MCP.

Dirección de diseño y referentes: [SOT visual](../../docs/reference/sot-visual-queirolo.md). **Este documento es el contrato de implementación; si contradice a la SOT, manda este documento.** Leer hasta `## Log` antes de tocar código.

## Specs

### S0 · Reglas de ejecución (aplican a todas las tareas)

1. **Antes de empezar:** leer `CLAUDE.md`, `AGENTS.md`, [deuda técnica](../../docs/reference/deuda-tecnica.md) (en especial «Anti-deuda») y la SOT visual. Ejecutar `git status`, `git fetch` y crear `feat/visual-showroom` desde `origin/main`. Si `docs/reference/sot-visual-queirolo.md` o este archivo no existen en esa rama, **parar y pedir al owner que los integre primero**: hoy viven sin commit en `feat/loan-simulation-rate`.
2. **Prohibido sin autorización escrita del owner:** `npm run build`; commits, push, PR o merge; agregar, quitar o actualizar dependencias, incluidas las de desarrollo; escribir en Sanity, ya sea en documentos, schema o assets; tocar `/admin`, `lib/admin/**`, el procesamiento de imágenes, la tasa o los textos del simulador (`config.ts → loanSimulation`), `middleware.ts`, `next.config.js` o el Dockerfile; leer `.env*`.
3. **Fuera de alcance:** migrar Next (eso es [IMP-20260913-002](../../docs/implementation/IMP-20260913-002/IMP.md)), cambiar el hero por otra fotografía, agregar formularios de cotización, carruseles, parallax o vídeo.
4. **Idioma:** identificadores y nombres de archivo en inglés. El texto visible para el público va en español neutro, siguiendo la convención del sitio. Los comentarios siguen el idioma del archivo que se edita.
5. **Pruebas primero:** para cada regla, escribir el test, verlo fallar (RED) y luego implementar (GREEN). **No existe `@testing-library/dom`** (solo `jest-dom` y `react`), así que `render`/`fireEvent` de Testing Library no funcionan. Usar funciones puras y `renderToStaticMarkup` con `/** @jest-environment node */`, igual que `__tests__/loanLegend.test.tsx`. Las interacciones (clic, teclado, foco) se verifican en navegador con Playwright MCP y quedan como evidencia en `## Log`.
6. **Módulos puros:** los helpers nuevos no pueden importar `lib/vehicles.ts`, `lib/sanity.ts` ni `next-sanity`, porque Jest falla con ESM (mismo motivo que `lib/sanityErrors.ts` en Anti-deuda). Solo pueden importar tipos y constantes.
7. **Reutilizar lo existente:** `formatCurrency` y `formatKilometers` de `lib/utils.ts`, las constantes de `lib/constants/vehicleCategories.ts`, los stores `store/useCompare` y `store/useFavorites`, el visor `VehicleGalleryLightbox` y los componentes `components/ui/*`. No reimplementar ninguno.
8. **Al cerrar cada tarea:** ejecutar `npm run lint`, `npm run test` y `npx tsc --noEmit --pretty false`, y anotar la salida resumida en `## Log`. Recorrer en navegador lo que cambió, a 390 px y 1440 px. Marcar la tarea solo con evidencia observada. Proponer el mensaje de commit (Conventional Commits, sin atribución de IA) y registrar el cambio en `docs/logbook.md`.
9. **Línea base:** al empezar, anotar en `## Log` el resultado de los tres comandos y capturas de `/`, `/vehiculos` y una ficha a 390 px y 1440 px.

### S1 · Hechos verificados que condicionan el diseño (8 dic 2026)

- **Inventario publicado y disponible (Sanity `4124jngl/production`): 16 unidades.** Por `category`: SUV 7, CAMIONETA 4, SEDÁN 2, HATCHBACK 1, COMERCIAL 1 y **1 sin categoría**. **COUPÉ: 0**.
- **`bodyType` no sirve para filtrar:** 5 de las 7 SUV tienen `bodyType = "STATION WAGON"`. **Filtrar por `category`**, no por carrocería. Esto corrige la SOT, que sugería carrocería.
- Los valores de `category` vienen en mayúsculas y con tilde (`SEDÁN`, `COUPÉ`; ver `lib/constants/vehicleCategories.ts`). En la portada los enlaces usan slugs sin tilde (`sedan`, `coupe`) y **todos apuntan a `/vehiculos` sin filtro** (`components/home/CategoriesSection.tsx:33`).
- Cada unidad tiene entre **12 y 22 fotos**. La ficha muestra siempre la primera como foto principal (`vehicle.image`, 800 px) y solo 4 miniaturas más «+N más»; tanto la foto principal como cada miniatura abren el visor (`components/vehicles/VehicleDetailGallery.tsx:25-80`).
- La foto principal y las miniaturas son `div` con `onClick`, así que no se alcanzan con teclado. En el visor, el botón cerrar no tiene `aria-label` (`VehicleGalleryLightbox.tsx:52`).
- Guardar y comparar arrancan con `opacity-0` y solo aparecen con el puntero (`VehicleCard.tsx:86`). En teléfono no se descubren.
- `FadeIn` y `SlideUp` (framer-motion 11) arrancan con `opacity: 0` en el HTML del servidor. La regla `prefers-reduced-motion` de `app/globals.css` no afecta a estas animaciones, que framer aplica desde JavaScript. Sin JavaScript, o si falla la hidratación, ese contenido queda invisible.
- `VehicleListingClient` escribe la URL con `router.push` en un efecto que también corre al montar (`VehicleListingClient.tsx:78-97`). **Sospecha a verificar:** que agregue una entrada duplicada al historial y que «Atrás» desde el catálogo no salga del catálogo.
- La transición de foto de la matriz (`taller-demo-web/components/vehicle-detail-gallery.tsx`) usa `React.ViewTransition`, que **no existe en React 18 / Next 14**: ahí se degrada a un Fragment y no anima nada. La firma de movimiento depende de la migración (S7).
- Proporciones: la tarjeta usa 4:3 (`VehicleCard.tsx:65`) y la galería de la ficha 16:9 (`aspect-video`).

### S2 · Categoría con consecuencia (portada → catálogo filtrado)

**Regla:** elegir una categoría en la portada abre el catálogo filtrado por ella, con el filtro visible y un total coherente. Solo se ofrecen las categorías con stock.

1. **Crear `lib/vehicleFiltering.ts`**, un módulo puro (S0.6) con:
   - `normalizeFilterValue(value: string | null | undefined): string`: aplica `trim`, minúsculas, `normalize('NFD')` y quita diacríticos. Ejemplos: `'SEDÁN' → 'sedan'`, `'COUPÉ' → 'coupe'`, `' Diésel ' → 'diesel'`; `null` → `''`.
   - `filterVehicles(vehicles: Vehicle[], filters: VehicleFilters): Vehicle[]`: traslada **sin cambiar su comportamiento** la lógica de `VehicleListingClient.tsx:37-75` y le agrega el filtro por categoría (`filters.categories` vacío = sin filtro; si no, `categories.includes(normalizeFilterValue(vehicle.category))`). Una unidad sin categoría no coincide con ninguna categoría elegida.
   - `getCategoryOptions(vehicles: Vehicle[]): { slug: string; label: string; count: number }[]`: cuenta por `normalizeFilterValue(category)` y excluye categorías vacías o en cero. Ordena según `VEHICLE_CATEGORIES`, con las desconocidas al final por orden alfabético. `label` con mayúscula inicial y tilde conservada (`'SEDÁN' → 'Sedán'`, `'CAMIONETA' → 'Camioneta'`).
2. **Tipo y valores por defecto:** agregar `categories: string[]` a `VehicleFilters` en `lib/types.ts` y `categories: []` a `DEFAULT_VEHICLE_FILTERS`. Corregir todo lo que `tsc` marque.
3. **`VehicleListingClient.tsx`:** inicializar `categories` con `searchParams.getAll('category').map(normalizeFilterValue)`, usar `filterVehicles(...)` y escribir `params.append('category', slug)` junto a los demás. **Historial:** comprobar en navegador si al montar se agrega una entrada duplicada. Si ocurre, no escribir la URL cuando la cadena resultante sea igual a `searchParams.toString()`. Los cambios del usuario siguen usando `push` con `{ scroll: false }`.
4. **`VehicleFilters.tsx`:** agregar el grupo «Categoría» antes de «Marca», con el mismo patrón de casillas que las marcas, opciones de `getCategoryOptions(allVehicles)` y el conteo visible («SUV (7)»). Incluir `categories` en `clearAllFilters` y en `hasActiveFilters`. Mismo comportamiento en el panel móvil y en el de escritorio.
5. **Estado sin resultados** (`VehicleListingClient.tsx:146-153`): agregar el botón «Limpiar filtros», que restablece `DEFAULT_VEHICLE_FILTERS` y mueve el foco al contador de resultados.
6. **Portada:** separar `CategoriesSection` en dos partes:
   - `CategoryLinks({ options })`, presentacional y sin datos: cada opción es un `Link` a `/vehiculos?category=<slug>` con el texto «<label>» y el conteo visible.
   - `CategoriesSection`, componente de servidor `async`: llama a `getVehicles()` (misma caché de 60 s que el catálogo) dentro de `try/catch`. Si falla o no hay opciones, devuelve `null`, igual que `FeaturedVehiclesSection`.
   - Eliminar el arreglo fijo de seis categorías. Título: «Explora por categoría».
7. **Tests** (`__tests__/vehicleFiltering.test.ts` y `__tests__/categoryLinks.test.tsx`):
   - `normalizeFilterValue` con los ejemplos de S2.1.
   - `filterVehicles`: categoría `suv` devuelve solo SUV; categoría y marca combinadas; unidad sin categoría excluida cuando hay filtro e incluida cuando no lo hay.
   - **Regresión de cada filtro previo:** marca, precio, año, km, transmisión (`'Automático'` con filtro `automatico`) y combustible (`'Diésel'` con `diesel`) devuelven lo mismo que antes.
   - `getCategoryOptions`: con los conteos reales de S1 devuelve SUV 7, Camioneta 4, Sedán 2, Hatchback 1, Comercial 1, en ese orden y sin Coupé ni la unidad sin categoría.
   - `CategoryLinks`: el HTML contiene `href="/vehiculos?category=suv"` y no contiene `coupe` cuando no viene en las opciones.
8. **Aceptación en navegador:** en `/`, «SUV (7)» lleva a `/vehiculos?category=suv`, con el filtro marcado y el texto «Mostrando 7 de 16 vehículos» (o los conteos del momento). Abrir una SUV y volver con «Atrás» devuelve el mismo listado filtrado; un segundo «Atrás» llega a `/`. Con un filtro sin coincidencias, «Limpiar filtros» restablece el listado completo.

### S3 · Galería de ficha seleccionable (traída de la matriz, adaptada)

**Regla:** tocar una miniatura cambia la foto principal en la ficha; ampliar es una acción distinta y separada. Todo se puede hacer con teclado.

1. **`VehicleDetailGallery.tsx`:**
   - Agregar el estado `selected` (inicial 0). La foto principal pasa a ser `vehicle.images[selected]` (1200 px). Conservar `priority`, `placeholder="blur"` y `blurDataURL` solo cuando `selected === 0`.
   - Convertir la foto principal en `<button type="button" aria-label="Ampliar foto {n} de {total}">`, que abre el visor en `selected`. Mostrar siempre, sin depender del hover, una etiqueta «Ampliar» con el icono `MagnifyingGlassPlusIcon` en una esquina. Quitar el overlay que solo aparece con hover.
   - Si `total > 1`, mostrar un contador visible «{n} / {total}» con `tabular-nums`.
   - Reemplazar la grilla de 4 miniaturas más «+N más» por una tira horizontal con **todas** las fotos: `flex gap-2 overflow-x-auto snap-x` y miniaturas de ancho fijo (~96 px en móvil, ~120 px en escritorio, `sizes="120px"`, carga diferida). Cada miniatura es un `<button type="button" aria-label="Ver foto {n}" aria-pressed={n-1 === selected}>`. La activa lleva un anillo más grueso (`ring-2 ring-primary-600`) **y** opacidad completa; las demás, `opacity-70`. **Tocar una miniatura solo cambia `selected`; no abre el visor.** La miniatura activa se mantiene visible en la tira (`scrollIntoView({ block: 'nearest', inline: 'nearest' })`, instantáneo con movimiento reducido).
   - Si `total === 1`, no mostrar tira ni contador.
   - Conservar la insignia «RECIÉN LLEGADO» y el marco `aspect-video` con `object-contain`. El cambio de proporción es la decisión D2, no se toca aquí.
2. **`VehicleGalleryLightbox.tsx`:** agregar la prop opcional `onIndexChange?: (index: number) => void` y llamarla en `showNext` y `showPrev`. La galería la usa para que, al cerrar, la foto principal coincida con la última vista. Agregar `aria-label="Cerrar galería"` al botón de cerrar. Comprobar que al cerrar el foco vuelve al botón de la foto principal; ahora es un `button` y Radix devuelve el foco al elemento enfocado antes de abrir. Si no vuelve, devolverlo explícitamente con una `ref`.
3. **Fundido al cambiar de foto:** solo después del primer cambio, nunca en la carga inicial (es el LCP). Usar 160–200 ms con utilidades `motion-safe:` de `tailwindcss-animate` (ya instalado); sin animación cuando el sistema pide movimiento reducido.
4. **Tests** (`__tests__/vehicleDetailGallery.test.tsx`, SSR):
   - Con 3 fotos: hay 3 botones `Ver foto N`, el primero con `aria-pressed="true"`, y existen el botón `Ampliar foto 1 de 3` y el texto `1 / 3`.
   - Con 1 foto: no hay `Ver foto`, no hay contador y sí existe el botón de ampliar.
   - **Regresión:** se conserva el texto «RECIÉN LLEGADO» cuando `isNew`.
5. **Aceptación en navegador** (Playwright MCP, con una unidad real de 12 o más fotos): tocar «Ver foto 2» cambia la principal y no abre el visor. «Ampliar» abre el visor en la foto 2; avanzar a la 3, cerrar con `Esc` y la principal muestra la 3 con el foco en su botón. Con `Tab` se recorren la principal y las miniaturas con foco visible. A 390 px la tira se desplaza con el dedo y no provoca scroll horizontal de la página.

### S4 · Acciones de tarjeta visibles y cifras legibles

**Regla:** guardar y comparar se descubren sin puntero, y abrirlas no mueve la foto del auto.

1. **`VehicleCard.tsx`:**
   - Quitar `opacity-0 group-hover:opacity-100` de las acciones rápidas (línea 86); quedan siempre visibles.
   - Botones de 40 × 40 px (`w-10 h-10`) con `focus-visible:ring-2 focus-visible:ring-primary-600`.
   - Favorito: `aria-pressed={isFav}` y `aria-label` según el estado: «Quitar de favoritos» / «Agregar a favoritos».
   - Comparar: `aria-pressed={isComparing}` y `aria-label`: «Quitar del comparador» / «Agregar al comparador».
   - Quitar `group-hover:scale-105` de la foto (línea 70). El hover de la tarjeta conserva el borde y la sombra.
   - Agregar `tabular-nums` al precio y al kilometraje.
2. **`FeaturedVehicleCard.tsx`:** reemplazar los `formatPrice` y `formatKm` locales por `formatCurrency` y `formatKilometers` de `lib/utils.ts`. **Antes, verificar con un test que la salida es idéntica**; si difiere (por ejemplo, en el espacio tras `$`), conservar los locales y registrarlo en `## Log`. Agregar `tabular-nums` al precio. La tarjeta de portada sigue siendo un solo enlace; aquí el zoom se mantiene.
3. **Tests:**
   - SSR de `VehicleCard` (con los stores en su estado inicial): contiene `aria-label="Agregar a favoritos"` y `aria-label="Agregar al comparador"`, `aria-pressed="false"`, y **no** contiene `opacity-0`.
   - **Regresión:** se conservan «Ver Vehículo», el enlace de WhatsApp y el texto de `disclaimerShort`.
   - Si al renderizar falla algún store por `localStorage`, aislarlo con `jest.mock` del store y documentarlo en `## Log`.
4. **Aceptación:** a 390 px, cada tarjeta del catálogo muestra los dos iconos sin hover. Tocar comparar muestra el estado activo y aparece la barra `CompareBar`. Con teclado, ambos botones tienen foco visible.

### S5 · Movimiento que nunca oculta contenido

**Regla:** el contenido animado con `FadeIn` y `SlideUp` se ve sin JavaScript y queda inmóvil cuando el sistema pide movimiento reducido.

1. En `FadeIn.tsx` y `SlideUp.tsx`, agregar `data-motion-reveal=""` al `motion.div`. No cambiar sus props ni sus valores por defecto.
2. En `app/globals.css`, agregar:
   `@media (prefers-reduced-motion: reduce) { [data-motion-reveal] { opacity: 1 !important; transform: none !important; } }`
3. En `app/layout.tsx`, dentro de `<head>`, agregar `<noscript><style>{'[data-motion-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>`.
4. **No usar `useReducedMotion()` para cambiar el árbol renderizado**: el servidor no conoce la preferencia y se produciría un desajuste de hidratación.
5. **Tests:** el SSR de `FadeIn` y `SlideUp` contiene `data-motion-reveal` y los hijos. Un test lee `app/globals.css` y comprueba que contiene la regla `[data-motion-reveal]` dentro de `prefers-reduced-motion: reduce`.
6. **Aceptación:** con Playwright, emular `prefers-reduced-motion: reduce` y cargar `/` y `/nosotros`: todo el texto es visible de inmediato. Con JavaScript desactivado, si la herramienta lo permite, «Autos Destacados» y las tarjetas se ven. Si no es posible desactivarlo, anotarlo como no verificado.

### S6 · Cierre de la fase estática

Se cumple con S2–S5 hechos. Hay que repetir las capturas de la línea base (S0.9) a 390 px y 1440 px y compararlas: se reconoce la misma unidad en portada, catálogo y ficha; el precio se encuentra sin hover; se llega al contacto sin hover. Probar también una unidad sin categoría, un nombre largo y una foto vertical. Después hay que actualizar la tabla «Qué conservar y qué corregir» de la SOT con lo resuelto y pedir al owner la decisión D1–D5 que corresponda.

### S7 · Firma de movimiento tarjeta → ficha (BLOQUEADA)

**No implementar hasta que se cumplan las dos condiciones:** (a) [IMP-20260913-002](../../docs/implementation/IMP-20260913-002/IMP.md) está cerrado y el sitio corre en una versión de Next/React con `ViewTransition`; (b) el owner aprueba D4. Cuando se desbloquee:

- Envolver la foto en `VehicleCard`, en `FeaturedVehicleCard` y la principal de la galería (solo cuando `selected === 0`) con un componente cliente `VehiclePhotoTransition` que use el nombre `vehicle-${slug}`, `share="morph"` y `default="none"`, adaptado de la matriz y con la misma degradación a Fragment.
- El nombre debe ser único por página: si una unidad aparece dos veces, solo una lleva el envoltorio.
- Duración de 240–320 ms y anulación con `@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }`.
- Se mantiene `object-contain` en ambos extremos para no recortar el auto, aunque las proporciones difieran (4:3 frente a 16:9).
- **Aceptación:** catálogo → ficha → «Atrás» funciona igual con y sin efecto. Comparar, en el mismo equipo y la misma red, la carga de la foto principal y el desplazamiento de contenido con la versión estática; si empeoran, retirar el envoltorio. Vuelta atrás: quitar el componente; no hay datos involucrados.

### S8 · Decisiones del owner (no bloquean S2–S5)

| ID | Decisión | Recomendación |
|---|---|---|
| D1 | Una unidad publicada no tiene categoría. | Completarla desde `/admin` (lo hace el owner; el agente no escribe en Sanity). |
| D2 | Unificar la proporción de la galería con la tarjeta (4:3). | Evaluarla después de S6, con capturas lado a lado. |
| D3 | Agregar `@testing-library/dom` como dependencia de desarrollo para probar clics y foco en Jest. | Opcional; es un cambio de dependencias, así que requiere autorización expresa. |
| D4 | Implementar S7 tras la migración de Next. | Decidir después de medir S6. |
| D5 | Rediseñar el hero con una fotografía propia y un carril de destacados en móvil. | Solo con material propio autorizado y si S6 muestra que hace falta. |

### S9 · Rediseño visible «pista de exhibición» (agregado el 2026-12-08, L4)

**Tesis:** una automotora familiar con pasado de competición muestra autos reales, no un fondo. La identidad sale de sus propios materiales: la inclinación del logo, el rojo Queirolo, la foto del Gran Premio de 1967 y las fotos del stock.

1. **Corrección a S1:** `public/images/showroom.jpg` es un rectángulo de color liso, no una fotografía. Se deja de usar en portada, «Nosotros» y «Contacto».
2. **Tokens:** rojo firma `#E63946`; rojo de acción `#C1121F` para botones con texto blanco; grafito `#111827`; gris de estudio `#EEF0F2`; blanco. Titulares en **Archivo** expandida e inclinada (eje `wdth`, mismo gesto que el logo); texto y cifras en Inter. Una sola forma firma: el paralelogramo inclinado.
3. **Portada, primer plano:** titular y acción a un lado; al otro, un **auto destacado real y disponible** sobre una losa roja inclinada, con su placa de datos (modelo, año, km, precio, enlace). Un selector permite cambiar entre hasta cuatro destacados, sin reproducción automática; el cambio descubre la foto con un barrido inclinado y es instantáneo con movimiento reducido. Sin destacados, se muestra solo titular y acción.
4. **Categorías:** mosaicos con la foto de una unidad real de cada categoría, nombre y cantidad (usa `CategoryLinks` de S2.6).
5. **Historia:** reemplazar las cuatro tarjetas con iconos por un bloque grafito con la foto de 1967 y las cuatro promesas existentes como lista. Pie de foto solo con lo que dice la propia imagen; no afirmar quién aparece.
6. **Resto del sitio público:** cabecera común (`PageHeader`) en catálogo, servicios, nosotros y contacto; tarjetas con el mismo lenguaje; ficha en dos columnas (galería a la izquierda; modelo, precio y contacto a la derecha) y en móvil modelo y precio antes de la foto.
7. **Defecto:** quitar la franja en blanco bajo el menú (`pt-16` sobre un encabezado que ya es `sticky`).
8. **No cambia:** textos y cálculo del simulador, afirmaciones comerciales existentes, `/admin`, consultas por WhatsApp, URLs, SEO/JSON-LD, ni se agregan dependencias (`next/font` ya está).

## Tasks

| ID | Specs | Ruta | Estado | Commit |
|---|---|---|---|---|
| T0 | S0, S1 | inline | hecho (L6) | — |
| T1 | S2.1–S2.2, S2.7 (helpers y tests) | inline | hecho | `9a4f7c4` |
| T2 | S2.3–S2.5, S2.8 (catálogo) | inline | hecho (corregido en L8) | `9a4f7c4`, `d970d0d` |
| T3 | S2.6–S2.8 (portada) | inline | hecho | `5f8d6e8` |
| T4 | S3 | inline | hecho | `19478d7` |
| T5 | S4 | inline | hecho | `cf595e1` |
| T6 | S5 | inline | hecho | `f6b5dcb` |
| T7 | S6 | inline | hecho; foto vertical sin probar | commit de documentación de cierre |
| T9 | S9.1–S9.2, S9.7 | inline | hecho | `26a4528` |
| T10 | S9.3–S9.5 | inline | hecho | `5f8d6e8`, `3ed460e` |
| T11 | S9.6 | inline | hecho | `aae530d` |
| T8 | S7 | bloqueada | bloqueada por IMP-20260913-002 y D4 | — |

Ruta `inline`: un solo agente, en orden. T1 → T2 → T3 son dependientes. T4, T5 y T6 son independientes entre sí y se pueden hacer en cualquier orden después de T0. **Riesgo:** ninguna tarea toca los puntos de alto riesgo 1–5. Las interacciones (T4, T5) se validan en navegador y no solo con tests (punto 6 parcial).

## Log

- **L1 · 2026-12-08 · pedido del owner (literal):** «analiza [SOT visual de Queirolo](../../docs/reference/sot-visual-queirolo.md). y mejoralo/complementalo, crea odd/SOT con fases y detalle para implementacion con otro agente, siendo detallista en todo lo que tiene que hacer.»
- **L2 · 2026-12-08 · antecedentes:** la SOT visual nace de dos pedidos previos del owner: actualizar visualmente el sitio, con animaciones de vanguardia sobre la base actual, y traer funciones de la matriz `taller-demo-web`.
- **L3 · 2026-12-08 · evidencia:** se leyó el código en `eec48f1` (archivos citados en S1). Se consultaron en Sanity, solo lectura, la `category`, `bodyType` y la cantidad de fotos de las 16 unidades disponibles, y la galería de la matriz. Cambios respecto de la SOT: filtrar por `category` y no por carrocería; la transición de foto queda bloqueada por la versión de React. No se modificó código ni datos.
- **L4 · 2026-12-08 · pedido del owner (literal):** «integra todo a main, una vez hecho crea una rama e implementa todo alli. una vez realizado haz todas las pruebos y chequeos para confirmar que todo este ok, queiro que tambien haya una mejora visual que se vea diferente a lo que hay hoy.»
- **L5 · 2026-12-08 · alcance derivado de L4:** autoriza commits en `feat/visual-showroom` e implementar T0–T7 más el rediseño visible (S9, T9–T11). «Todas las pruebas y chequeos» se interpreta como autorización de `npm run build` para verificar, como excepción a S0.2. T8 sigue bloqueada. El push queda pendiente de confirmación (repositorio público).
- **L6 · 2026-12-08 · T0 línea base:** `lint` sin avisos, `tsc` sin errores, 10 suites / 70 tests en verde (Node 24.21 local; el proyecto pide Node 22). Capturas previas a 390 y 1440 px. Sin entrada duplicada de historial al abrir `/vehiculos`. Un destacado vendido visto en la primera carga era caché local antigua: al recargar desaparece.
- **L7 · 2026-12-08 · implementación T1–T6 y T9–T11:** cada regla con test visto en RED y luego GREEN (6 archivos de test nuevos). Desviaciones menores: los mosaicos de categoría dicen «N disponibles» en vez de «(N)»; la miniatura activa usa barra roja inferior; la tira se desplaza con `scrollLeft` en vez de `scrollIntoView`; el H1 de portada cambió levemente su redacción. La rama partió de `main` local (S0.1 pedía `origin/main`) porque la SOT y este documento se integraron ahí sin push.
- **L8 · 2026-12-08 · defecto hallado en aceptación y corregido:** tras «Atrás» o al pulsar «Ver Vehículos» con filtros activos, la URL cambiaba y la lista conservaba los filtros anteriores (ya ocurría en `main`). Ahora la URL es la única fuente de verdad (`parseVehicleFilters` / `serializeVehicleFilters` y `history.pushState`), en vez de `router.push` como indicaba S2.3. Verificado en desarrollo y en build de producción. Commit `d970d0d`.
- **L9 · 2026-12-08 · cierre:** `lint` sin avisos; `tsc` sin errores; 16 suites / 101 tests en verde; `npm run build` correcto (38/38 páginas). En navegador, a 1440 y 390 px: recorrido por categoría, vacío y limpieza con foco, galería con teclado, foco visible en guardar y comparar, panel móvil, movimiento reducido, sin JavaScript, rutas con 200, sin scroll horizontal ni errores de consola. **No verificado:** gesto de deslizamiento táctil en la tira, foto vertical, otros navegadores además del de Playwright, Node 22 (local es 24) y producción desplegada.
- **L10 · 2026-12-08 · observaciones previas, fuera de alcance:** (a) `components/ui/slider.tsx` dibuja un solo control: en precio y año solo se mueve el mínimo; (b) los rangos por defecto (5–50 millones, desde 2010, hasta 200.000 km) ocultarían unidades fuera de ellos; (c) «Nosotros» muestra «~50 Vehículos en Stock» (hay 16 disponibles) y tres testimonios idénticos; (d) `/api/health` se genera como estático en el build; (e) una unidad publicada sigue sin categoría (D1).
- **L11 · 2026-12-08 · pedido del owner (literal):** «Procede con todo lo recomendado , además de eso quiero también mejorar el bloque final de la portada. Hazlo todo para verlo como queda.»
- **L12 · 2026-12-08 · segunda pasada visual:** regla «el rojo marca solo el precio y la acción principal». Cabeceras sin barras inclinadas (línea roja corta bajo el título; el catálogo muestra la cantidad de autos disponibles). Bloque final de la portada en gris claro con WhatsApp, dónde, horario y teléfono (`HomeClosingSection`). «Nosotros»: cifras en fila grafito, sin «~50 en stock» ni testimonios de relleno. Servicios y contacto sin cajas rosadas ni tarjetas anidadas; mapa junto a los datos. Simulador sin caja rosada y con capital e intereses plegados (textos y cálculo intactos). Filtros: 5 marcas y «Ver todas»; el control de precio y año tiene dos extremos. `lint`, `tsc` y 17 suites / 109 tests en verde; probado en navegador a 1440 y 390 px sin errores de consola ni scroll horizontal. Build no repetido.
- **L13 · 2026-12-08 · pedido del owner (literal):** «Si procede con todo» (respuesta a la propuesta: un rojo del logo, Archivo en todos los títulos, WhatsApp uniforme, una acción principal en la ficha, fotos homogéneas, búsqueda por cuota, reseñas de Google, inspección por auto, mensaje de WhatsApp con el auto).
- **L14 · 2026-12-08 · tercera pasada:** rojo de marca = `#EB0404`, medido en el archivo del logo (antes `#E63946`, coral); botones planos, sin degradado; WhatsApp siempre verde, también en los formularios; títulos de formularios, simulador, filtros y ficha en Archivo; en la ficha, WhatsApp es la acción principal y agendar, financiamiento y compartir pasan a enlaces; filtro «Cuota mensual» (`cuotaMax` en la URL) en catálogo y accesos en portada; los mensajes de WhatsApp incluyen precio y enlace; los sliders pasan a grafito; protocolo de fotos en `docs/reference/protocolo-fotos.md`. Variante de botón nueva `quiet` para no alterar `secondary`, que usa `/admin`; `/admin` sí hereda el rojo nuevo y los botones planos (revisado `/admin/login`). `lint`, `tsc`, 18 suites / 118 tests y `build` en verde; navegador a 1440 y 390 px sin errores ni scroll horizontal.
- **L15 · 2026-12-08 · no hecho, requiere decisión o datos del owner:** reseñas de Google (necesita Place ID y clave de la API de Google Places, o reseñas reales autorizadas; no se inventan) e inspección por auto (necesita definir la lista de revisión y agregar campos en Sanity y `/admin`, que hoy está fuera de alcance).
- **L16 · 2026-12-08 · pedido del owner (literal):** «Si todo está ok sin regresiones súbelo a Main, actualiza documentación y levántalo en producción en el vps para verlo , revisa también que sea responsive y que el móviles se vea y encaje todo perfecto». Revisión móvil: 22 rutas × 320/360/390/414/768/1024 px. Corregido: scroll horizontal en la ficha a 320–360 px (grilla sin columna fija), desborde de 3 px en la banda de cifras a 320 px, panel de filtros móvil (Escape, bloqueo de scroll, `role="dialog"`, título único, botón «Ver N vehículos» fijo, por encima del botón flotante de WhatsApp) y menú móvil tapado por el botón flotante. `lint`, `tsc`, 118 tests y `build` en verde; sin scroll horizontal ni errores en ningún ancho.
- **L17 · 2026-12-08 · entregado:** merge a `main` (`868141e`), imagen `build-destino` run 48141454016 y despliegue en el VPS (`sha256:148f69b0…9875`) con autorización del owner («Autorizo, procede con el Deploy»). Verificado desde fuera en `www.queirolo.cl`: health ok, páginas 200, versión nueva visible, móvil sin scroll horizontal.
- **Siguiente paso:** T8 sigue bloqueada (reseñas de Google e inspección por auto, ver L15).
