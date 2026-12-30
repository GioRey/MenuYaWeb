import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

import { LANDING_CONFIG, buildLandingHtml } from "../landing.js";

const INDEX_HTML_PATH = path.resolve(import.meta.dirname, "..", "index.html");
const WEB_ROOT = path.resolve(import.meta.dirname, "..");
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
      resolveThemeMode,
      detectInitialDeliveryMode,
      buildGoogleMapsLocationUrl,
      resolveBusinessNavigationUrl,
      parseNominatimAddress,
      extractCrossStreetsFromOverpass,
      formatBetweenStreets,
      mergePaginatedItems,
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

test("index.html usa Firebase v10 con paginación, sin selector de colores para cliente y libre de anuncios", () => {
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-app\.js/);
  assert.match(indexHtml, /firebasejs\/10\.\d+\.\d+\/firebase-firestore\.js/);
  assert.match(indexHtml, /startAfter/);
  assert.match(indexHtml, /loadMoreBtn/);
  assert.doesNotMatch(indexHtml, /toggleCustomizerBtn|customizerPanel|customColorInput/);
  assert.doesNotMatch(indexHtml, /googlesyndication|adsbygoogle|pagead2|admob/i);
  assert.match(indexHtml, /id="zoomBackdrop"/);
  assert.match(indexHtml, /id="productBackdrop"/);
  assert.match(indexHtml, /id="clearCartBtn"/);
  assert.match(indexHtml, /id="businessLocationLink"/);
  assert.match(indexHtml, /nominatim\.openstreetmap\.org\/reverse/);
  assert.match(indexHtml, /overpass-api\.de\/api\/interpreter/);
});

test("parseMenuQueryParams lee ?id=, &mesa= y &modo= sin permitir overrides de tema", () => {
  const parsed = viewer.parseMenuQueryParams("?id=taqueria-el-sol&mesa=4&modo=domicilio");
  assert.equal(parsed.businessId, "taqueria-el-sol");
  assert.equal(parsed.tableNumber, "4");
  assert.equal(parsed.modeOverride, "DELIVERY");
  assert.equal(parsed.isDemo, false);
});

test("resolveThemeMode mapea temas de Android a Claro (LIGHT) y Oscuro (DARK)", () => {
  assert.equal(viewer.resolveThemeMode("INFORMAL"), "LIGHT");
  assert.equal(viewer.resolveThemeMode("CLEAN"), "LIGHT");
  assert.equal(viewer.resolveThemeMode("LIGHT"), "LIGHT");
  assert.equal(viewer.resolveThemeMode("ELEGANT"), "DARK");
  assert.equal(viewer.resolveThemeMode("DARK"), "DARK");
  assert.equal(viewer.resolveThemeMode(""), "LIGHT");
});

test("mergePaginatedItems combina lotes paginados sin duplicados por id", () => {
  const page1 = [
    { id: "1", name: "Agua de Horchata" },
    { id: "2", name: "Alambre" }
  ];
  const page2 = [
    { id: "2", name: "Alambre" },
    { id: "3", name: "Tacos al Pastor" }
  ];
  const merged = viewer.mergePaginatedItems(page1, page2);
  assert.deepEqual(
    Array.from(merged.map((i) => i.id)),
    ["1", "2", "3"]
  );
});

test("parseNominatimAddress extrae calle, número, colonia y ciudad", () => {
  const parsed = viewer.parseNominatimAddress({
    address: {
      road: "Av. Juárez",
      house_number: "245",
      suburb: "Centro",
      city: "Ciudad de México"
    }
  });
  assert.equal(parsed.street, "Av. Juárez");
  assert.equal(parsed.houseNumber, "245");
  assert.equal(parsed.streetLine, "Av. Juárez #245");
  assert.equal(parsed.formattedAddress, "Av. Juárez #245, Col. Centro, Ciudad de México");
});

