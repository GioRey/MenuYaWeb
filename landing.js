/**
 * Módulo de Landing Page Single-Page para MenúYa: Crea tu Carta QR.
 *
 * Se carga de forma diferida (`import("./landing.js")`) únicamente cuando el visitante
 * abre la raíz del sitio sin parámetro `?id=` ni `?demo=1`, manteniendo la carga de
 * cartas QR de restaurantes ultrarrápida y 100% libre de anuncios.
 */

/**
 * Configuración centralizada de textos, enlaces y capturas mostradas en la Landing Page.
 */
export const LANDING_CONFIG = {
  appName: "MenúYa",
  fullTitle: "MenúYa: Crea tu Carta QR",
  packageId: "com.giorey.menuya.qr",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.giorey.menuya.qr",
  demoMenuUrl: "?demo=1&mesa=4",
  privacyUrl: "./privacy.html",
  supportEmail: "g1iorey87@gmail.com",
  appIcon: "./assets/app_icon.webp",
  featureGraphic: "./assets/feature_graphic.webp",
  steps: [
    {
      number: "1",
      title: "Arma tu carta desde el celular",
      description:
        "Agrega categorías, fotos comprimidas automáticamente, precios, ingredientes y disponibilidad sin necesitar internet."
    },
    {
      number: "2",
      title: "Personaliza e imprime tus QRs",
      description:
        "Elige tema Claro u Oscuro con tu color de marca y exporta letreros QR generales o por mesa en PNG y PDF."
    },
    {
      number: "3",
      title: "Recibe pedidos por WhatsApp",
      description:
        "Tus clientes escanean el QR, ven una carta web sin anuncios y te envían su pedido ordenado con mesa o ubicación GPS."
    }
  ],
  screenshots: [
    {
      src: "./assets/01_editor_mi_carta.webp",
      title: "Mi Carta Offline",
      subtitle: "Agrega ingredientes y marca agotados en 1 toque"
    },
    {
      src: "./assets/02_diseno_claro.webp",
      title: "Tema Claro Informal",
      subtitle: "Personaliza el color de acento con vista previa"
    },
    {
      src: "./assets/03_diseno_oscuro.webp",
      title: "Elegante Modo Oscuro",
      subtitle: "Estilo vibrante para destacar cada fotografía"
    },
    {
      src: "./assets/04_centro_qr_imprimible.webp",
      title: "Centro QR Imprimible",
      subtitle: "Publica gratis y genera flyers PNG y PDF por mesa"
    },
    {
      src: "./assets/05_perfil_ubicacion_whatsapp.webp",
      title: "WhatsApp y Ubicación",
      subtitle: "Dirección navegable en 1 clic y pedidos directos"
    }
  ],
  features: [
    {
      icon: "✨",
      title: "Carta web 100% sin anuncios",
      description:
        "Tus comensales disfrutan un menú limpio, rápido y profesional sin publicidad que distraiga su pedido."
    },
    {
      icon: "💬",
      title: "Pedidos ordenados por WhatsApp",
      description:
        "Ticket automático con cantidades, subtotales, notas para cocina, número de mesa o dirección de entrega."
    },
    {
      icon: "📍",
      title: "Ubicación y mapa en 1 clic",
      description:
        "Muestra la dirección de tu negocio con botón Cómo llegar y recibe calle, entre calles y pin GPS en envíos a domicilio."
    },
    {
      icon: "🖨️",
      title: "Flyers QR listos para imprimir",
      description:
        "Genera QR general o códigos individuales por mesa (Mesa 1, Mesa 2...) y expórtalos en PNG o PDF multipágina."
    },
    {
      icon: "⚡",
      title: "Offline-First y carga progresiva",
      description:
        "Edita tu menú incluso sin señal en cocina y carga cartas extensas en la web de forma ágil con Cargar más."
    },
    {
      icon: "🎨",
      title: "Temas Claro y Oscuro a tu medida",
      description:
        "Controla el diseño y cualquier color de acento (#RRGGBB) exclusivamente desde tu app Android con vista previa en vivo."
    }
  ],
  audiences: [
    "🌮 Taquerías",
    "🍽️ Restaurantes",
    "☕ Cafeterías",
    "🍔 Food Trucks",
    "🍕 Pizzerías",
    "🍻 Bares",
    "🥐 Panaderías",
    "📦 Dark Kitchens"
  ]
};

