# SOT visual propuesto · Queirolo Autos

**Dirección: una sala de exhibición, no una colección de tarjetas.** Que la persona reconozca el mismo auto desde la portada hasta la consulta: primero la silueta completa, después el precio y los datos comparables, finalmente el contacto. La firma visual sería esa continuidad fotográfica, no un nuevo logotipo ni una animación de entrada en cada sección.

**Estado:** recomendación para revisión, 8 de diciembre de 2026. Base: código local en `eec48f1`, no una inspección de producción ni una prueba con usuarios. Alcance: experiencia pública. No modifica el sitio, el inventario, la simulación de crédito ni el panel privado.

**Plan de implementación:** [ODD · Renovación visual](../../odd/tasks/visual-showroom-queirolo.md), con fases, archivos, tests y criterios de aceptación para otro agente. Si este documento y el ODD difieren, manda el ODD.

## Correcciones tras verificar inventario y versión (8 dic, segunda pasada)

| Afirmación anterior | Evidencia | Corrección |
|---|---|---|
| Los accesos de portada podrían basarse en la carrocería (`bodyType`). | Consulta de solo lectura a Sanity: 16 unidades disponibles. Cinco de las siete SUV tienen `bodyType = "STATION WAGON"`; `category` reparte SUV 7, Camioneta 4, Sedán 2, Hatchback 1, Comercial 1 y una sin categoría. | **Filtrar por `category`.** Mostrar solo categorías con stock y su cantidad; hoy «Coupe» llevaría a cero resultados. |
| La foto podría pasar de la tarjeta a la ficha con la técnica de la matriz. | La matriz usa `React.ViewTransition`, disponible en su Next 16. Queirolo corre Next 14 con React 18, donde ese componente no existe. | La firma de movimiento queda **bloqueada** hasta la [migración IMP-20260913-002](../implementation/IMP-20260913-002/IMP.md). La fase estática no depende de ella. |
| La galería muestra cinco vistas. | Cada unidad tiene entre 12 y 22 fotos; la ficha expone solo la primera como principal y cuatro miniaturas, todas abriendo el visor. | Tira de miniaturas con todas las fotos, selección en la ficha y «Ampliar» como acción aparte. |
| `globals.css` cubre el movimiento reducido. | `FadeIn` y `SlideUp` arrancan con `opacity: 0` en el HTML del servidor y framer aplica la animación por JavaScript, fuera del alcance de esa regla CSS. | Marcar esos bloques y forzar su visibilidad con movimiento reducido y sin JavaScript. |

## Qué conservar y qué corregir

| Evidencia del repositorio | Lectura de diseño | Recomendación |
|---|---|---|
| [Destacados](../../components/home/FeaturedVehicleCard.tsx) y [catálogo](../../components/vehicles/VehicleCard.tsx) ya comparten marco 4:3, foto completa y zoom al pasar el puntero. La primera tarjeta es un enlace; la segunda añade acciones. | La fotografía ya da coherencia. El mismo zoom decorativo no explica qué se puede hacer en cada contexto. | Mantener encuadre, posición del precio y orden de lectura. Conservar la tarjeta de portada sencilla; en catálogo, distinguir abrir, guardar y comparar sin mover la carrocería. |
| En la tarjeta de catálogo, guardar y comparar parten de opacidad cero y aparecen con el puntero. En la [galería](../../components/vehicles/VehicleDetailGallery.tsx), la portada ampliable es un contenedor con clic y lupa revelada por hover. | Funciones valiosas quedan menos evidentes precisamente en un teléfono o al navegar con teclado. | Mostrar acciones secundarias discretas pero visibles; dar a «Ampliar foto» un control enfocable. El hover añade respuesta, nunca descubre la única pista. |
| [Portada](../../components/home/HeroSection.tsx): fotografía, degradado y dos llamadas a la acción. [Servicios](../../app/servicios/page.tsx): encabezado claro. [Contacto](../../app/contacto/page.tsx): cabecera con degradado y formulario con radio grande y sombra intensa. | No es necesario que todas las páginas sean iguales; lo que falta es una regla para decidir cuándo una superficie merece ese énfasis. | Reservar el tratamiento fotográfico para exhibición e historia. En páginas de tarea, usar encabezado corto, borde fino y una sola acción dominante. |
| [FadeIn](../../components/animations/FadeIn.tsx) y [SlideUp](../../components/animations/SlideUp.tsx) parten de contenido invisible y animan al entrar en vista. El [CSS global](../../app/globals.css) sí contempla movimiento reducido para animaciones y transiciones CSS. | Ya hay movimiento. La política CSS por sí sola no demuestra qué verá una persona cuando intervienen los componentes de animación. | No ocultar información esencial al cargar. Definir la variante sin desplazamiento también en los componentes y comprobarla en navegador. |

