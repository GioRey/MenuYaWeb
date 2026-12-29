import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const INDEX_HTML_PATH = path.resolve(import.meta.dirname, "..", "index.html");
const indexHtml = fs.readFileSync(INDEX_HTML_PATH, "utf8");

/**
 * Extrae y evalúa el bloque de lógica pura directamente desde index.html.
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
      detectInitialDeliveryMode,
      buildGoogleMapsLocationUrl,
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

test("index.html usa Firebase JS SDK v10 por CDN, soporta zoom/detalle/colores y está libre de anuncios", () => {
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-app\.js/);
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-firestore\.js/);
  assert.doesNotMatch(indexHtml, /googlesyndication|adsbygoogle|pagead2|admob/i);
  assert.match(indexHtml, /id="zoomBackdrop"/);
  assert.match(indexHtml, /id="productBackdrop"/);
  assert.match(indexHtml, /id="clearCartBtn"/);
  assert.match(indexHtml, /navigator\.geolocation/);
});

test("parseMenuQueryParams lee ?id=, &mesa=, &tema= y &modo=", () => {
  const parsed = viewer.parseMenuQueryParams("?id=taqueria-el-sol&mesa=4&tema=elegant&modo=domicilio");
  assert.equal(parsed.businessId, "taqueria-el-sol");
  assert.equal(parsed.tableNumber, "4");
  assert.equal(parsed.themeOverride, "ELEGANT");
  assert.equal(parsed.modeOverride, "DELIVERY");
  assert.equal(parsed.isDemo, false);
});

test("detectInitialDeliveryMode identifica automáticamente En mesa, En sucursal o A domicilio", () => {
  const byQrTable = viewer.detectInitialDeliveryMode({
    tableNumber: "4",
    enabledModes: ["LOCAL", "PICKUP", "DELIVERY"]
  });
  assert.equal(byQrTable.mode, "LOCAL");
  assert.match(byQrTable.reason, /Mesa #4/);

  const withoutTable = viewer.detectInitialDeliveryMode({
    tableNumber: "",
    enabledModes: ["LOCAL", "PICKUP", "DELIVERY"]
  });
  assert.equal(withoutTable.mode, "PICKUP");

  const deliveryOnly = viewer.detectInitialDeliveryMode({
    tableNumber: "",
    enabledModes: ["DELIVERY"]
  });
  assert.equal(deliveryOnly.mode, "DELIVERY");

  const explicitOverride = viewer.detectInitialDeliveryMode({
    tableNumber: "",
    modeOverride: "DELIVERY",
    enabledModes: ["LOCAL", "PICKUP", "DELIVERY"]
  });
  assert.equal(explicitOverride.mode, "DELIVERY");
});

test("buildGoogleMapsLocationUrl construye enlace Google Maps válido y rechaza NaN", () => {
  assert.equal(
    viewer.buildGoogleMapsLocationUrl(19.4326077, -99.133208),
    "https://maps.google.com/?q=19.432608,-99.133208"
  );
  assert.equal(viewer.buildGoogleMapsLocationUrl("abc", 0), "");
});

test("filterAndGroupAvailableItems filtra agotados y busca también por ingredientes", () => {
  const categories = [{ id: "c1", name: "Tacos", sortOrder: 0 }];
  const items = [
    {
      id: "1",
      categoryId: "c1",
      name: "Tacos al Pastor",
      price: 85,
      isAvailable: true,
      tags: ["Picante"],
      ingredients: ["Carne al pastor", "Piña asada", "Cilantro"]
    },
    {
      id: "2",
      categoryId: "c1",
      name: "Agotado",
      price: 90,
      isAvailable: false,
      ingredients: ["Cilantro"]
    }
  ];

  const byIngredient = viewer.filterAndGroupAvailableItems(categories, items, "piña");
  assert.equal(byIngredient.length, 1);
  assert.deepEqual(Array.from(byIngredient[0].items.map((i) => i.id)), ["1"]);
});

test("buildWhatsAppOrder incluye ubicación GPS de Google Maps en entregas a domicilio", () => {
  const gpsUrl = viewer.buildGoogleMapsLocationUrl(19.432608, -99.133208);
  const { message, whatsappUrl } = viewer.buildWhatsAppOrder({
    businessName: "Taquería El Sol",
    whatsappNumber: "525512345678",
    currencySymbol: "$",
    items: [{ name: "Tacos al Pastor", price: 85, quantity: 2, note: "sin cebolla" }],
    deliveryMode: "DELIVERY",
    deliveryAddress: "Av. Reforma 123",
    locationUrl: gpsUrl
  });

  assert.match(message, /A domicilio/);
  assert.match(message, /Av\. Reforma 123/);
  assert.match(message, /https:\/\/maps\.google\.com\/\?q=19\.432608,-99\.133208/);
  assert.ok(whatsappUrl.startsWith("https://wa.me/525512345678?text="));
});

test("escapeHtml neutraliza XSS y resolveAccentPalette protege contraste", () => {
  assert.equal(viewer.escapeHtml(`<script>alert(1)</script>`), "&lt;script&gt;alert(1)&lt;/script&gt;");
  assert.equal(viewer.resolveAccentPalette("#121212", "ELEGANT").accent, "#D4AF37");
});
