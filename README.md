# MenúYa Web — Visor de Cartas Digitales QR

Visor web estático **100% libre de anuncios** para las cartas digitales creadas con la aplicación Android **MenúYa: Crea tu Carta QR** (`com.giorey.menuya.qr`).

## URL Pública (GitHub Pages)

```text
https://giorey.github.io/MenuYaWeb/?id={businessSlug}
```

Con número de mesa desde un QR de mesa:

```text
https://giorey.github.io/MenuYaWeb/?id={businessSlug}&mesa=4
```

Modo demostración interactivo (con 15 platillos para probar paginación):

```text
https://giorey.github.io/MenuYaWeb/?demo=1&mesa=4
```

## Características

- **Landing Page Single-Page en la raíz (`/`):** Cuando alguien entra sin `?id=` (por ejemplo desde Google Play o redes sociales), muestra una página de presentación modular (`landing.js` + `landing.css` + `assets/*.webp`) con los 3 pasos de uso, galería de 5 capturas reales con zoom, beneficios, botón **Probar menú demo** y enlace directo a **Google Play Store** (`com.giorey.menuya.qr`). Los clientes que escanean un QR (`?id=...`) van directo a la carta sin descargar los recursos de la landing.
- **Estilo Informal en temas Claro y Oscuro:** Renderiza el diseño Informal (fotos protagonistas, tarjetas suaves y botones rápidos) respetando el tema (**Claro** u **Oscuro**) y el **color de acento** configurados exclusivamente desde la aplicación Android MenúYa.
- **Ubicación del negocio con navegación en 1 clic:** Muestra la dirección física del establecimiento en la cabecera con un botón **Cómo llegar ↗** que abre directamente Google Maps/Waze/Apple Maps (ya sea desde el enlace guardado o generando búsqueda por dirección).
- **Carga asíncrona con "Cargar más":** Descarga los platillos desde Cloud Firestore en lotes progresivos (`orderBy` + `limit` + `startAfter`, 12 platillos por lote) sin requerir índices compuestos y con botón **Cargar más platillos** para cartas extensas.
- **Zoom interactivo en imágenes:** Lightbox a pantalla completa para ampliar fotos de platillos y logo (botones `+`/`−`/`1:1`, doble toque, pellizco táctil y arrastre).
- **Vista de detalle del platillo (Single):** Al tocar cualquier tarjeta se abre la ficha individual con foto ampliable, descripción completa, lista de **ingredientes**, cantidad y nota para cocina.
- **Carrito flotante con vaciado rápido:** Permite sumar/restar cantidades, agregar notas por producto y vaciar todo el carrito con un toque.
- **Autodetección de modalidad:** Detecta automáticamente si es **En mesa** (al leer `&mesa=`), **En sucursal** o **A domicilio**.
- **Dirección automática por GPS (calle, número y entre calles):** En envíos a domicilio obtiene coordenadas GPS, consulta de forma gratuita OpenStreetMap Nominatim + Overpass API para sugerir **calle, número, colonia y entre qué calles se encuentra**, y adjunta el enlace directo de **Google Maps** al pedido por WhatsApp.
- **Cero costos ($0) y cero anuncios:** HTML5 + CSS3 + JS Vanilla + Firebase JS SDK v10 por CDN.
- **Publicación Google Play / AdMob:** Incluye `privacy.html` (`https://giorey.github.io/MenuYaWeb/privacy.html`) para la Política de Privacidad obligatoria en Google Play Console y `app-ads.txt` (`https://giorey.github.io/MenuYaWeb/app-ads.txt`) listo para configurar tu Publisher ID de AdMob.

## Pruebas automatizadas

```bash
node --test web-tests/menu-viewer.test.mjs
```