## Estado de implementación (8 dic, rama `feat/visual-showroom`, sin desplegar)

| Punto de «Qué conservar y qué corregir» | Estado |
|---|---|
| Tarjetas de portada y catálogo | Resuelto: mismo lenguaje visual; en catálogo, sin zoom y con acciones separadas. |
| Acciones y ampliación que dependían del puntero | Resuelto: guardar, comparar y ampliar siempre visibles y alcanzables con teclado. |
| Tratamiento de encabezados | Resuelto: cabecera común en páginas de tarea; la fotografía queda para exhibición e historia. El formulario de contacto conserva su estilo. |
| Contenido oculto por las animaciones | Resuelto: visible sin JavaScript y con movimiento reducido. |
| Continuidad fotográfica entre tarjeta y ficha | Pendiente: depende de la migración de Next (S7 del ODD). |

Detalle, evidencia y observaciones abiertas: [log del ODD](../../odd/tasks/visual-showroom-queirolo.md#log).

## Cómo se vería el recorrido

**Portada — descubrir.** En escritorio, componer un primer plano asimétrico: titular breve y acceso al inventario a un lado; una fotografía amplia al otro, sin texto sobre la carrocería. Dejar el segundo enlace como texto, no como otro botón de igual peso. En móvil, titular y acción antes de la foto, sin exigir una pantalla completa de desplazamiento para llegar a destacados. Usar material propio autorizado; no presentar un auto ilustrativo como disponible.

**Catálogo — comparar de un vistazo.** Cada unidad comparte tres franjas: fotografía 4:3 completa; modelo y precio; después año, kilometraje y transmisión cuando existan. Usar cifras tabulares para que precios y kilómetros se lean en columna. Separar guardar y comparar de la acción de abrir. Al filtrar, mantener el control y su foco en su sitio: cambia el resultado, no salta toda la página. Si no hay coincidencias, explicar cómo limpiar los filtros.

**Ficha — inspeccionar y consultar.** En escritorio, foto y miniaturas a la izquierda; modelo, precio y contacto a la derecha. En móvil: modelo y precio, foto ampliable, contacto y especificaciones. Mantener la foto entera incluso si su proporción no coincide con el marco. Identificar cada miniatura y devolver el foco al cerrar la ampliación. La simulación conserva sus cálculos y leyendas: se ordena la lectura, no se cambia la oferta.

**Servicios, nosotros y contacto — resolver o confiar.** En servicios, separar las prestaciones por la acción que permiten realizar; en nosotros, dar protagonismo a historia y equipo antes que a los contenedores; en contacto, dejar que formulario y datos sean lo primero que se entienda. Compartir márgenes, títulos y controles con inventario sin convertir estas páginas en catálogos.

### Reglas visuales propuestas

- **Color:** conservar el rojo Queirolo `#E63946` como firma. Usar grafito `#111827` para lectura, gris de estudio `#F3F4F6` detrás de las fotos y blanco para los datos. Para botones con texto pequeño blanco, probar el rojo más oscuro existente `#B91C1C` y verificar contraste en cada estado. Los estados de inventario siempre llevan texto.
- **Tipo y ritmo:** mantener Inter; diferenciar titular, precio y dato por escala, peso y alineación antes de cargar otra fuente. Probar títulos de portada de 36–64 px según ancho, cuerpo de 16 px y separaciones de 8/16/24/48 px. Un radio de 12 px para tarjetas; reservar las píldoras para estados, no para precios.
- **Profundidad:** fondo neutro y borde fino para inventario. Una sombra se justifica si algo se superpone (menú, galería), no para destacar cada bloque. Una sola acción sólida por grupo de decisión, sin restar visibilidad al foco de teclado.

## Movimiento: una firma y dos respuestas discretas

| Momento | Tratamiento propuesto | Sin animación o con movimiento reducido |
|---|---|---|
| Abrir una unidad desde catálogo | **Gesto distintivo:** la misma foto parece pasar de la tarjeta a la galería, en 240–320 ms, sin recortar el auto. Probar primero en una pareja tarjeta–ficha y también al volver. | Navegación normal e inmediata. Si no coincide la foto, falla la carga o la técnica no encaja con el router, omitir el efecto; la URL y el botón Atrás no dependen de él. |
| Guardar o comparar | Cambiar icono y texto de estado en 120–160 ms; animar solo el control activado. No levantar toda la tarjeta. | Estado final inmediato y reconocible sin color ni desplazamiento. |
| Elegir una miniatura | Fundido de 160–200 ms únicamente cuando la siguiente imagen esté lista; mantener marco, controles y contador estables. | Sustitución directa. Si tarda, conservar la imagen anterior; no bloquear cerrar ni volver. |

**Elección técnica:** empezar con CSS y los componentes existentes (`framer-motion` ya está instalado); no incorporar un segundo motor. El `layoutId` de framer no sobrevive a un cambio de ruta del App Router, así que no resuelve el paso tarjeta–ficha; esa firma espera a la migración de Next (ver correcciones). Evaluar [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) como mejora progresiva, no como motivo para migrar Next ni como requisito de navegación. Evitar vídeo automático, parallax y secuencias que retrasen los datos. La [guía W3C sobre movimiento por interacción](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) fundamenta la alternativa sin desplazamiento. No modificar el procesamiento de imágenes ni revertir decisiones de [anti-deuda](deuda-tecnica.md) para lograr un efecto.

## Referentes: qué tomar y qué no copiar

Consulta del 8 de diciembre de 2026, sobre el contenido público de estas páginas. Se verificaron los recorridos, datos y controles descritos en ellas; no se midieron sus animaciones, tiempos de carga ni conversión. La transición tarjeta–ficha propuesta arriba es una decisión para Queirolo, no un efecto atribuido a estos sitios.

| Referente y patrón observado | Aplicación concreta en Queirolo |
|---|---|
| [Porsche Finder Chile](https://finder.porsche.com/cl/es-CL) abre con una selección de modelos identificados con nombre e imagen, cada uno con destino propio. | **Hacer que elegir tenga una consecuencia.** Hoy [Explora por categoría](../../components/home/CategoriesSection.tsx) ofrece seis opciones, pero todas enlazan a `/vehiculos`. Priorizar una selección basada en stock real, usando `category` (ver correcciones). No copiar los sellos de certificación de Porsche ni prometer categorías que no podamos filtrar. |
| [Polestar 4](https://www.polestar.com/us/polestar-4-models/polestar-4-coupe/) presenta el modelo con precio y pocas cifras destacadas antes de desarrollar interior, rendimiento y especificaciones. | Traducir esa jerarquía al **usado concreto**, no a una campaña de fábrica: precio de venta primero, año/kilometraje/transmisión en una línea y después la ficha completa. Conservar el simulador y sus condiciones como información secundaria, sin presentar una cuota como si fuera el precio. |
| [CarMax, catálogo](https://www.carmax.com/cars) muestra cantidad de coincidencias, accesos por tipo y un control «Compare» asociado a cada unidad. | Dar visibilidad permanente al comparador que Queirolo **ya tiene**. En móvil, dejar una acción rotulada junto a los datos y comunicar la selección, sin exigir pasar un puntero. No importar cuentas, búsquedas guardadas ni la densidad de filtros de un catálogo mucho mayor. |

**Ejemplo de aceptación:** desde la portada, elegir «SUV», ver ese filtro activo y un total coherente, abrir un vehículo y volver a la misma selección. El [listado actual](../../components/vehicles/VehicleListingClient.tsx) ya lee parámetros como marca y transmisión; no basta con modificar el enlace, hay que agregar el filtro por categoría al listado. Los valores reales ya se contrastaron con [el schema](../../sanity/schemaTypes/vehicle.ts) y [el mapeo público](../../lib/vehicles.ts): `category` es fiable; `bodyType`, no.

## Qué traer de la matriz del taller

Base inspeccionada: código local de `taller-demo-web`, HEAD `84434fe`. Los enlaces de origen suponen ambos repositorios hermanos bajo `BOTH/`. **Reutilizar la interacción, no copiar el componente entero:** Queirolo conserva sus tipos, imágenes de Sanity, componentes y canales de contacto.

| Prioridad y función | Qué existe en la matriz | Qué haríamos aquí y cómo decidir |
|---|---|---|
| **Primero · galería que permite inspeccionar sin abrir un modal** | La [galería de la matriz](../../../taller-demo-web/components/vehicle-detail-gallery.tsx) mantiene la foto seleccionada, muestra su posición y ofrece miniaturas con estado activo. | Adaptar selección y contador a la [galería de Queirolo](../../components/vehicles/VehicleDetailGallery.tsx), donde hoy pulsar la foto abre el visor. Separar «Ver foto 2» de «Ampliar foto» y conservar el visor existente. Prueba: elegir la segunda miniatura cambia la foto en la ficha; ampliar y cerrar conserva esa selección y devuelve el foco. Con una sola foto no se muestran controles inútiles. |
| **Primero · movimiento como mejora opcional** | [SiteMotion](../../../taller-demo-web/components/site-motion.tsx) incorpora efectos sobre contenido estático y trata el movimiento reducido; también incluye iluminación ligada al cursor y un barrido del hero. | Traer **la regla de contenido visible**, no el controlador global, sus observadores ni el foco de luz. En Queirolo, mantener titular, precio y enlace disponibles incluso si falla la animación. El único movimiento protagonista sigue siendo la continuidad tarjeta–ficha. |
| **Después · carril manual de destacados en móvil** | La [portada del taller](../../../taller-demo-web/app/page.tsx) conecta botones anterior/siguiente con el carril de stock; SiteMotion usa desplazamiento instantáneo cuando se solicita movimiento reducido. | Prototipar solo en [destacados](../../components/home/FeaturedVehiclesSection.tsx), que hoy usa grilla. Mostrar parte de la siguiente tarjeta y «Ver todos»; sin reproducción automática. Mantener grilla en escritorio y catálogo. Descartar el carril si cuesta más descubrir el segundo auto o si todo el stock ya cabe sin desplazamiento. |
| **Condicional · cotización ligada a la unidad** | El [formulario de cotización](../../../taller-demo-web/components/vehicle-quote-form.tsx) recibe el slug desde la ficha y lo vincula con la solicitud. | Queirolo ya genera una consulta contextual por WhatsApp. **No duplicar ese canal ahora.** Solo considerar un formulario alternativo si ventas confirma quién recibe y responde los contactos y existe una necesidad no cubierta; antes de habilitarlo, validar entrega de extremo a extremo, privacidad y errores. No copiar la acción de servidor del taller. |

**Qué desarrollaría primero:** un corte pequeño desde «Explora por categoría» hasta la segunda foto de un auto real. Reúne un fallo verificable (enlaces indistintos), una mejora aprovechable de la matriz (galería seleccionable) y un beneficio comprobable sin animación: quien compra puede encontrar la unidad e inspeccionarla. Después probaría el paso animado de la tarjeta a esa misma foto; el carril y la cotización no son requisitos de este corte.

## Orden de decisión y prueba futura

1. **Primero, versión estática.** Comparar portada, catálogo y ficha con el mismo vehículo a 390 y 1440 px. Aprobar solo si se reconoce la unidad, se encuentra su precio y se puede llegar al contacto sin depender del hover. Probar también fotos verticales y horizontales, nombres largos y ausencia de imagen.
2. **Después, prototipo de movimiento.** Probar abrir, volver, filtrar y ampliar con ratón, tacto, teclado y movimiento reducido. Verificar foco visible, retorno al listado y lectura inmediata del precio; el desplazamiento no puede ocultar la acción ni sustituir la navegación.
3. **Antes de extender al resto del sitio**, comparar carga de la foto principal, desplazamientos de contenido y respuesta a interacción con la versión estática, en el mismo dispositivo, red e inventario. Si la transición introduce espera, una segunda descarga apreciable o pérdida de contexto, conservar el diseño estático. No hay métricas medidas ni mejora de conversión demostrada en esta auditoría.

**Decisión solicitada para una fase futura:** validar el recorrido estático con una unidad real antes de invertir en animaciones. Esta SOT recomienda una dirección; no autoriza su implementación.
