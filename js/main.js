
/*
 * TIREPOINT — MAIN ENGINE
 * Часть 1/4
 *
 * Импорты, DOM-инструменты, настройки,
 * шапка, навигация и цветовая тема.
 */

import { SITE_CONFIG } from "./config.js";
import { SERVICES_CONFIG } from "./services.js";
import { CONTENT_CONFIG } from "./content.js";


// ==================================================
// 1. ОСНОВНЫЕ DOM-ИНСТРУМЕНТЫ
// ==================================================

const $ = (selector, root = document) =>
  root.querySelector(selector);

const createElement = (tag, className = "", text = "") => {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined && text !== null) {
    element.textContent = String(text);
  }

  return element;
};

const appendText = (parent, tag, className, text) => {
  const element = createElement(tag, className, text);
  parent.append(element);
  return element;
};

const isEnabled = (item) =>
  Boolean(item) && item.enabled !== false;

const hasText = (value) =>
  typeof value === "string" && value.trim().length > 0;

const getImagePath = (value) =>
  hasText(value) ? value.trim() : "";

const getPhone = (value) =>
  typeof value === "string"
    ? value.replace(/[^\d+]/g, "")
    : "";

const getRoot = (selector) => {
  const element = $(selector);

  if (!element) {
    throw new Error(
      `TIREPOINT: Не найден контейнер ${selector}`
    );
  }

  return element;
};


// ==================================================
// 2. КОРНЕВЫЕ КОНТЕЙНЕРЫ
// ==================================================

const headerRoot = getRoot("#site-header");
const contentRoot = getRoot("#site-content");
const footerRoot = getRoot("#site-footer");
const overlayRoot = getRoot("#site-overlays");


// ==================================================
// 3. ОБЩИЕ ФУНКЦИИ СОЗДАНИЯ ЭЛЕМЕНТОВ
// ==================================================

function createSection(id, className = "") {
  const section = createElement("section", className);

  section.id = id;
  section.dataset.section = id;

  return section;
}

function createEyebrow(text) {
  return createElement("p", "section-eyebrow", text);
}

function createHeading(text, level = 2, className = "") {
  return createElement(
    `h${level}`,
    className,
    text
  );
}

function createButton(text, className, action) {
  const button = createElement(
    "button",
    className,
    text
  );

  button.type = "button";

  if (typeof action === "function") {
    button.addEventListener("click", action);
  }

  return button;
}

function createImage(src, alt, className = "") {
  if (!hasText(src)) {
    return null;
  }

  const image = createElement("img", className);

  image.src = getImagePath(src);
  image.alt = alt || "";
  image.loading = "lazy";
  image.decoding = "async";

  image.addEventListener(
    "error",
    () => image.remove(),
    { once: true }
  );

  return image;
}

function createPlaceholder(label = "Фотография") {
  const placeholder = createElement(
    "div",
    "media-placeholder"
  );

  placeholder.setAttribute("aria-label", label);
  placeholder.setAttribute("role", "img");

  appendText(
    placeholder,
    "span",
    "media-placeholder__label",
    label
  );

  return placeholder;
}

function createLink(text, href, className = "") {
  if (!hasText(href)) {
    return null;
  }

  const link = createElement("a", className, text);

  link.href = href;

  return link;
}

function addSectionIntro(
  section,
  eyebrow,
  title,
  description
) {
  const intro = createElement(
    "div",
    "section-intro"
  );

  if (hasText(eyebrow)) {
    intro.append(createEyebrow(eyebrow));
  }

  if (hasText(title)) {
    intro.append(createHeading(title));
  }

  if (hasText(description)) {
    appendText(
      intro,
      "p",
      "section-description",
      description
    );
  }

  section.append(intro);

  return intro;
}


// ==================================================
// 4. ПРИМЕНЕНИЕ НАСТРОЕК САЙТА
// ==================================================

function applySiteSettings() {
  const general = SITE_CONFIG.general || {};
  const theme = SITE_CONFIG.theme || {};
  const seo = SITE_CONFIG.seo || {};

  document.documentElement.lang =
    general.language || "ru";

  if (hasText(seo.title)) {
    document.title = seo.title;
  }

  const description = $(
    'meta[name="description"]'
  );

  if (description && hasText(seo.description)) {
    description.content = seo.description;
  }

  const themeColor = $(
    'meta[name="theme-color"]'
  );

  if (themeColor && hasText(theme.graphite)) {
    themeColor.content = theme.graphite;
  }

  const defaultTheme =
    theme.defaultMode === "light"
      ? "light"
      : "dark";

  document.documentElement.dataset.theme =
    defaultTheme;

  document.documentElement.style.setProperty(
    "--color-graphite",
    theme.graphite || "#202326"
  );

  document.documentElement.style.setProperty(
    "--color-ash",
    theme.ash || "#55585A"
  );

  document.documentElement.style.setProperty(
    "--color-orange",
    theme.orange || "#F47B20"
  );

  document.documentElement.style.setProperty(
    "--color-warm-white",
    theme.warmWhite || "#F5F4F0"
  );
}


// ==================================================
// 5. ШАПКА И НАВИГАЦИЯ
// ==================================================

