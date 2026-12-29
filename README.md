# MenúYa Web — Visor de Cartas Digitales QR

Visor web estático **100% libre de anuncios** para **MenúYa: Crea tu Carta QR**, diseñado para hospedarse gratis ($0) en **GitHub Pages** o **Cloudflare Pages** leyendo directamente desde Cloud Firestore.

## Características
- **Autocontenido:** un único archivo `index.html` (HTML5 + CSS3 + JS Vanilla + Firebase JS SDK v10 por CDN).
- **URLs por negocio y mesa:**
  - Carta general: `https://giorey.github.io/MenuYaWeb/?id={businessSlug}`
  - Carta con número de mesa: `https://giorey.github.io/MenuYaWeb/?id={businessSlug}&mesa={numero}`
  - Demostración interactiva: `https://giorey.github.io/MenuYaWeb/?demo=1&mesa=4`
- **Plantillas dinámicas:** `ELEGANT`, `CLEAN` e `INFORMAL` con color de acento personalizable y cálculo automático de contraste.
- **Tiempo real sin agotados:** filtra automáticamente platillos con `isAvailable === false`.
- **Carrito flotante + WhatsApp:** notas por platillo, modalidades de pedido (`En mesa`, `Para llevar`, `A domicilio`) y botón directo hacia `https://wa.me/{whatsappNumber}?text=...`.

## Publicar en GitHub Pages
1. Entra a **Settings → Pages** en este repositorio (`GioRey/MenuYaWeb`).
2. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama **`main`** y carpeta **`/ (root)`** y guarda.
4. Tu visor quedará activo en `https://giorey.github.io/MenuYaWeb/`.

## Pruebas automatizadas
```bash
node --test web-tests/menu-viewer.test.mjs
```
