# ODD · Catálogo CSV para Watul · Queirolo Autos

**Objetivo:** publicar `GET /catalogo.csv` con los vehículos disponibles, para que Watul lo lea cada 15 minutos. **Rama:** `feat/catalog-csv` desde `origin/main`. **Entrega:** un solo commit, si el owner lo autoriza. **Pruebas:** Jest (`npm run test`), `npm run lint`, `npx tsc --noEmit --pretty false`.

Contexto: `docs/sot/catalogo-productos.md` en el repositorio `watul`. Leer hasta `## Log` antes de tocar código. **No empezar sin la aprobación del owner anotada en `## Log`.**

## Specs

### S0 · Reglas de ejecución

1. Leer `CLAUDE.md`, `AGENTS.md` y la sección «Anti-deuda» de `docs/reference/deuda-tecnica.md`. Ejecutar `git status` y `git fetch`.
2. **Hay cambios previos del owner sin commit** (`.claude/settings.local.json`, `docs/logbook.md`, `.atl/`): no descartarlos ni incluirlos. Agregar archivos a Git por ruta.
3. **Prohibido sin autorización escrita:** `npm run build`, commits, push, PR, despliegue, dependencias, escribir en Sanity, tocar `/admin`, `middleware.ts`, `next.config.js` o el Dockerfile. **No leer `.env*`.**
4. Archivos permitidos: `lib/catalogCsv.ts`, `app/catalogo.csv/route.ts`, `__tests__/catalogCsv.test.ts`, `__tests__/catalogCsvRoute.test.ts`, este documento, `docs/logbook.md` y el documento donde el repositorio liste sus variables de entorno.
5. Prueba primero: verla fallar y luego implementar.

### S1 · Hechos verificados (2026-12-11, `main` 1d964ee)

- `getVehicles()` (`lib/vehicles.ts:88`) trae solo `status == "available"` y se actualiza cada 60 s. En producción lanza error si Sanity falla; en desarrollo devuelve datos de muestra.
- El mapeo pone valores por defecto que **no son datos reales**: precio, año y kilometraje `0`, marca y modelo `N/A`, 4 puertas, y tracción y asientos deducidos. Sin foto, la imagen es `data:`.
- Los módulos puros no pueden importar `lib/vehicles.ts` ni `lib/sanity.ts`: Jest falla con ESM.
- Línea base: 21 suites y 132 pruebas en verde; tipos limpios.

### S2 · `lib/catalogCsv.ts` (función pura)

`export function vehiclesToCatalogCsv(vehicles: Vehicle[], siteUrl: string): string`

Solo importa tipos y `portableTextToPlainText` de `lib/richText.ts`. Primera línea, exacta:

```text
id,title,description,price,availability,link,image_link,marca,modelo,versión,año,kilometraje,transmisión,combustible,categoría,color,equipamiento
```

| Columna | Valor |
| --- | --- |
| id | `vehicle.id` |
| title | marca, modelo, versión y año, separados por un espacio, sin `N/A`, vacíos ni año 0 |
| description | texto plano, máximo 2000 caracteres |
| price | `15990000 CLP`; vacío si es 0 |
| availability | `in_stock` |
| link | `<siteUrl>/vehiculos/<slug codificado>` |
| image_link | `vehicle.image` solo si empieza con `https://`; si no, vacío |
| marca, modelo | vacío si es `N/A` |
| año, kilometraje | número sin separadores; vacío si es 0 |
| versión, transmisión, combustible, categoría, color | `version`, `transmission`, `fuelType`, `category`, `specs.color` |
| equipamiento | `features` unidas con `; ` |

- Comprobar en `app/vehiculos/` que la ruta de la ficha sea esa antes de implementarla.
- Se omite el vehículo sin `id`, sin `slug` o con título vacío.
- Entre comillas si el valor contiene coma, comillas o salto de línea; las comillas se duplican. Líneas con `\r\n`.
- **No exportar** puertas, asientos, tracción, cuota mensual, estado interno ni ningún dato que no esté en la tabla.

### S3 · `app/catalogo.csv/route.ts`

`GET`, con `runtime = 'nodejs'` y `dynamic = 'force-dynamic'`. La clave se compara con `CATALOG_FEED_KEY` usando `crypto.timingSafeEqual` sobre el SHA-256 de ambas.