function renderHeader() {
  const navigation =
    SITE_CONFIG.navigation || {};

  const general =
    SITE_CONFIG.general || {};

  const theme =
    SITE_CONFIG.theme || {};

  const header = createElement(
    "header",
    "site-header"
  );

  header.id = "header";

  const inner = createElement(
    "div",
    "header-inner"
  );

  const logo = createElement(
    "a",
    "site-logo",
    general.name || "TIREPOINT"
  );

  logo.href = "#top";
  logo.setAttribute(
    "aria-label",
    "На главную"
  );

  inner.append(logo);

  if (navigation.enabled !== false) {
    const nav = createElement(
      "nav",
      "main-navigation"
    );

    nav.id = "main-navigation";

    nav.setAttribute(
      "aria-label",
      "Основная навигация"
    );

    const navList = createElement(
      "ul",
      "navigation-list"
    );

    (navigation.items || [])
      .filter(isEnabled)
      .forEach((item) => {
        if (!hasText(item.target)) return;

        const li = createElement(
          "li",
          "navigation-item"
        );

        const link = createLink(
          item.label,
          item.target,
          "navigation-link"
        );

        if (!link) return;

        link.addEventListener(
          "click",
          closeMobileMenu
        );

        li.append(link);
        navList.append(li);
      });

    nav.append(navList);
    inner.append(nav);
  }

  const controls = createElement(
    "div",
    "header-controls"
  );

  if (theme.allowThemeSwitch !== false) {
    const themeButton = createButton(
      "Сменить тему",
      "theme-toggle",
      toggleTheme
    );

    themeButton.setAttribute(
      "aria-label",
      "Переключить цветовую тему"
    );

    themeButton.setAttribute(
      "aria-pressed",
      "false"
    );

    controls.append(themeButton);
  }

  const menuButton = createButton(
    "Меню",
    "menu-toggle",
    toggleMobileMenu
  );

  menuButton.setAttribute(
    "aria-controls",
    "main-navigation"
  );

  menuButton.setAttribute(
    "aria-expanded",
    "false"
  );

  menuButton.setAttribute(
    "aria-label",
    "Открыть меню"
  );

  controls.append(menuButton);
  inner.append(controls);

  header.append(inner);
  headerRoot.append(header);

  // Закрытие меню при нажатии за его пределами.
  document.addEventListener("click", (event) => {
    if (
      header.classList.contains("menu-open") &&
      !header.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });

  // Закрытие меню клавишей Escape.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
      closeLightbox();
    }
  });
}


// ==================================================
// 6. МОБИЛЬНОЕ МЕНЮ
// ==================================================

function toggleMobileMenu() {
  const header = $(".site-header");

  if (!header) return;

  const button = $(".menu-toggle", header);

  const isOpen =
    header.classList.toggle("menu-open");

  button?.setAttribute(
    "aria-expanded",
    String(isOpen)
  );

  button?.setAttribute(
    "aria-label",
    isOpen ? "Закрыть меню" : "Открыть меню"
  );
}

function closeMobileMenu() {
  const header = $(".site-header");

  if (!header) return;

  header.classList.remove("menu-open");

  $(".menu-toggle", header)?.setAttribute(
    "aria-expanded",
    "false"
  );

  $(".menu-toggle", header)?.setAttribute(
    "aria-label",
    "Открыть меню"
  );
}


// ==================================================
// 7. ПЕРЕКЛЮЧЕНИЕ ЦВЕТОВОЙ ТЕМЫ
// ==================================================

function toggleTheme() {
  const root = document.documentElement;

  const nextTheme =
    root.dataset.theme === "dark"
      ? "light"
      : "dark";

  root.dataset.theme = nextTheme;

  const button = $(".theme-toggle");

  if (button) {
    button.setAttribute(
      "aria-pressed",
      String(nextTheme === "light")
    );
  }

  const themeColor = $(
    'meta[name="theme-color"]'
  );

  if (themeColor) {
    themeColor.content =
      nextTheme === "dark"
        ? SITE_CONFIG.theme.graphite
        : SITE_CONFIG.theme.warmWhite;
  }
}

// ==================================================
// 8. ПЕРВЫЙ ЭКРАН — HERO
// ==================================================

function renderHero() {
  const config = SITE_CONFIG.hero || {};

  if (!isEnabled(config)) return;

  const section = createSection(
    "top",
    "hero-section"
  );

  const container = createElement(
    "div",
    "hero-container"
  );

  const content = createElement(
    "div",
    "hero-content"
  );

  if (Array.isArray(config.titleParts)) {
    const title = createElement(
      "h1",
      "hero-title"
    );

    config.titleParts.forEach((part) => {
      if (typeof part === "string") {
        title.append(
          document.createTextNode(part)
        );
        return;
      }

      if (part && typeof part === "object") {
        const span = createElement(
          "span",
          "hero-title__accent",
          part.accent || part.text || ""
        );

        title.append(span);
      }
    });

    content.append(title);
  } else if (hasText(config.title)) {
    content.append(
      createHeading(
        config.title,
        1,
        "hero-title"
      )
    );
  }

  if (hasText(config.subtitle)) {
    appendText(
      content,
      "p",
      "hero-subtitle",
      config.subtitle
    );
  }

  if (Array.isArray(config.points)) {
    const points = createElement(
      "div",
      "hero-points"
    );

    config.points
      .filter(isEnabled)
      .forEach((item, index) => {
        const point = createElement(
          "article",
          "hero-point"
        );

        appendText(
          point,
          "span",
          "hero-point__number",
          String(index + 1).padStart(2, "0")
        );

        const pointContent = createElement(
          "div",
          "hero-point__content"
        );

        if (hasText(item.title)) {
          appendText(
            pointContent,
            "h3",
            "hero-point__title",
            item.title
          );
        }

        if (hasText(item.description)) {
          appendText(
            pointContent,
            "p",
            "hero-point__description",
            item.description
          );
        }

        point.append(pointContent);
        points.append(point);
      });

    content.append(points);
  }

  const actions = createElement(
    "div",
    "hero-actions"
  );

  if (hasText(config.cta)) {
    const button = createLink(
      config.cta,
      config.target || "#services",
      "button button-primary"
    );

    if (button) {
      actions.append(button);
    }
  }

  content.append(actions);

  const visual = createElement(
    "div",
    "hero-visual"
  );

  const image = createImage(
    config.image,
    config.imageAlt || "Автомобиль",
    "hero-image"
  );

  if (image) {
    visual.append(image);
  } else {
    visual.append(
      createPlaceholder("Автомобильное фото")
    );
  }

  container.append(content, visual);
  section.append(container);

  contentRoot.append(section);
}