/**
 * Escapa texto para evitar inyección HTML.
 *
 * @param {string} value Texto plano.
 * @returns {string} Texto seguro para interpolación HTML.
 */
function escapeLandingHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Genera el marcado completo de la Landing Page Single-Page de MenúYa.
 *
 * @param {typeof LANDING_CONFIG} [config=LANDING_CONFIG] Configuración de contenido.
 * @returns {string} HTML listo para inyectar en el contenedor principal.
 */
export function buildLandingHtml(config = LANDING_CONFIG) {
  const stepsHtml = config.steps
    .map(
      (step) => `
      <article class="lp-step-card">
        <div class="lp-step-num" aria-hidden="true">${escapeLandingHtml(step.number)}</div>
        <h3>${escapeLandingHtml(step.title)}</h3>
        <p>${escapeLandingHtml(step.description)}</p>
      </article>
    `
    )
    .join("");

  const screenshotsHtml = config.screenshots
    .map(
      (shot, idx) => `
      <figure class="lp-shot-card" data-landing-zoom="${idx}" role="button" tabindex="0" aria-label="Ampliar captura: ${escapeLandingHtml(shot.title)}">
        <img src="${escapeLandingHtml(shot.src)}" alt="${escapeLandingHtml(shot.title)} — ${escapeLandingHtml(shot.subtitle)}" loading="lazy" decoding="async" />
        <figcaption class="lp-shot-caption">
          <strong>${escapeLandingHtml(shot.title)}</strong>
          <span>${escapeLandingHtml(shot.subtitle)}</span>
        </figcaption>
      </figure>
    `
    )
    .join("");

  const featuresHtml = config.features
    .map(
      (feat) => `
      <article class="lp-feature-card">
        <div class="lp-feature-icon" aria-hidden="true">${feat.icon}</div>
        <h3>${escapeLandingHtml(feat.title)}</h3>
        <p>${escapeLandingHtml(feat.description)}</p>
      </article>
    `
    )
    .join("");

  const audiencesHtml = config.audiences
    .map((label) => `<span class="lp-audience-chip">${escapeLandingHtml(label)}</span>`)
    .join("");

  return `
    <div class="lp-wrap">
      <header class="lp-nav">
        <div class="lp-container lp-nav-inner">
          <a href="#inicio" class="lp-brand">
            <img src="${escapeLandingHtml(config.appIcon)}" alt="${escapeLandingHtml(config.appName)}" class="lp-brand-icon" />
            <span class="lp-brand-name">${escapeLandingHtml(config.appName)}</span>
          </a>

          <nav class="lp-nav-links" aria-label="Secciones de MenúYa">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#capturas">Capturas</a>
            <a href="#beneficios">Beneficios</a>
            <a href="#descargar">Descargar</a>
          </nav>

          <a href="${escapeLandingHtml(config.playStoreUrl)}" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-primary lp-btn-sm">
            <span>▶</span>
            <span>Google Play</span>
          </a>
        </div>
      </header>

      <section id="inicio" class="lp-hero">
        <div class="lp-container lp-hero-grid">
          <div>
            <span class="lp-pill">📱 App Android Gratis • Sin mensualidades</span>
            <h1>Crea tu <span>Carta Digital QR</span> y recibe pedidos por WhatsApp</h1>
            <p class="lp-hero-desc">
              Digitaliza el menú de tu restaurante en minutos desde tu teléfono. Genera códigos QR listos para imprimir por mesa y ofrece a tus clientes un visor web rápido y 100% libre de anuncios.
            </p>
            <div class="lp-cta-row">
              <a href="${escapeLandingHtml(config.playStoreUrl)}" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-primary">
                <span>▶</span>
                <span>Descargar en Google Play</span>
              </a>
              <a href="${escapeLandingHtml(config.demoMenuUrl)}" class="lp-btn lp-btn-secondary">
                <span>🍽️</span>
                <span>Probar menú demo</span>
              </a>
            </div>
            <div class="lp-trust-row">
              <span>✓ Sin suscripciones</span>
              <span>✓ Funciona sin internet</span>
              <span>✓ Visor web sin anuncios</span>
            </div>
          </div>

          <div class="lp-hero-media">
            <img
              src="${escapeLandingHtml(config.featureGraphic)}"
              alt="${escapeLandingHtml(config.fullTitle)} — Vista promocional"
              class="lp-feature-banner"
              id="landingHeroBanner"
            />
          </div>
        </div>
      </section>

      <section id="como-funciona" class="lp-section lp-section-alt">
        <div class="lp-container">
          <div class="lp-section-head">
            <h2>Tu carta QR lista en 3 simples pasos</h2>
            <p>Sin computadoras ni conocimientos técnicos. Todo se administra directamente desde tu teléfono Android.</p>
          </div>
          <div class="lp-steps-grid">${stepsHtml}</div>
        </div>
      </section>

      <section id="capturas" class="lp-section">
        <div class="lp-container">
          <div class="lp-section-head">
            <h2>Conoce la app por dentro</h2>
            <p>Toca cualquier captura para ampliarla y ver cómo gestionas tu carta, colores, ubicación y códigos QR.</p>
          </div>
          <div class="lp-shots-track">${screenshotsHtml}</div>
        </div>
      </section>

      <section id="beneficios" class="lp-section lp-section-alt">
        <div class="lp-container">
          <div class="lp-section-head">
            <h2>Todo lo que tu negocio necesita para vender más</h2>
            <p>Diseñada para la operación diaria en cocina, mostrador y envíos a domicilio.</p>
          </div>
          <div class="lp-features-grid">${featuresHtml}</div>
          <div class="lp-audience-chips" aria-label="Negocios ideales para MenúYa">
            ${audiencesHtml}
          </div>
        </div>
      </section>

      <section id="descargar" class="lp-section">
        <div class="lp-container">
          <div class="lp-download-box">
            <h2>Empieza hoy con tu carta QR profesional</h2>
            <p>
              Descarga <strong>${escapeLandingHtml(config.fullTitle)}</strong> en Android, publica tu menú en minutos y comparte tu enlace o códigos QR impresos con tus clientes.
            </p>
            <div class="lp-cta-row" style="justify-content: center; margin-bottom: 0;">
              <a href="${escapeLandingHtml(config.playStoreUrl)}" target="_blank" rel="noopener noreferrer" class="lp-btn lp-btn-white">
                <span>▶</span>
                <span>Descargar en Google Play</span>
              </a>
              <a href="${escapeLandingHtml(config.demoMenuUrl)}" class="lp-btn lp-btn-outline-white">
                <span>👀</span>
                <span>Ver carta de demostración</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer class="lp-footer">
        <div class="lp-container lp-footer-inner">
          <div>
            <strong>${escapeLandingHtml(config.fullTitle)}</strong> • <code>${escapeLandingHtml(config.packageId)}</code>
          </div>
          <div class="lp-footer-links">
            <a href="${escapeLandingHtml(config.demoMenuUrl)}">Carta Demo</a>
            <a href="${escapeLandingHtml(config.playStoreUrl)}" target="_blank" rel="noopener noreferrer">Google Play</a>
            <a href="${escapeLandingHtml(config.privacyUrl)}">Política de Privacidad</a>
            <a href="mailto:${escapeLandingHtml(config.supportEmail)}">Soporte</a>
          </div>
        </div>
      </footer>
    </div>
  `;
}