test("extractCrossStreetsFromOverpass y formatBetweenStreets detectan entre calles excluyendo la principal", () => {
  const overpassPayload = {
    elements: [
      { tags: { name: "Av. Juarez" } }, // misma calle principal (sin acento)
      { tags: { name: "Calle Hidalgo" } },
      { tags: { name: "Calle Hidalgo" } }, // duplicada
      { tags: { name: "Calle Morelos" } },
      { tags: { name: "Calle Allende" } }
    ]
  };
  const cross = viewer.extractCrossStreetsFromOverpass(overpassPayload, "Av. Juárez");
  assert.deepEqual(Array.from(cross), ["Calle Hidalgo", "Calle Morelos"]);
  assert.equal(viewer.formatBetweenStreets(cross), "Entre Calle Hidalgo y Calle Morelos");
  assert.equal(viewer.formatBetweenStreets(["Calle Hidalgo"]), "Cerca de Calle Hidalgo");
  assert.equal(viewer.formatBetweenStreets([]), "");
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
});

test("buildWhatsAppOrder incluye calle, número, entre calles y ubicación GPS en envíos a domicilio", () => {
  const gpsUrl = viewer.buildGoogleMapsLocationUrl(19.432608, -99.133208);
  const { message, whatsappUrl } = viewer.buildWhatsAppOrder({
    businessName: "Taquería El Sol",
    whatsappNumber: "525512345678",
    currencySymbol: "$",
    items: [{ name: "Tacos al Pastor", price: 85, quantity: 2, note: "sin cebolla" }],
    deliveryMode: "DELIVERY",
    deliveryAddress: "Av. Juárez #245, Col. Centro",
    betweenStreets: "Entre Calle Hidalgo y Calle Morelos",
    locationUrl: gpsUrl
  });

  assert.match(message, /A domicilio/);
  assert.match(message, /Av\. Juárez #245, Col\. Centro/);
  assert.match(message, /Entre Calle Hidalgo y Calle Morelos/);
  assert.match(message, /https:\/\/maps\.google\.com\/\?q=19\.432608,-99\.133208/);
  assert.ok(whatsappUrl.startsWith("https://wa.me/525512345678?text="));
});

test("escapeHtml neutraliza XSS y resolveAccentPalette protege contraste en modo oscuro", () => {
  assert.equal(viewer.escapeHtml(`<script>alert(1)</script>`), "&lt;script&gt;alert(1)&lt;/script&gt;");
  assert.equal(viewer.resolveAccentPalette("#121212", "DARK").accent, "#FF7043");
  assert.equal(viewer.resolveAccentPalette("#26A69A", "DARK").accent, "#26A69A");
});

test("resolveBusinessNavigationUrl resuelve enlace directo, fallback por dirección y bloquea XSS", () => {
  assert.equal(
    viewer.resolveBusinessNavigationUrl("Av. Juárez #245", "https://maps.google.com/?q=19.43,-99.13"),
    "https://maps.google.com/?q=19.43,-99.13"
  );
  assert.equal(
    viewer.resolveBusinessNavigationUrl("Av. Juárez #245, Centro", ""),
    "https://www.google.com/maps/search/?api=1&query=Av.%20Ju%C3%A1rez%20%23245%2C%20Centro"
  );
  assert.equal(
    viewer.resolveBusinessNavigationUrl("", "javascript:alert(1)"),
    ""
  );
  assert.equal(viewer.resolveBusinessNavigationUrl("", ""), "");
});

test("landing.js genera la Landing Page single-page con enlaces válidos, 5 capturas existentes y sin anuncios", () => {
  const html = buildLandingHtml(LANDING_CONFIG);
  assert.match(html, /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.giorey\.menuya\.qr/);
  assert.match(html, /\?demo=1&amp;mesa=4/);
  assert.match(html, /\.\/privacy\.html/);
  assert.match(html, /mailto:g1iorey87@gmail\.com/);
  assert.doesNotMatch(html, /googlesyndication|adsbygoogle|pagead2|admob/i);
  assert.equal(LANDING_CONFIG.screenshots.length, 5);

  const assetPaths = [
    LANDING_CONFIG.appIcon,
    LANDING_CONFIG.featureGraphic,
    ...LANDING_CONFIG.screenshots.map((s) => s.src)
  ];
  for (const relPath of assetPaths) {
    const absPath = path.resolve(WEB_ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `El asset de la landing debe existir: ${relPath}`);
  }
});