// ==================================================
// 9. ФИРМЕННАЯ ЛЕНТА TIREPOINT
// ==================================================

function renderTicker() {
  const config = SITE_CONFIG.ticker || {};

  if (!isEnabled(config)) return;

  const repetitions = Math.max(
    2,
    Math.min(
      12,
      Number(config.repetitions) || 8
    )
  );

  const section = createElement(
    "div",
    "ticker-section"
  );

  section.setAttribute(
    "aria-label",
    "TIREPOINT"
  );

  const track = createElement(
    "div",
    "ticker-track"
  );

  const group = createElement(
    "div",
    "ticker-group"
  );

  const text = config.text || "TIREPOINT";
  const separator = config.separator || "•";

  for (let i = 0; i < repetitions; i += 1) {
    const item = createElement(
      "span",
      "ticker-item"
    );

    appendText(
      item,
      "span",
      "ticker-item__text",
      text
    );

    appendText(
      item,
      "span",
      "ticker-item__separator",
      separator
    );

    group.append(item);
  }

  const duplicate = group.cloneNode(true);

  duplicate.setAttribute("aria-hidden", "true");

  track.append(group, duplicate);
  section.append(track);

  const speed = Math.max(
    10,
    Math.min(120, Number(config.speed) || 35)
  );

  section.style.setProperty(
    "--ticker-duration",
    `${speed}s`
  );

  if (config.direction === "right") {
    section.classList.add("ticker-reverse");
  }

  contentRoot.append(section);
}


// ==================================================
// 10. БЛОК УСЛУГ
// ==================================================

function renderServices() {
  const config = SERVICES_CONFIG.section || {};

  if (!isEnabled(config)) return;

  const items = (SERVICES_CONFIG.items || [])
    .filter(isEnabled);

  if (!items.length) return;

  const section = createSection(
    "services",
    "services-section"
  );

  addSectionIntro(
    section,
    config.eyebrow,
    config.title,
    config.description
  );

  const grid = createElement(
    "div",
    "services-grid"
  );

  const layout = config.layout || "1-2-1";

  grid.dataset.layout = layout;

  items.forEach((item, index) => {
    const card = createElement(
      "article",
      "service-card"
    );

    card.dataset.serviceId =
      item.id || `service-${index + 1}`;

    if (hasText(item.size)) {
      card.dataset.size = item.size;
    }

    const button = createElement(
      "button",
      "service-card__button"
    );

    button.type = "button";

    button.setAttribute(
      "aria-pressed",
      "false"
    );

    button.setAttribute(
      "aria-label",
      `Выбрать услугу: ${item.title || "Услуга"}`
    );

    const imageWrapper = createElement(
      "div",
      "service-card__media"
    );

    const image = createImage(
      item.image,
      item.imageAlt || item.title || "Услуга",
      "service-card__image"
    );

    if (image) {
      imageWrapper.append(image);
    } else {
      imageWrapper.append(
        createPlaceholder("Фото услуги")
      );
    }

    const body = createElement(
      "div",
      "service-card__body"
    );

    const meta = createElement(
      "div",
      "service-card__meta"
    );

    if (hasText(item.label)) {
      appendText(
        meta,
        "span",
        "service-card__label",
        item.label
      );
    }

    if (hasText(item.icon)) {
      appendText(
        meta,
        "span",
        "service-card__icon",
        item.icon
      );
    }

    body.append(meta);

    if (hasText(item.title)) {
      appendText(
        body,
        "h3",
        "service-card__title",
        item.title
      );
    }

    if (hasText(item.description)) {
      appendText(
        body,
        "p",
        "service-card__description",
        item.description
      );
    }

    if (hasText(item.price)) {
      appendText(
        body,
        "span",
        "service-card__price",
        item.price
      );
    }

    const indicator = createElement(
      "span",
      "service-card__indicator"
    );

    indicator.setAttribute(
      "aria-hidden",
      "true"
    );

    button.append(
      imageWrapper,
      body,
      indicator
    );

    card.append(button);

    button.addEventListener("click", () => {
      selectServiceCard(card, grid);
    });

    grid.append(card);
  });

  section.append(grid);
  contentRoot.append(section);

  enableServiceCardMotion(grid);
}


// ==================================================
// 11. ВЫБОР КАРТОЧКИ УСЛУГИ
// ==================================================

function selectServiceCard(card, grid) {
  const wasSelected =
    card.classList.contains("is-selected");

  grid.querySelectorAll(
    ".service-card.is-selected"
  ).forEach((selected) => {
    selected.classList.remove("is-selected");

    const button = $(
      ".service-card__button",
      selected
    );

    button?.setAttribute(
      "aria-pressed",
      "false"
    );
  });

  if (wasSelected) return;

  card.classList.add("is-selected");

  const button = $(
    ".service-card__button",
    card
  );

  button?.setAttribute(
    "aria-pressed",
    "true"
  );
}


// ==================================================
// 12. ДВИЖЕНИЕ КАРТОЧЕК ЗА КУРСОРОМ И ПАЛЬЦЕМ
// ==================================================