/**
 * Renderiza la Landing Page en [rootElement] y conecta las interacciones de zoom en las capturas.
 *
 * @param {HTMLElement} rootElement Contenedor raíz (`#appRoot`).
 * @param {{ onOpenImageZoom?: (src: string, caption: string) => void }} [options={}] Callbacks de UI.
 */
export function renderLandingPage(rootElement, { onOpenImageZoom } = {}) {
  document.title = `${LANDING_CONFIG.fullTitle} — Menú Digital y Pedidos por WhatsApp`;
  rootElement.innerHTML = buildLandingHtml(LANDING_CONFIG);

  if (typeof onOpenImageZoom === "function") {
    rootElement.querySelector("#landingHeroBanner")?.addEventListener("click", () => {
      onOpenImageZoom(LANDING_CONFIG.featureGraphic, LANDING_CONFIG.fullTitle);
    });

    rootElement.querySelectorAll("[data-landing-zoom]").forEach((card) => {
      const openShot = () => {
        const shot = LANDING_CONFIG.screenshots[Number(card.dataset.landingZoom)];
        if (shot) {
          onOpenImageZoom(shot.src, `${shot.title} — ${shot.subtitle}`);
        }
      };
      card.addEventListener("click", openShot);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openShot();
        }
      });
    });
  }
}
