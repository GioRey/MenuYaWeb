# MenúYa Web — Visor de Cartas Digitales QR

Visor web estático **100% libre de anuncios** para **MenúYa: Crea tu Carta QR**, diseñado para hospedarse gratis ($0) en **GitHub Pages** o **Cloudflare Pages** leyendo directamente desde Cloud Firestore.

## Características
- **Autocontenido:** un único archivo `index.html` (HTML5 + CSS3 + JS Vanilla + Firebase JS SDK v10 por CDN).
- **Vista Single del Producto + Ingredientes:** al tocar cualquier tarjeta se abre la ficha completa con fotografía grande, lista de ingredientes, cantidad y notas para cocina.
- **Zoom en Imágenes:** lightbox fullscreen con controles `+`/`−`/`1:1`, doble toque y gesto *pinch-to-zoom* táctil en fotos de platillos y logotipo.
- **Personalización de Colores y Estilo:** selector interactivo (`🎨 Colores`) con paleta libre y plantillas `Limpio`, `Elegante` e `Informal`.
- **Detección Automática de Modalidad:** identifica automáticamente si es **En mesa** (`?mesa=N`), **En sucursal** o **A domicilio** (`?modo=domicilio`).
- **Ubicación GPS en Pedidos a Domicilio:** solicita la ubicación del cliente (`Geolocation API`) y adjunta el enlace directo de **Google Maps** en el ticket de WhatsApp.
- **Carrito Flotante Completo:** opción para **vaciar el carrito por completo**, notas por platillo y envío directo a `https://wa.me/{whatsappNumber}?text=...`.

## Publicar en GitHub Pages
1. Entra a **Settings → Pages** en este repositorio (`GioRey/MenuYaWeb`).
2. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama **`main`** y carpeta **`/ (root)`** y guarda.
4. Tu visor quedará activo en `https://giorey.github.io/MenuYaWeb/`.

## Pruebas automatizadas
```bash
node --test web-tests/menu-viewer.test.mjs
```