function enableServiceCardMotion(grid) {
  const cards = grid.querySelectorAll(
    ".service-card"
  );

  cards.forEach((card) => {
    const button = $(
      ".service-card__button",
      card
    );

    if (!button) return;

    let pointerActive = false;

    const resetMotion = () => {
      pointerActive = false;

      card.style.removeProperty("--card-rotate-x");
      card.style.removeProperty("--card-rotate-y");
      card.style.removeProperty("--card-pointer-x");
      card.style.removeProperty("--card-pointer-y");
    };

    button.addEventListener(
      "pointerdown",
      () => {
        pointerActive = true;
        card.classList.add("is-pressed");
      }
    );

    button.addEventListener(
      "pointermove",
      (event) => {
        if (!pointerActive) return;

        const rect = card.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const x =
          (event.clientX - rect.left) / rect.width;

        const y =
          (event.clientY - rect.top) / rect.height;

        const rotateY = (x - 0.5) * 5;
        const rotateX = (0.5 - y) * 5;

        card.style.setProperty(
          "--card-rotate-x",
          `${rotateX}deg`
        );

        card.style.setProperty(
          "--card-rotate-y",
          `${rotateY}deg`
        );

        card.style.setProperty(
          "--card-pointer-x",
          `${x * 100}%`
        );

        card.style.setProperty(
          "--card-pointer-y",
          `${y * 100}%`
        );
      }
    );

    button.addEventListener(
      "pointerup",
      () => {
        pointerActive = false;
        card.classList.remove("is-pressed");
      }
    );

    button.addEventListener(
      "pointercancel",
      () => {
        resetMotion();
        card.classList.remove("is-pressed");
      }
    );

    button.addEventListener(
      "pointerleave",
      () => {
        resetMotion();
        card.classList.remove("is-pressed");
      }
    );

    button.addEventListener(
      "blur",
      resetMotion
    );
  });
}

// ==================================================
// 13. БЛОК «О КОМПАНИИ»
// ==================================================

function renderAbout() {
  const config = SITE_CONFIG.about || {};

  if (!isEnabled(config)) return;

  const section = createSection(
    "about",
    "about-section"
  );

  const container = createElement(
    "div",
    "about-container"
  );

  const content = createElement(
    "div",
    "about-content"
  );

  if (hasText(config.eyebrow)) {
    content.append(
      createEyebrow(config.eyebrow)
    );
  }

  if (hasText(config.title)) {
    content.append(
      createHeading(
        config.title,
        2,
        "about-title"
      )
    );
  }

  if (hasText(config.description)) {
    appendText(
      content,
      "p",
      "about-description",
      config.description
    );
  }

  if (hasText(config.accentText)) {
    appendText(
      content,
      "p",
      "about-accent",
      config.accentText
    );
  }

  const visual = createElement(
    "div",
    "about-visual"
  );

  const image = createImage(
    config.image,
    config.imageAlt || "Автомобиль",
    "about-image"
  );

  if (image) {
    visual.append(image);
  } else {
    visual.append(
      createPlaceholder("Дополнительное фото")
    );
  }

  container.append(content, visual);
  section.append(container);

  contentRoot.append(section);
}


// ==================================================
// 14. ГАЛЕРЕЯ — ПОДГОТОВКА
// ==================================================

let galleryState = null;
let lightboxState = null;

function renderGallery() {
  const config = CONTENT_CONFIG.gallery || {};

  if (!isEnabled(config)) return;

  const section = createSection(
    "gallery",
    "gallery-section"
  );

  addSectionIntro(
    section,
    config.eyebrow,
    config.title,
    config.description
  );

  const validItems = (config.items || [])
    .filter(isEnabled)
    .filter((item) => hasText(item.image));

  if (!validItems.length) {
    const empty = config.emptyState || {};

    if (isEnabled(empty)) {
      const emptyState = createElement(
        "div",
        "gallery-empty"
      );

      if (hasText(empty.eyebrow)) {
        emptyState.append(
          createEyebrow(empty.eyebrow)
        );
      }

      if (hasText(empty.title)) {
        appendText(
          emptyState,
          "h3",
          "gallery-empty__title",
          empty.title
        );
      }

      if (hasText(empty.description)) {
        appendText(
          emptyState,
          "p",
          "gallery-empty__description",
          empty.description
        );
      }

      section.append(emptyState);
    }

    contentRoot.append(section);
    return;
  }

  const viewport = createElement(
    "div",
    "gallery-viewport"
  );

  viewport.setAttribute(
    "aria-label",
    "Галерея фотографий"
  );

  const track = createElement(
    "div",
    "gallery-track"
  );

  const originalCards = [];

  validItems.forEach((item, index) => {
    const card = createGalleryCard(item, index);

    originalCards.push(card);
    track.append(card);
  });

  // Дублируем набор для бесшовного цикла.
  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);

    clone.dataset.galleryClone = "true";

    const cloneButton = $(
      ".gallery-card__button",
      clone
    );

    cloneButton?.setAttribute(
      "tabindex",
      "-1"
    );

    track.append(clone);
  });

  viewport.append(track);

  const frame = createElement(
    "div",
    "gallery-device-frame"
  );

  frame.append(viewport);
  section.append(frame);

  contentRoot.append(section);

  initializeGallery(
    viewport,
    track,
    originalCards.length,
    config
  );
}


// ==================================================
// 15. СОЗДАНИЕ КАРТОЧКИ ГАЛЕРЕИ
// ==================================================

function createGalleryCard(item, index) {
  const card = createElement(
    "article",
    "gallery-card"
  );

  const button = createElement(
    "button",
    "gallery-card__button"
  );

  button.type = "button";

  button.setAttribute(
    "aria-label",
    item.caption
      ? `Открыть фотографию: ${item.caption}`
      : `Открыть фотографию ${index + 1}`
  );

  const image = createImage(
    item.image,
    item.alt || item.caption || "Фотография",
    "gallery-card__image"
  );

  if (image) {
    image.loading = "lazy";
    button.append(image);
  }

  if (hasText(item.caption)) {
    appendText(
      button,
      "span",
      "gallery-card__caption",
      item.caption
    );
  }

  button.addEventListener("click", () => {
    if (
      galleryState &&
      galleryState.dragged
    ) {
      return;
    }

    if (
      CONTENT_CONFIG.gallery.lightbox !== false
    ) {
      openLightbox(item);
    }
  });

  card.append(button);

  return card;
}


// ==================================================
// 16. БЕСКОНЕЧНОЕ ДВИЖЕНИЕ ГАЛЕРЕИ
// ==================================================