| Caso | Respuesta |
| --- | --- |
| Falta `CATALOG_FEED_KEY` en el servidor | 503, texto `Catalog feed is not configured` |
| `?clave=` ausente o incorrecta | 401, texto `Unauthorized`, **sin consultar Sanity** |
| `getVehicles()` falla | 503, texto `Catalog temporarily unavailable`; nunca un CSV vacío |
| Correcto | 200, `text/csv; charset=utf-8` |

Todas con `Cache-Control: private, no-store` y `X-Robots-Tag: noindex`. No registrar la clave ni la URL completa. `siteUrl` sale de `config.ts` (`https://www.queirolo.cl`): usar la versión con `www`, porque sin ella hay una redirección.

Si no hay vehículos disponibles, responder 200 solo con la cabecera: Watul la rechaza y conserva el stock anterior a propósito.

### S4 · Pruebas

Con `/** @jest-environment node */`. En la ruta, `jest.mock('@/lib/vehicles')`.

- Función: cabecera exacta; fila completa; precio, año y kilometraje 0; `N/A`; coma, comillas y salto de línea; imagen `data:`; sin slug; descripción como texto y como bloques; ningún dato fuera de la tabla.
- Ruta: los 4 casos y sus cabeceras; con clave mala, `getVehicles` no se llama.

### S5 · Puesta en marcha (solo el owner)

Generar una clave larga al azar y guardarla en el entorno del servidor como `CATALOG_FEED_KEY`; publicar; abrir el enlace con la clave y comparar el total de filas con el catálogo del sitio; pegar ese enlace en Watul. Si la clave se filtra, cambiarla en ambos lados. Vuelta atrás: quitar la variable (la ruta responde 503 y Watul conserva la última carga correcta).

## Tasks

- [x] **T1** · Función CSV (S2, S4). Riesgo: fórmula en hojas de cálculo, pendiente decisión sobre mitigación compatible.
- [x] **T2** · Ruta con clave (S3, S4). Riesgo: 2 (clave en URL; registros de infraestructura sin verificar).
- [x] **T3** · Lint, pruebas y tipos; entrada en `docs/logbook.md`; commit propuesto `feat(catalog): publish available vehicles as csv`, sin ejecutar.

## Mensaje de inicio para el agente

```text
Implementa odd/tasks/catalogo-csv.md en el repositorio web. Lee CLAUDE.md, AGENTS.md y el
documento completo hasta "## Log". Si ahí no figura la aprobación del owner, detente.
Ejecuta T1 a T3 en orden, con la prueba fallando primero y solo en los archivos permitidos.
No hagas commit, build, push ni despliegue, no leas .env y no agregues dependencias.
Si algo del código contradice el documento, detente y pregunta una sola cosa. Al terminar,
informa los comandos ejecutados, su resultado real y lo que quedó sin comprobar.
```

## Log

- **L1 · 2026-12-11 · Pedido del owner (textual):** «dame tipo diagrama y flujo como seria que se modificaria para entender mejor ya que no se como sacaria excel, tendria que crear alguna ruta neuva en la web de queirolo para general cvs» · «ok esa seria la fuente» · «perfecto, contra codigo actual, arma ODD/SOT con exactitud y claridad para implementar con otro agente sonnet 5.5, usaremos opus para planificar y detallar como sera con las ordenes claras para que no cometa errores.»
- **L2 · Supuesto:** la clave en el enlace se recomendó y el owner aún no la confirmó.
- **L3 · 2026-12-11 · Aprobación del owner:** «procede con la implementacion en una rama nueva de watul...». Aplica a Watul; este documento queda sin ejecutar hasta que el owner pida el sitio.
- **L4 · 2026-12-11 · Aprobación del owner para este sitio:** «es una rama procede con la implementacion, una vez hecho haz las pruebas y comprueba no regresionbes»; clave en el enlace confirmada: «si procede hacerlo».
- **L5 · Implementación:** pruebas focalizadas RED y GREEN; revisión independiente advierte riesgo de fórmulas CSV y posible registro de clave por infraestructura; no se cambió el contrato sin decisión. Sin commit, build ni despliegue.
- **L6 · 2026-12-11:** owner autoriza neutralizar fórmulas y publicar. Las celdas con signos de fórmula tras espacios reciben un apóstrofo inicial; la compatibilidad con Watul se evaluará después.
- **L7 · 2026-12-11 · Publicado:** commits `7748f10` y merge `c40bd5a`; `CATALOG_FEED_KEY` cargada en el servidor sin modificar los demás secretos; imagen desplegada. Medido: sin clave o con clave falsa 401, con clave 200 `text/csv`. El proxy oculta `clave` en sus registros. Pendiente: confirmar la lectura desde Watul.
