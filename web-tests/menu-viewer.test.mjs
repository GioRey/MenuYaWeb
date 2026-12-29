import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const INDEX_HTML_PATH = path.resolve(import.meta.dirname, "..", "index.html");
const indexHtml = fs.readFileSync(INDEX_HTML_PATH, "utf8");

/**
 * Extrae y evalúa el bloque de lógica pura directamente desde index.html
 * para probar exactamente el código que servirá GitHub Pages sin duplicación.
 */
function loadViewerLogic() {
  const startMarker = "/* === MENUYA_PURE_LOGIC_START === */";
  const endMarker = "/* === MENUYA_PURE_LOGIC_END === */";
  const startIdx = indexHtml.indexOf(startMarker);
  const endIdx = indexHtml.indexOf(endMarker);
  assert.ok(startIdx !== -1 && endIdx !== -1, "Debe existir el bloque de lógica pura en index.html");

  const code = indexHtml.slice(startIdx + startMarker.length, endIdx);
  const sandbox = { URLSearchParams, encodeURIComponent };
  vm.createContext(sandbox);
  vm.runInContext(
    `${code}
    globalThis.__exported = {
      parseMenuQueryParams,
      escapeHtml,
      resolveAccentPalette,
      formatCurrency,
      toWebpDataUri,
      filterAndGroupAvailableItems,
      calculateCartTotals,
      getDeliveryModeLabel,
      buildWhatsAppOrder
    };`,
    sandbox
  );
  return sandbox.__exported;
}

const viewer = loadViewerLogic();

test("index.html usa Firebase JS SDK v10 por CDN y está 100% libre de anuncios", () => {
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-app\.js/);
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-firestore\.js/);
  assert.doesNotMatch(indexHtml, /googlesyndication|adsbygoogle|pagead2|admob/i);
  assert.match(indexHtml, /body\[data-theme="ELEGANT"\]/);
  assert.match(indexHtml, /body\[data-theme="CLEAN"\]/);
  assert.match(indexHtml, /body\[data-theme="INFORMAL"\]/);
});

test("parseMenuQueryParams lee ?id=, &mesa=, &tema= y sanitiza caracteres inválidos", () => {
  const parsed = viewer.parseMenuQueryParams("?id=taqueria-el-sol&mesa=4&tema=elegant");
  assert.equal(parsed.businessId, "taqueria-el-sol");
  assert.equal(parsed.tableNumber, "4");
  assert.equal(parsed.themeOverride, "ELEGANT");
  assert.equal(parsed.isDemo, false);

  const sanitized = viewer.parseMenuQueryParams("?id=demo&mesa=<script>");
  assert.equal(sanitized.isDemo, true);
  assert.equal(sanitized.tableNumber, "");
});

test("escapeHtml neutraliza etiquetas HTML para prevenir XSS", () => {
  assert.equal(
    viewer.escapeHtml(`<img src=x onerror="alert('xss')">`),
    "&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;"
  );
});

test("resolveAccentPalette protege contraste sobre plantilla oscura ELEGANT", () => {
  const darkOnDark = viewer.resolveAccentPalette("#121212", "ELEGANT");
  assert.equal(darkOnDark.accent, "#D4AF37");

  const greenClean = viewer.resolveAccentPalette("#1B5E20", "CLEAN");
  assert.equal(greenClean.accent, "#1B5E20");
  assert.equal(greenClean.onAccent, "#FFFFFF");
});

test("toWebpDataUri normaliza Base64 puro y conserva Data URIs existentes", () => {
  assert.equal(viewer.toWebpDataUri("UklGRg=="), "data:image/webp;base64,UklGRg==");
  assert.equal(
    viewer.toWebpDataUri("data:image/webp;base64,UklGRg=="),
    "data:image/webp;base64,UklGRg=="
  );
  assert.equal(viewer.toWebpDataUri(null), "");
});

test("filterAndGroupAvailableItems oculta platillos agotados (isAvailable === false) y respeta sortOrder", () => {
  const categories = [
    { id: "cat-bebidas", name: "Bebidas", sortOrder: 1 },
    { id: "cat-tacos", name: "Tacos", sortOrder: 0 },
    { id: "cat-vacia", name: "Postres", sortOrder: 2 }
  ];
  const items = [
    { id: "1", categoryId: "cat-tacos", name: "Pastor", price: 85, isAvailable: true, tags: ["Picante"] },
    { id: "2", categoryId: "cat-tacos", name: "Carnitas", price: 90, isAvailable: false, tags: [] },
    { id: "3", categoryId: "cat-bebidas", name: "Horchata", price: 35, isAvailable: true, tags: [] },
    { id: "4", categoryId: "cat-vacia", name: "Flan", price: 50, isAvailable: false, tags: [] }
  ];

  const grouped = viewer.filterAndGroupAvailableItems(categories, items);
  assert.deepEqual(
    Array.from(grouped.map((g) => g.category.id)),
    ["cat-tacos", "cat-bebidas"]
  );
  assert.deepEqual(
    Array.from(grouped[0].items.map((i) => i.name)),
    ["Pastor"]
  );

  const searched = viewer.filterAndGroupAvailableItems(categories, items, "picante");
  assert.equal(searched.length, 1);
  assert.equal(searched[0].items[0].id, "1");
});

test("buildWhatsAppOrder formatea ticket con emojis, mesa, notas, subtotales y URL wa.me", () => {
  const { message, whatsappUrl } = viewer.buildWhatsAppOrder({
    businessName: "Taquería El Sol",
    whatsappNumber: "+52 (55) 1234-5678",
    currencySymbol: "$",
    items: [
      { name: "Tacos al Pastor", price: 85, quantity: 2, note: "sin cebolla" },
      { name: "Agua de Horchata", price: 35.5, quantity: 1, note: "" }
    ],
    deliveryMode: "LOCAL",
    tableNumber: "4",
    generalNote: "Salsa verde aparte"
  });

  assert.match(message, /Taquería El Sol/);
  assert.match(message, /Mesa: \*#4\*/);
  assert.match(message, /2x Tacos al Pastor — \$170/);
  assert.match(message, /sin cebolla/);
  assert.match(message, /1x Agua de Horchata — \$35\.50/);
  assert.match(message, /Salsa verde aparte/);
  assert.match(message, /Total estimado: \$205\.50/);
  assert.ok(whatsappUrl.startsWith("https://wa.me/525512345678?text="));
  assert.equal(decodeURIComponent(whatsappUrl.split("?text=")[1]), message);
});

test("buildWhatsAppOrder soporta modalidad A domicilio con dirección y omite mesa", () => {
  const { message } = viewer.buildWhatsAppOrder({
    businessName: "Bistró Sur",
    whatsappNumber: "525500001111",
    currencySymbol: "€",
    items: [{ name: "Pasta", price: 12, quantity: 1 }],
    deliveryMode: "DELIVERY",
    tableNumber: "9",
    deliveryAddress: "Av. Reforma 123"
  });

  assert.match(message, /A domicilio/);
  assert.match(message, /Av\. Reforma 123/);
  assert.doesNotMatch(message, /Mesa:/);
  assert.match(message, /€12/);
});