function initializeGallery(
  viewport,
  track,
  originalCount,
  config
) {
  const autoplay = config.autoplay !== false;

  const speed = Math.max(
    10,
    Math.min(120, Number(config.speed) || 35)
  );

  galleryState = {
    viewport,
    track,
    originalCount,
    position: 0,
    direction: config.direction === "right" ? 1 : -1,
    speed: 1000 / speed,
    autoplay,
    paused: false,
    dragged: false,
    pointerDown: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    frame: 0,
    cycleWidth: 0,
    animationId: 0
  };

  const state = galleryState;

  const measure = () => {
    const firstClone = track.children[originalCount];

    if (!firstClone) return;

    state.cycleWidth = firstClone.offsetLeft -
      track.children[0].offsetLeft;

    if (!state.cycleWidth) {
      state.cycleWidth = track.scrollWidth / 2;
    }

    state.position = wrapGalleryPosition(
      state.position,
      state.cycleWidth
    );

    renderGalleryPosition();
  };

  state.measure = measure;

  state.render = renderGalleryPosition;

  function tick(timestamp) {
    if (!galleryState) return;

    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    const delta = Math.min(
      40,
      timestamp - state.lastTime
    );

    state.lastTime = timestamp;

    if (
      state.autoplay &&
      !state.paused &&
      !state.pointerDown &&
      !lightboxState &&
      state.cycleWidth > 0
    ) {
      state.position +=
        state.direction *
        state.speed *
        delta;

      state.position = wrapGalleryPosition(
        state.position,
        state.cycleWidth
      );

      renderGalleryPosition();
    }

    state.animationId =
      requestAnimationFrame(tick);
  }

  measure();

  state.resizeObserver = new ResizeObserver(() => {
    measure();
  });

  state.resizeObserver.observe(viewport);

  state.animationId =
    requestAnimationFrame(tick);

  if (config.dragToChangeDirection !== false) {
    enableGalleryDrag(viewport);
  }
}

function wrapGalleryPosition(position, width) {
  if (!width || width <= 0) return 0;

  return ((position % width) + width) % width;
}

function renderGalleryPosition() {
  if (!galleryState) return;

  galleryState.track.style.transform =
    `translate3d(${-galleryState.position}px, 0, 0)`;
}


// ==================================================
// 17. ПЕРЕТАСКИВАНИЕ И СМЕНА НАПРАВЛЕНИЯ
// ==================================================

function enableGalleryDrag(viewport) {
  const state = galleryState;

  if (!state) return;

  viewport.style.touchAction = "pan-y";

  viewport.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 && event.pointerType === "mouse") {
        return;
      }

      state.pointerDown = true;
      state.dragged = false;
      state.startX = event.clientX;
      state.lastX = event.clientX;
      state.startPosition = state.position;

      viewport.classList.add("is-dragging");

      viewport.setPointerCapture(event.pointerId);
    }
  );

  viewport.addEventListener(
    "pointermove",
    (event) => {
      if (!state.pointerDown) return;

      const delta = event.clientX - state.startX;

      if (Math.abs(delta) > 7) {
        state.dragged = true;
      }

      if (state.dragged) {
        state.position =
          state.startPosition - delta;

        state.position = wrapGalleryPosition(
          state.position,
          state.cycleWidth
        );

        state.direction = delta > 0 ? 1 : -1;

        renderGalleryPosition();
      }

      state.lastX = event.clientX;
    }
  );

  const finishDrag = () => {
    if (!state.pointerDown) return;

    state.pointerDown = false;

    viewport.classList.remove("is-dragging");

    if (state.dragged) {
      state.suppressClick = true;

      window.setTimeout(() => {
        state.suppressClick = false;
      }, 120);

      window.setTimeout(() => {
        state.dragged = false;
      }, 180);
    }
  };

  viewport.addEventListener(
    "pointerup",
    finishDrag
  );

  viewport.addEventListener(
    "pointercancel",
    finishDrag
  );

  viewport.addEventListener(
    "lostpointercapture",
    finishDrag
  );

  viewport.addEventListener(
    "click",
    (event) => {
      if (state.suppressClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true
  );
}


// ==================================================
// 18. ПОЛНОЭКРАННЫЙ ПРОСМОТР ФОТО
// ==================================================

function openLightbox(item) {
  if (!item || !hasText(item.image)) return;

  if (lightboxState) return;

  const previousFocus = document.activeElement;

  const overlay = createElement(
    "div",
    "lightbox"
  );

  overlay.setAttribute(
    "role",
    "dialog"
  );

  overlay.setAttribute(
    "aria-modal",
    "true"
  );

  overlay.setAttribute(
    "aria-label",
    "Просмотр фотографии"
  );

  const image = createImage(
    item.image,
    item.alt || item.caption || "Фотография",
    "lightbox__image"
  );

  if (!image) return;

  image.loading = "eager";

  const closeButton = createButton(
    "Закрыть",
    "lightbox__close",
    closeLightbox
  );

  closeButton.setAttribute(
    "aria-label",
    "Закрыть просмотр фотографии"
  );

  const content = createElement(
    "div",
    "lightbox__content"
  );

  content.append(image);

  if (hasText(item.caption)) {
    appendText(
      content,
      "p",
      "lightbox__caption",
      item.caption
    );
  }

  overlay.append(closeButton, content);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeLightbox();
    }
  });

  overlayRoot.append(overlay);

  lightboxState = {
    overlay,
    previousFocus
  };

  document.body.classList.add("lightbox-open");

  closeButton.focus();

  overlay.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;

    const focusable = overlay.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (
      event.shiftKey &&
      document.activeElement === first
    ) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {
      event.preventDefault();
      first.focus();
    }
  });
}


// ==================================================
// 19. ЗАКРЫТИЕ ПОЛНОЭКРАННОГО ПРОСМОТРА
// ==================================================

function closeLightbox() {
  if (!lightboxState) return;

  const state = lightboxState;

  state.overlay.remove();

  lightboxState = null;

  document.body.classList.remove("lightbox-open");

  if (
    state.previousFocus &&
    typeof state.previousFocus.focus === "function"
  ) {
    state.previousFocus.focus();
  }
}


// ==================================================
// 20. БЛОК ПРЕИМУЩЕСТВ
// ==================================================

function renderAdvantages() {
  const config = SITE_CONFIG.advantages || {};

  if (!isEnabled(config)) return;

  const items = (config.items || [])
    .filter(isEnabled);

  if (!items.length) return;

  const section = createSection(
    "advantages",
    "advantages-section"
  );

  addSectionIntro(
    section,
    config.eyebrow,
    config.title,
    config.description
  );

  const grid = createElement(
    "div",
    "advantages-grid"
  );

  items.forEach((item, index) => {
    const card = createElement(
      "article",
      "advantage-card"
    );

    appendText(
      card,
      "span",
      "advantage-card__number",
      String(index + 1).padStart(2, "0")
    );

    if (hasText(item.icon)) {
      appendText(
        card,
        "span",
        "advantage-card__icon",
        item.icon
      );
    }

    if (hasText(item.title)) {
      appendText(
        card,
        "h3",
        "advantage-card__title",
        item.title
      );
    }

    if (hasText(item.description)) {
      appendText(
        card,
        "p",
        "advantage-card__description",
        item.description
      );
    }

    grid.append(card);
  });

  section.append(grid);
  contentRoot.append(section);
}


// ==================================================
// 21. ДОПОЛНИТЕЛЬНЫЕ БЛОКИ ИЗ CONTENT_CONFIG
// ==================================================

function renderCustomBlocks() {
  const config = CONTENT_CONFIG.customBlocks || {};

  if (!isEnabled(config)) return;

  const blocks = (config.items || [])
    .filter(isEnabled);

  blocks.forEach((item, index) => {
    const id = hasText(item.id)
      ? item.id
      : `custom-block-${index + 1}`;

    // Не допускаем дублирование ID.
    if (document.getElementById(id)) return;

    let section = null;

    if (item.type === "text") {
      section = renderTextBlock(item, id);
    }

    if (item.type === "text-image") {
      section = renderTextImageBlock(item, id);
    }

    if (item.type === "image-grid") {
      section = renderImageGridBlock(item, id);
    }

    if (section) {
      contentRoot.append(section);
    }
  });
}


// ==================================================
// 22. ДОПОЛНИТЕЛЬНЫЙ БЛОК — ТЕКСТ
// ==================================================

function renderTextBlock(item, id) {
  const section = createSection(
    id,
    "custom-section custom-text-section"
  );

  const content = createElement(
    "div",
    "custom-text-content"
  );

  if (hasText(item.eyebrow)) {
    content.append(
      createEyebrow(item.eyebrow)
    );
  }

  if (hasText(item.title)) {
    content.append(
      createHeading(item.title)
    );
  }

  if (hasText(item.text)) {
    appendText(
      content,
      "p",
      "custom-text-description",
      item.text
    );
  }

  if (hasText(item.accentText)) {
    appendText(
      content,
      "p",
      "custom-text-accent",
      item.accentText
    );
  }

  section.append(content);

  return section;
}


// ==================================================
// 23. ДОПОЛНИТЕЛЬНЫЙ БЛОК — ТЕКСТ + ФОТО
// ==================================================

function renderTextImageBlock(item, id) {
  const section = createSection(
    id,
    "custom-section custom-text-image-section"
  );

  if (item.imagePosition === "left") {
    section.classList.add(
      "custom-image-left"
    );
  } else {
    section.classList.add(
      "custom-image-right"
    );
  }

  const content = createElement(
    "div",
    "custom-text-image-content"
  );

  if (hasText(item.eyebrow)) {
    content.append(
      createEyebrow(item.eyebrow)
    );
  }

  if (hasText(item.title)) {
    content.append(
      createHeading(item.title)
    );
  }

  if (hasText(item.text)) {
    appendText(
      content,
      "p",
      "custom-text-image-description",
      item.text
    );
  }

  if (hasText(item.accentText)) {
    appendText(
      content,
      "p",
      "custom-text-image-accent",
      item.accentText
    );
  }

  const visual = createElement(
    "div",
    "custom-text-image-visual"
  );

  const image = createImage(
    item.image,
    item.imageAlt || item.title || "Фотография",
    "custom-text-image-photo"
  );

  if (image) {
    visual.append(image);
  } else {
    visual.append(
      createPlaceholder("Фотография блока")
    );
  }

  section.append(content, visual);

  return section;
}


// ==================================================
// 24. ДОПОЛНИТЕЛЬНЫЙ БЛОК — СЕТКА ФОТО
// ==================================================

function renderImageGridBlock(item, id) {
  const images = (item.images || [])
    .filter((image) =>
      image &&
      image.enabled !== false &&
      hasText(image.src)
    );

  if (!images.length) return null;

  const section = createSection(
    id,
    "custom-section custom-image-grid-section"
  );

  if (hasText(item.title)) {
    section.append(
      createHeading(
        item.title,
        2,
        "custom-image-grid-title"
      )
    );
  }

  if (hasText(item.description)) {
    appendText(
      section,
      "p",
      "custom-image-grid-description",
      item.description
    );
  }

  const grid = createElement(
    "div",
    "custom-image-grid"
  );

  images.forEach((imageItem) => {
    const image = createImage(
      imageItem.src,
      imageItem.alt || item.title || "Фотография",
      "custom-image-grid__image"
    );

    if (image) {
      const wrapper = createElement(
        "div",
        "custom-image-grid__item"
      );

      wrapper.append(image);
      grid.append(wrapper);
    }
  });

  if (!grid.children.length) return null;

  section.append(grid);

  return section;
}

// ==================================================
// 25. РАСПИСАНИЕ РАБОТЫ
// ==================================================

function renderSchedule() {
  const config = SITE_CONFIG.schedule || {};

  if (!isEnabled(config)) return;

  const days = (config.days || [])
    .filter(isEnabled);

  if (!days.length) return;

  const section = createSection(
    "schedule",
    "schedule-section"
  );

  addSectionIntro(
    section,
    config.eyebrow || "ГРАФИК РАБОТЫ",
    config.title || "Когда мы работаем",
    config.description || ""
  );

  const panel = createElement(
    "div",
    "schedule-panel"
  );

  days.forEach((day, index) => {
    const row = createElement(
      "div",
      "schedule-row"
    );

    appendText(
      row,
      "span",
      "schedule-day",
      day.label || day.day || ""
    );

    const time = hasText(day.time)
      ? day.time
      : (
        day.closed
          ? "Выходной"
          : [
              day.open,
              day.close
            ].filter(hasText).join(" — ")
      );

    appendText(
      row,
      "span",
      day.closed
        ? "schedule-time is-closed"
        : "schedule-time",
      time
    );

    if (index === days.length - 1) {
      row.classList.add("schedule-row-last");
    }

    panel.append(row);
  });

  section.append(panel);
  contentRoot.append(section);
}


// ==================================================
// 26. SVG-ИКОНКИ СОЦИАЛЬНЫХ СЕТЕЙ
// ==================================================

const SOCIAL_ICONS = {
  vk: [
    "M4 7h3c.2 2 1.4 3.5 2.2 3.5",
    "V7h3v3c1.2-.1 2.5-1.6 3.1-3h3",
    "c-.4 1.8-1.7 3.3-3.1 4.1",
    " 1.5.7 2.7 2.1 3.3 3.9h-3.4",
    "c-.6-1.2-1.5-2-2.9-2.2v2.2H10",
    "C6.5 15 4.3 11.8 4 7Z"
  ].join(" "),

  telegram: [
    "M21 4 3.8 10.7c-1.2.5-1.2 1.1-.2 1.4",
    "l4.4 1.4 1.7 5.2c.2.7.1 1 .8 1",
    ".5 0 .8-.3 1.1-.6l2.2-2.1 4.5 3.3",
    "c.8.4 1.4.2 1.6-.7L23 5.4",
    "c.3-1.1-.4-1.6-2-1.4Z",
    "M8 13.3 18.5 6.7"
  ].join(" "),

  whatsapp: [
    "M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20.5",
    "l1.3-4.7a8.5 8.5 0 1 1 16.2-4Z",
    "M8.2 8.1c.2-.5.5-.6.8-.6h.6",
    "c.2 0 .4.1.5.4l.8 1.8",
    "c.1.3.1.5-.1.7l-.6.7",
    "c-.2.2-.2.4-.1.6.7 1.2 1.7 2.2 3 2.8",
    "c.2.1.4.1.6-.1l.8-.9",
    "c.2-.2.4-.3.7-.2l1.8.8",
    "c.3.1.4.3.4.5 0 .4-.2 1.2-.6 1.5",
    "c-.5.5-1.2.8-2 .7-1.3-.2-2.8-.9-4.2-2.1",
    " -1.4-1.2-2.3-2.8-2.5-4.1-.1-.9.2-1.7.7-2.2Z"
  ].join(" "),

  viber: [
    "M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5",
    "l-4 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z",
    "M8 8c.5 3 2.5 5 5.5 5.5",
    "M15 8c.7.5 1.2 1.2 1.4 2"
  ].join(" "),

  tiktok: [
    "M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5",
    "M14 4c.5 2.5 2 4 4.5 4.5"
  ].join(" ")
};

function createSocialIcon(name) {
  const svg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
  );

  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.classList.add("social-icon");

  const path = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  path.setAttribute(
    "d",
    SOCIAL_ICONS[name] || SOCIAL_ICONS.vk
  );

  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.7");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");

  svg.append(path);

  return svg;
}


// ==================================================
// 27. КОНТАКТЫ И МЕНЕДЖЕР
// ==================================================

function renderContacts() {
  const config = SITE_CONFIG.contacts || {};

  if (!isEnabled(config)) return;

  const manager = config.manager || {};
  const address = config.address || {};
  const social = config.social || {};

  const hasPhone =
    isEnabled(manager) &&
    hasText(manager.phone);

  const availableSocials = Object.entries(social)
    .filter(([name, url]) =>
      [
        "vk",
        "telegram",
        "whatsapp",
        "viber",
        "tiktok"
      ].includes(name) &&
      hasText(url)
    );

  const hasAddress =
    isEnabled(address) &&
    hasText(address.text);

  if (!hasPhone && !availableSocials.length && !hasAddress) {
    return;
  }

  const section = createSection(
    "contacts",
    "contacts-section"
  );

  addSectionIntro(
    section,
    config.eyebrow || "СВЯЗЬ",
    config.title || "Свяжитесь с нами",
    config.description || ""
  );

  const container = createElement(
    "div",
    "contacts-container"
  );

  if (hasPhone) {
    const managerCard = createElement(
      "div",
      "manager-card"
    );

    appendText(
      managerCard,
      "span",
      "manager-card__label",
      manager.label || "Запись и консультация"
    );

    if (hasText(manager.name)) {
      appendText(
        managerCard,
        "h3",
        "manager-card__name",
        manager.name
      );
    }

    const phone = getPhone(manager.phone);

    if (phone) {
      const phoneLink = createLink(
        manager.phone,
        `tel:${phone}`,
        "manager-card__phone"
      );

      if (phoneLink) {
        managerCard.append(phoneLink);
      }

      if (config.callButton?.enabled !== false) {
        const callButton = createLink(
          config.callButton?.text || "Позвонить менеджеру",
          `tel:${phone}`,
          "button button-primary manager-card__button"
        );

        if (callButton) {
          managerCard.append(callButton);
        }
      }
    }

    container.append(managerCard);
  }

  if (availableSocials.length) {
    const socialBlock = createElement(
      "div",
      "contacts-social"
    );

    appendText(
      socialBlock,
      "h3",
      "contacts-social__title",
      "Мы в мессенджерах"
    );

    const socialList = createElement(
      "div",
      "social-list"
    );

    availableSocials.forEach(([name, url]) => {
      const link = createLink(
        "",
        url,
        "social-link"
      );

      if (!link) return;

      link.setAttribute(
        "aria-label",
        name
      );

      link.setAttribute(
        "title",
        name
      );

      link.append(
        createSocialIcon(name)
      );

      socialList.append(link);
    });

    socialBlock.append(socialList);
    container.append(socialBlock);
  }

  if (hasAddress) {
    const addressBlock = createElement(
      "div",
      "contacts-address"
    );

    appendText(
      addressBlock,
      "span",
      "contacts-address__label",
      "Адрес"
    );

    appendText(
      addressBlock,
      "p",
      "contacts-address__text",
      address.text
    );

    if (hasText(address.mapUrl)) {
      const mapLink = createLink(
        "Посмотреть на карте",
        address.mapUrl,
        "contacts-address__link"
      );

      if (mapLink) {
        mapLink.target = "_blank";
        mapLink.rel = "noopener noreferrer";
        addressBlock.append(mapLink);
      }
    }

    container.append(addressBlock);
  }

  section.append(container);
  contentRoot.append(section);
}


// ==================================================
// 28. ПОДВАЛ
// ==================================================

function renderFooter() {
  const config = SITE_CONFIG.footer || {};
  const general = SITE_CONFIG.general || {};

  if (!isEnabled(config)) return;

  const footer = createElement(
    "footer",
    "site-footer"
  );

  const container = createElement(
    "div",
    "footer-container"
  );

  const brand = createElement(
    "div",
    "footer-brand"
  );

  const logo = createLink(
    general.name || "TIREPOINT",
    "#top",
    "footer-logo"
  );

  if (logo) {
    brand.append(logo);
  }

  if (hasText(config.description)) {
    appendText(
      brand,
      "p",
      "footer-description",
      config.description
    );
  }

  container.append(brand);

  const footerBottom = createElement(
    "div",
    "footer-bottom"
  );

  const year = new Date().getFullYear();

  appendText(
    footerBottom,
    "span",
    "footer-copyright",
    `© ${year} ${general.name || "TIREPOINT"}`
  );

  if (hasText(config.privacyLink)) {
    const privacyLink = createLink(
      "Политика конфиденциальности",
      config.privacyLink,
      "footer-privacy"
    );

    if (privacyLink) {
      footerBottom.append(privacyLink);
    }
  }

  container.append(footerBottom);
  footer.append(container);

  footerRoot.append(footer);
}


// ==================================================
// 29. ПЛАВАЮЩИЕ КНОПКИ
// ==================================================

function renderFloatingControls() {
  const wrapper = createElement(
    "div",
    "floating-controls"
  );

  const backToServices = createLink(
    "Услуги",
    "#services",
    "floating-button floating-button-services"
  );

  if (backToServices) {
    backToServices.setAttribute(
      "aria-label",
      "Вернуться к услугам"
    );

    wrapper.append(backToServices);
  }

  const backToTop = createLink(
    "↑",
    "#top",
    "floating-button floating-button-top"
  );

  if (backToTop) {
    backToTop.setAttribute(
      "aria-label",
      "Вернуться наверх"
    );

    wrapper.append(backToTop);
  }

  document.body.append(wrapper);

  const updateVisibility = () => {
    wrapper.classList.toggle(
      "is-visible",
      window.scrollY > 500
    );
  };

  window.addEventListener(
    "scroll",
    updateVisibility,
    { passive: true }
  );

  updateVisibility();
}


// ==================================================
// 30. ПРОВЕРКА НАВИГАЦИОННЫХ ССЫЛОК
// ==================================================

function validateNavigation() {
  const links = document.querySelectorAll(
    '.navigation-link[href^="#"]'
  );

  links.forEach((link) => {
    const target = link.getAttribute("href");

    if (!target || target === "#") {
      link.remove();
      return;
    }

    const destination = document.getElementById(
      target.slice(1)
    );

    if (!destination) {
      link.remove();
    }
  });

  const emptyItems = document.querySelectorAll(
    ".navigation-item"
  );

  emptyItems.forEach((item) => {
    if (!item.querySelector("a")) {
      item.remove();
    }
  });
}


// ==================================================
// 31. ПЛАВНАЯ НАВИГАЦИЯ ПО ЯКОРЯМ
// ==================================================

function enableSmoothNavigation() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest(
      'a[href^="#"]'
    );

    if (!link) return;

    const href = link.getAttribute("href");

    if (!href || href === "#") return;

    const target = document.querySelector(href);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "auto"
        : "smooth",
      block: "start"
    });

    if (target.hasAttribute("tabindex")) {
      target.focus({
        preventScroll: true
      });
    }
  });
}


// ==================================================
// 32. ОБЩИЙ ЗАПУСК САЙТА
// ==================================================

function initializeSite() {
  applySiteSettings();

  renderHeader();

  renderHero();
  renderTicker();
  renderServices();
  renderAbout();
  renderGallery();
  renderAdvantages();
  renderCustomBlocks();
  renderSchedule();
  renderContacts();

  renderFooter();
  renderFloatingControls();

  validateNavigation();
  enableSmoothNavigation();

  console.info(
    "TIREPOINT: сайт инициализирован."
  );
}


// ==================================================
// 33. ЗАПУСК ПОСЛЕ ЗАГРУЗКИ DOM
// ==================================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeSite,
    { once: true }
  );
} else {
  initializeSite();
}
