/*
 * TIREPOINT — MAIN ENGINE
 * Часть 1/4
 *
 * Основа движка:
 * - импорты конфигураций;
 * - DOM-инструменты;
 * - безопасная работа с данными;
 * - применение настроек;
 * - цветовая тема;
 * - шапка и мобильная навигация;
 * - первый экран;
 * - фирменная лента.
 */

import { SITE_CONFIG } from "./config.js";
import { SERVICES_CONFIG } from "./services.js";
import { CONTENT_CONFIG } from "./content.js";


// ==================================================
// 1. DOM И ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==================================================

const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));


function createElement(tag, className = "", text = "") {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined && text !== null) {
    element.textContent = String(text);
  }

  return element;
}


function appendText(parent, tag, className, text) {
  const element = createElement(tag, className, text);

  parent.append(element);

  return element;
}


function isEnabled(item) {
  return Boolean(item) && item.enabled !== false;
}


function hasText(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}


function cleanText(value, fallback = "") {
  return hasText(value)
    ? value.trim()
    : fallback;
}


function getArray(value) {
  return Array.isArray(value) ? value : [];
}


function getNumber(value, fallback, min, max) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, number));
}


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
  const safeLevel = Math.min(6, Math.max(1, level));

  return createElement(
    `h${safeLevel}`,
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


function createLink(text, href, className = "") {
  if (!hasText(href)) {
    return null;
  }

  const link = createElement("a", className, text);

  link.href = href.trim();

  return link;
}


function createImage(src, alt = "", className = "") {
  if (!hasText(src)) {
    return null;
  }

  const image = createElement("img", className);

  image.src = src.trim();
  image.alt = cleanText(alt);
  image.loading = "lazy";
  image.decoding = "async";

  image.addEventListener(
    "error",
    () => {
      const parent = image.parentElement;

      if (parent) {
        parent.classList.add("has-image-error");
      }

      image.remove();
    },
    { once: true }
  );

  return image;
}


function createPlaceholder(label = "Фотография") {
  const placeholder = createElement(
    "div",
    "media-placeholder"
  );

  placeholder.setAttribute("role", "img");
  placeholder.setAttribute("aria-label", label);

  appendText(
    placeholder,
    "span",
    "media-placeholder__label",
    label
  );

  return placeholder;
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


function getSafePhone(value) {
  if (!hasText(value)) {
    return "";
  }

  const phone = value.trim().replace(/[^\d+]/g, "");

  if (!/^\+?\d{6,15}$/.test(phone)) {
    return "";
  }

  return phone;
}


function getSafeExternalUrl(value) {
  if (!hasText(value)) {
    return "";
  }

  try {
    const url = new URL(value.trim(), window.location.href);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}


// ==================================================
// 2. ПРОВЕРКА КОРНЕВЫХ КОНТЕЙНЕРОВ
// ==================================================

function getRoot(selector) {
  const element = $(selector);

  if (!element) {
    throw new Error(
      `TIREPOINT: Не найден обязательный контейнер ${selector}`
    );
  }

  return element;
}


const headerRoot = getRoot("#site-header");
const contentRoot = getRoot("#site-content");
const footerRoot = getRoot("#site-footer");
const overlayRoot = getRoot("#site-overlays");


// ==================================================
// 3. СОСТОЯНИЕ ДВИЖКА
// ==================================================

const state = {
  currentTheme: "dark",
  mobileMenuOpen: false,
  selectedService: null,
  lightbox: null,
  gallery: null,
  animationFrame: null,
  initialized: false
};


// ==================================================
// 4. ПРИМЕНЕНИЕ ОБЩИХ НАСТРОЕК
// ==================================================

function applySiteSettings() {
  const general = SITE_CONFIG.general || {};
  const theme = SITE_CONFIG.theme || {};
  const seo = SITE_CONFIG.seo || {};

  document.documentElement.lang =
    cleanText(general.language, "ru");

  if (hasText(seo.title)) {
    document.title = seo.title.trim();
  }

  const descriptionMeta = $(
    'meta[name="description"]'
  );

  if (descriptionMeta && hasText(seo.description)) {
    descriptionMeta.content = seo.description.trim();
  }

  const themeMeta = $(
    'meta[name="theme-color"]'
  );

  state.currentTheme =
    theme.defaultMode === "light"
      ? "light"
      : "dark";

  document.documentElement.dataset.theme =
    state.currentTheme;

  const rootStyle = document.documentElement.style;

  rootStyle.setProperty(
    "--color-graphite",
    cleanText(theme.graphite, "#202326")
  );

  rootStyle.setProperty(
    "--color-ash",
    cleanText(theme.ash, "#55585A")
  );

  rootStyle.setProperty(
    "--color-orange",
    cleanText(theme.orange, "#F47B20")
  );

  rootStyle.setProperty(
    "--color-warm-white",
    cleanText(theme.warmWhite, "#F5F4F0")
  );

  if (themeMeta) {
    themeMeta.content =
      state.currentTheme === "dark"
        ? cleanText(theme.graphite, "#202326")
        : cleanText(theme.warmWhite, "#F5F4F0");
  }
}


// ==================================================
// 5. ЦВЕТОВАЯ ТЕМА
// ==================================================

function updateThemeButton() {
  const button = $(".theme-toggle", headerRoot);

  if (!button) return;

  button.setAttribute(
    "aria-pressed",
    String(state.currentTheme === "light")
  );
}


function toggleTheme() {
  const themeConfig = SITE_CONFIG.theme || {};

  if (themeConfig.allowThemeSwitch === false) {
    return;
  }

  state.currentTheme =
    state.currentTheme === "dark"
      ? "light"
      : "dark";

  document.documentElement.dataset.theme =
    state.currentTheme;

  const themeMeta = $(
    'meta[name="theme-color"]'
  );

  if (themeMeta) {
    themeMeta.content =
      state.currentTheme === "dark"
        ? cleanText(themeConfig.graphite, "#202326")
        : cleanText(themeConfig.warmWhite, "#F5F4F0");
  }

  updateThemeButton();
}


// ==================================================
// 6. МОБИЛЬНАЯ НАВИГАЦИЯ
// ==================================================

function closeMobileMenu() {
  const header = $(".site-header", headerRoot);

  if (!header) return;

  state.mobileMenuOpen = false;

  header.classList.remove("menu-open");

  const button = $(".menu-toggle", header);

  if (button) {
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Открыть меню");
  }
}


function toggleMobileMenu() {
  const header = $(".site-header", headerRoot);

  if (!header) return;

  const button = $(".menu-toggle", header);

  if (!button) return;

  state.mobileMenuOpen = !state.mobileMenuOpen;

  header.classList.toggle(
    "menu-open",
    state.mobileMenuOpen
  );

  button.setAttribute(
    "aria-expanded",
    String(state.mobileMenuOpen)
  );

  button.setAttribute(
    "aria-label",
    state.mobileMenuOpen
      ? "Закрыть меню"
      : "Открыть меню"
  );
}


// ==================================================
// 7. ШАПКА И НАВИГАЦИЯ
// ==================================================

function renderHeader() {
  const navigation = SITE_CONFIG.navigation || {};
  const general = SITE_CONFIG.general || {};
  const theme = SITE_CONFIG.theme || {};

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
    cleanText(general.name, "TIREPOINT")
  );

  logo.href = "#top";
  logo.setAttribute("aria-label", "На главную");

  inner.append(logo);

  const validItems = getArray(navigation.items)
    .filter((item) =>
      isEnabled(item) &&
      hasText(item.label) &&
      hasText(item.target)
    );

  const hasNavigation =
    navigation.enabled !== false &&
    validItems.length > 0;

  if (hasNavigation) {
    const nav = createElement(
      "nav",
      "main-navigation"
    );

    nav.id = "main-navigation";

    nav.setAttribute(
      "aria-label",
      "Основная навигация"
    );

    const list = createElement(
      "ul",
      "navigation-list"
    );

    validItems.forEach((item) => {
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
      list.append(li);
    });

    nav.append(list);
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

    controls.append(themeButton);
  }

  if (hasNavigation) {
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
  }

  inner.append(controls);
  header.append(inner);

  headerRoot.replaceChildren(header);

  document.addEventListener("click", (event) => {
    if (
      state.mobileMenuOpen &&
      !header.contains(event.target)
    ) {
      closeMobileMenu();
    }
  });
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

  const titleParts = getArray(config.titleParts);

  if (titleParts.length) {
    const title = createHeading(
      "",
      1,
      "hero-title"
    );

    titleParts.forEach((part) => {
      if (typeof part === "string") {
        title.append(
          document.createTextNode(part)
        );

        return;
      }

      if (!part || typeof part !== "object") {
        return;
      }

      const text = cleanText(part.text);

      if (!text) return;

      if (part.accent) {
        const accent = createElement(
          "span",
          "hero-title__accent",
          text
        );

        title.append(accent);
      } else {
        title.append(
          document.createTextNode(text)
        );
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

  const points = getArray(config.points)
    .filter((item) =>
      isEnabled(item) &&
      (
        hasText(item.title) ||
        hasText(item.description)
      )
    );

  if (points.length) {
    const pointsContainer = createElement(
      "div",
      "hero-points"
    );

    points.forEach((item, index) => {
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
      pointsContainer.append(point);
    });

    content.append(pointsContainer);
  }

  const buttonConfig = config.button || {};

  if (
    isEnabled(buttonConfig) &&
    hasText(buttonConfig.text) &&
    hasText(buttonConfig.target)
  ) {
    const actions = createElement(
      "div",
      "hero-actions"
    );

    const button = createLink(
      buttonConfig.text,
      buttonConfig.target,
      "button button-primary"
    );

    if (button) {
      actions.append(button);
      content.append(actions);
    }
  }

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

  const text = cleanText(config.text, "TIREPOINT");

  const repetitions = getNumber(
    config.repetitions,
    8,
    2,
    12
  );

  const speed = getNumber(
    config.speed,
    35,
    10,
    120
  );

  const section = createElement(
    "div",
    "ticker-section"
  );

  section.setAttribute(
    "aria-label",
    text
  );

  const track = createElement(
    "div",
    "ticker-track"
  );

  const group = createElement(
    "div",
    "ticker-group"
  );

  const separator = cleanText(
    config.separator,
    "•"
  );

  for (let index = 0; index < repetitions; index += 1) {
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

  duplicate.setAttribute(
    "aria-hidden",
    "true"
  );

  track.append(group, duplicate);
  section.append(track);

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
// 10. УСЛУГИ
// ==================================================

function renderServices() {
  const config = SERVICES_CONFIG.section || {};

  if (!isEnabled(config)) return;

  const items = getArray(SERVICES_CONFIG.items)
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

  grid.dataset.layout = cleanText(
    config.layout,
    "1-2-1"
  );

  items.forEach((item, index) => {
    const card = createElement(
      "article",
      "service-card"
    );

    const serviceId = cleanText(
      item.id,
      `service-${index + 1}`
    );

    card.dataset.serviceId = serviceId;

    const cardLayout = item.layout || item.size;

    if (hasText(cardLayout)) {
      card.dataset.size = cardLayout;
    }

    const button = createButton(
      "",
      "service-card__button"
    );

    button.setAttribute(
      "aria-pressed",
      "false"
    );

    button.setAttribute(
      "aria-label",
      `Выбрать услугу: ${cleanText(item.title, "Услуга")}`
    );

    const media = createElement(
      "div",
      "service-card__media"
    );

    const image = createImage(
      item.image,
      item.imageAlt || item.title || "Услуга",
      "service-card__image"
    );

    media.append(
      image || createPlaceholder("Фото услуги")
    );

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
      const price = createElement(
        "div",
        "service-card__price"
      );

      if (hasText(item.priceLabel)) {
        appendText(
          price,
          "span",
          "service-card__price-label",
          item.priceLabel
        );
      }

      appendText(
        price,
        "span",
        "service-card__price-value",
        item.price
      );

      body.append(price);
    }

    const indicator = createElement(
      "span",
      "service-card__indicator"
    );

    indicator.setAttribute(
      "aria-hidden",
      "true"
    );

    button.append(media, body, indicator);
    card.append(button);
    grid.append(card);
  });

  section.append(grid);
  contentRoot.append(section);

  enableServiceCardMotion(grid);
  enableServiceCardSelection(grid);
}


// ==================================================
// 11. ВЫБОР КАРТОЧЕК УСЛУГ
// ==================================================

function enableServiceCardSelection(grid) {
  grid.addEventListener("click", (event) => {
    const button = event.target.closest(
      ".service-card__button"
    );

    if (!button || !grid.contains(button)) {
      return;
    }

    const card = button.closest(".service-card");

    if (!card) return;

    const wasSelected =
      card.classList.contains("is-selected");

    $$(".service-card", grid).forEach((item) => {
      item.classList.remove("is-selected");

      const itemButton = $(
        ".service-card__button",
        item
      );

      itemButton?.setAttribute(
        "aria-pressed",
        "false"
      );
    });

    state.selectedService = null;

    if (wasSelected) return;

    card.classList.add("is-selected");

    button.setAttribute(
      "aria-pressed",
      "true"
    );

    state.selectedService =
      card.dataset.serviceId || null;
  });
}


// ==================================================
// 12. ДВИЖЕНИЕ КАРТОЧЕК УСЛУГ
// ==================================================

function enableServiceCardMotion(grid) {
  const cards = $$(".service-card", grid);

  cards.forEach((card) => {
    const button = $(
      ".service-card__button",
      card
    );

    if (!button) return;

    let pointerActive = false;

    const resetMotion = () => {
      pointerActive = false;

      card.classList.remove("is-pressed");

      card.style.removeProperty("--card-rotate-x");
      card.style.removeProperty("--card-rotate-y");
      card.style.removeProperty("--card-pointer-x");
      card.style.removeProperty("--card-pointer-y");
    };

    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }

      pointerActive = true;

      card.classList.add("is-pressed");
    });

    button.addEventListener("pointermove", (event) => {
      if (!pointerActive) return;

      if (event.pointerType === "touch") return;

      const rect = card.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const x = Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width)
      );

      const y = Math.max(
        0,
        Math.min(1, (event.clientY - rect.top) / rect.height)
      );

      card.style.setProperty(
        "--card-rotate-x",
        `${(0.5 - y) * 5}deg`
      );

      card.style.setProperty(
        "--card-rotate-y",
        `${(x - 0.5) * 5}deg`
      );

      card.style.setProperty(
        "--card-pointer-x",
        `${x * 100}%`
      );

      card.style.setProperty(
        "--card-pointer-y",
        `${y * 100}%`
      );
    });

    button.addEventListener("pointerup", resetMotion);
    button.addEventListener("pointercancel", resetMotion);
    button.addEventListener("lostpointercapture", resetMotion);
    button.addEventListener("pointerleave", resetMotion);
    button.addEventListener("blur", resetMotion);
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
    config.imageAlt || "О компании",
    "about-image"
  );

  visual.append(
    image || createPlaceholder("Фотография компании")
  );

  container.append(content, visual);
  section.append(container);

  contentRoot.append(section);
}


// ==================================================
// 14. СОСТОЯНИЕ ГАЛЕРЕИ
// ==================================================

function createGalleryState() {
  return {
    track: null,
    viewport: null,
    cards: [],
    items: [],
    position: 0,
    direction: -1,
    speed: 35,
    lastTime: 0,
    animationId: null,
    isDragging: false,
    hasMoved: false,
    suppressClick: false,
    pointerId: null,
    startX: 0,
    previousX: 0,
    lastPointerTime: 0,
    dragDistance: 0,
    cycleWidth: 0,
    lightboxEnabled: true,
    autoplay: true,
    reducedMotion: false,
    measurePending: false
  };
}


// ==================================================
// 15. СОЗДАНИЕ КАРТОЧКИ ГАЛЕРЕИ
// ==================================================

function createGalleryCard(item, index) {
  const button = createButton(
    "",
    "gallery-card__button"
  );

  button.dataset.galleryIndex = String(index);

  button.setAttribute(
    "aria-label",
    hasText(item.caption)
      ? `Открыть фотографию: ${item.caption}`
      : "Открыть фотографию"
  );

  const card = createElement(
    "article",
    "gallery-card"
  );

  const media = createElement(
    "div",
    "gallery-card__media"
  );

  const image = createImage(
    item.image,
    item.alt || item.caption || "Фотография",
    "gallery-card__image"
  );

  media.append(
    image || createPlaceholder("Фотография галереи")
  );

  button.append(media);

  if (hasText(item.caption)) {
    appendText(
      button,
      "span",
      "gallery-card__caption",
      item.caption
    );
  }

  card.append(button);

  return card;
}


// ==================================================
// 16. ИЗМЕРЕНИЕ ГАЛЕРЕИ
// ==================================================

function measureGallery() {
  const gallery = state.gallery;

  if (!gallery || !gallery.track) return;

  const firstCard = gallery.track.children[0];

  if (!firstCard) return;

  const firstRect = firstCard.getBoundingClientRect();

  const secondCard = gallery.track.children[1];

  if (!secondCard) return;

  const secondRect = secondCard.getBoundingClientRect();

  const gap = Math.max(
    0,
    secondRect.left - firstRect.right
  );

  const cycleWidth =
    gallery.cards.length *
    (firstRect.width + gap);

  if (!Number.isFinite(cycleWidth) || cycleWidth <= 0) {
    return;
  }

  gallery.cycleWidth = cycleWidth;

  gallery.position = (
    (gallery.position % cycleWidth) + cycleWidth
  ) % cycleWidth;

  gallery.track.style.transform =
    `translate3d(${-gallery.position}px, 0, 0)`;
}


// ==================================================
// 17. АНИМАЦИЯ ГАЛЕРЕИ
// ==================================================

function stopGalleryAnimation() {
  const gallery = state.gallery;

  if (!gallery || gallery.animationId === null) {
    return;
  }

  cancelAnimationFrame(gallery.animationId);

  gallery.animationId = null;
  gallery.lastTime = 0;
}


function galleryTick(timestamp) {
  const gallery = state.gallery;

  if (!gallery) return;

  if (!gallery.autoplay || gallery.isDragging) {
    gallery.lastTime = timestamp;

    gallery.animationId = requestAnimationFrame(galleryTick);

    return;
  }

  if (!gallery.lastTime) {
    gallery.lastTime = timestamp;
  }

  const delta = Math.min(
    timestamp - gallery.lastTime,
    50
  );

  gallery.lastTime = timestamp;

  if (
    gallery.cycleWidth > 0 &&
    !gallery.reducedMotion
  ) {
    gallery.position +=
      gallery.direction *
      gallery.speed *
      (delta / 1000);

    gallery.position = (
      (gallery.position % gallery.cycleWidth) +
      gallery.cycleWidth
    ) % gallery.cycleWidth;

    gallery.track.style.transform =
      `translate3d(${-gallery.position}px, 0, 0)`;
  }

  gallery.animationId = requestAnimationFrame(galleryTick);
}


function startGalleryAnimation() {
  const gallery = state.gallery;

  if (!gallery || gallery.animationId !== null) {
    return;
  }

  if (!gallery.autoplay) return;

  gallery.lastTime = 0;

  gallery.animationId = requestAnimationFrame(galleryTick);
}


// ==================================================
// 18. ПЕРЕТАСКИВАНИЕ И СМЕНА НАПРАВЛЕНИЯ
// ==================================================

function galleryPointerDown(event) {
  const gallery = state.gallery;

  if (!gallery || gallery.isDragging) return;

  if (event.pointerType === "mouse" && event.button !== 0) {
    return;
  }

  gallery.isDragging = true;
  gallery.hasMoved = false;
  gallery.suppressClick = false;
  gallery.pointerId = event.pointerId;

  gallery.startX = event.clientX;
  gallery.previousX = event.clientX;
  gallery.lastPointerTime = performance.now();
  gallery.dragDistance = 0;

  gallery.viewport.classList.add("is-dragging");

  try {
    gallery.viewport.setPointerCapture(event.pointerId);
  } catch {
    // Захват указателя может быть недоступен.
  }
}


function galleryPointerMove(event) {
  const gallery = state.gallery;

  if (
    !gallery ||
    !gallery.isDragging ||
    event.pointerId !== gallery.pointerId
  ) {
    return;
  }

  const delta = event.clientX - gallery.previousX;

  gallery.previousX = event.clientX;
  gallery.dragDistance += Math.abs(delta);

  if (Math.abs(event.clientX - gallery.startX) > 7) {
    gallery.hasMoved = true;
  }

  if (!gallery.hasMoved) return;

  gallery.position -= delta;

  if (gallery.cycleWidth > 0) {
    gallery.position = (
      (gallery.position % gallery.cycleWidth) +
      gallery.cycleWidth
    ) % gallery.cycleWidth;
  }

  gallery.track.style.transform =
    `translate3d(${-gallery.position}px, 0, 0)`;

  const now = performance.now();

  if (now > gallery.lastPointerTime) {
    const velocity = delta / (now - gallery.lastPointerTime);

    if (Math.abs(velocity) > 0.02) {
      gallery.direction = velocity > 0 ? -1 : 1;
    }
  }

  gallery.lastPointerTime = now;

  event.preventDefault();
}


function galleryPointerEnd(event) {
  const gallery = state.gallery;

  if (
    !gallery ||
    !gallery.isDragging ||
    (
      event &&
      gallery.pointerId !== null &&
      event.pointerId !== gallery.pointerId
    )
  ) {
    return;
  }

  const pointerId = gallery.pointerId;

  gallery.isDragging = false;
  gallery.suppressClick = gallery.hasMoved;
  gallery.pointerId = null;

  gallery.viewport.classList.remove("is-dragging");

  if (
    pointerId !== null &&
    gallery.viewport.hasPointerCapture(pointerId)
  ) {
    try {
      gallery.viewport.releasePointerCapture(pointerId);
    } catch {
      // Указатель мог быть освобождён браузером.
    }
  }

  if (gallery.hasMoved) {
    window.setTimeout(() => {
      if (state.gallery === gallery) {
        gallery.suppressClick = false;
      }
    }, 350);
  }

  gallery.hasMoved = false;
  gallery.lastTime = 0;
}


// ==================================================
// 19. КЛИКИ ПО ГАЛЕРЕЕ — ОРИГИНАЛЫ И КОПИИ
// ==================================================

function handleGalleryClick(event) {
  const gallery = state.gallery;

  if (!gallery) return;

  const button = event.target.closest(
    ".gallery-card__button"
  );

  if (!button || !gallery.track.contains(button)) {
    return;
  }

  if (gallery.suppressClick || gallery.isDragging) {
    event.preventDefault();
    event.stopPropagation();

    return;
  }

  if (!gallery.lightboxEnabled) return;

  const index = Number(button.dataset.galleryIndex);

  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= gallery.items.length
  ) {
    return;
  }

  event.preventDefault();

  openLightbox(gallery.items[index]);
}


// ==================================================
// 20. СОЗДАНИЕ ГАЛЕРЕИ
// ==================================================

function renderGallery() {
  const config = CONTENT_CONFIG.gallery || {};

  if (!isEnabled(config)) return;

  const items = getArray(config.items)
    .filter((item) =>
      isEnabled(item) &&
      hasText(item.image)
    );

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

  const showcase = createElement(
    "div",
    "gallery-showcase"
  );

  const viewport = createElement(
    "div",
    "gallery-viewport"
  );

  viewport.setAttribute(
    "aria-label",
    "Галерея фотографий"
  );

  if (!items.length) {
    const emptyState = config.emptyState || {};

    if (isEnabled(emptyState)) {
      const empty = createElement(
        "div",
        "gallery-empty"
      );

      if (hasText(emptyState.eyebrow)) {
        empty.append(
          createEyebrow(emptyState.eyebrow)
        );
      }

      if (hasText(emptyState.title)) {
        empty.append(
          createHeading(emptyState.title)
        );
      }

      if (hasText(emptyState.description)) {
        appendText(
          empty,
          "p",
          "gallery-empty__description",
          emptyState.description
        );
      }

      viewport.append(empty);
    }

    showcase.append(viewport);
    section.append(showcase);
    contentRoot.append(section);

    return;
  }

  const track = createElement(
    "div",
    "gallery-track"
  );

  items.forEach((item, index) => {
    track.append(
      createGalleryCard(item, index)
    );
  });

  viewport.append(track);
  showcase.append(viewport);
  section.append(showcase);

  contentRoot.append(section);

  const gallery = createGalleryState();

  gallery.track = track;
  gallery.viewport = viewport;
  gallery.items = items;
  gallery.cards = $$(".gallery-card", track);

  gallery.speed = getNumber(
    config.speed,
    35,
    5,
    120
  );

  gallery.direction =
    config.direction === "right" ? 1 : -1;

  gallery.lightboxEnabled =
    config.lightbox !== false;

  gallery.autoplay =
    config.autoplay !== false;

  gallery.reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  state.gallery = gallery;

  viewport.addEventListener(
    "click",
    handleGalleryClick
  );

  if (config.dragToChangeDirection !== false) {
    viewport.addEventListener(
      "pointerdown",
      galleryPointerDown
    );

    viewport.addEventListener(
      "pointermove",
      galleryPointerMove,
      { passive: false }
    );

    viewport.addEventListener(
      "pointerup",
      galleryPointerEnd
    );

    viewport.addEventListener(
      "pointercancel",
      galleryPointerEnd
    );

    viewport.addEventListener(
      "lostpointercapture",
      galleryPointerEnd
    );
  }

  // Копии нужны для бесконечного потока.
  // Обработчики событий обслуживают все карточки
  // через делегирование на viewport.

  const duplicate = track.cloneNode(true);

  duplicate.setAttribute(
    "aria-hidden",
    "true"
  );

  $$(".gallery-card__button", duplicate).forEach((button) => {
    button.tabIndex = -1;
  });

  track.append(...Array.from(duplicate.children));

  const measure = () => {
    measureGallery();
  };

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(measure);

    observer.observe(viewport);

    gallery.resizeObserver = observer;
  } else {
    window.addEventListener("resize", measure, {
      passive: true
    });
  }

  requestAnimationFrame(() => {
    measureGallery();
    startGalleryAnimation();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopGalleryAnimation();
    } else {
      startGalleryAnimation();
    }
  });
}
/*
 * TIREPOINT — MAIN ENGINE
 * Часть 3/4
 */

/* =========================================================
   21. GALLERY LIGHTBOX
========================================================= */

function openLightbox(index) {
  const galleryRoot = $("#gallery");
  if (!galleryRoot) return;

  const card = galleryRoot.querySelector(
    `[data-gallery-index="${index}"]`
  );

  if (!card) return;

  const sourceImage = card.querySelector("img");
  if (!sourceImage || !sourceImage.src) return;

  closeLightbox();

  const overlay = document.createElement("div");
  overlay.className = "lightbox";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Просмотр фотографии");

  const image = document.createElement("img");
  image.className = "lightbox__image";
  image.src = sourceImage.src;
  image.alt = sourceImage.alt || "Фотография";

  const closeButton = document.createElement("button");
  closeButton.className = "lightbox__close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Закрыть фотографию");
  closeButton.textContent = "×";

  overlay.append(image, closeButton);
  overlayRoot.appendChild(overlay);

  state.lightbox = {
    element: overlay,
    closeButton
  };

  document.body.classList.add("lightbox-open");

  closeButton.addEventListener("click", closeLightbox);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      closeLightbox();
    }
  });

  image.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  closeButton.focus();
}

function closeLightbox() {
  const lightbox = state.lightbox;

  if (!lightbox || !lightbox.element) return;

  lightbox.element.remove();
  state.lightbox = null;

  document.body.classList.remove("lightbox-open");
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
  }
});


/* =========================================================
   22. ADVANTAGES
========================================================= */

function renderAdvantages() {
  const config = SITE_CONFIG.advantages;

  if (!isEnabled(config) || !Array.isArray(config.items)) {
    return;
  }

  const items = config.items.filter((item) => {
    return isEnabled(item) &&
      (hasText(item.title) || hasText(item.description));
  });

  if (!items.length) return;

  const section = document.createElement("section");
  section.className = "advantages section";
  section.id = "advantages";

  const container = document.createElement("div");
  container.className = "container";

  const intro = document.createElement("div");
  intro.className = "section-intro";

  if (hasText(config.eyebrow)) {
    const eyebrow = document.createElement("span");
    eyebrow.className = "section-eyebrow";
    eyebrow.textContent = cleanText(config.eyebrow);
    intro.appendChild(eyebrow);
  }

  if (hasText(config.title)) {
    const title = document.createElement("h2");
    title.className = "section-title";
    title.textContent = cleanText(config.title);
    intro.appendChild(title);
  }

  const grid = document.createElement("div");
  grid.className = "advantages__grid";

  items.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "advantage-card";
    card.dataset.advantageIndex = String(index);

    const icon = document.createElement("div");
    icon.className = "advantage-card__icon";
    icon.setAttribute("aria-hidden", "true");

    if (hasText(item.icon)) {
      icon.textContent = cleanText(item.icon);
    }

    const content = document.createElement("div");
    content.className = "advantage-card__content";

    if (hasText(item.title)) {
      const title = document.createElement("h3");
      title.className = "advantage-card__title";
      title.textContent = cleanText(item.title);
      content.appendChild(title);
    }

    if (hasText(item.description)) {
      const description = document.createElement("p");
      description.className = "advantage-card__description";
      description.textContent = cleanText(item.description);
      content.appendChild(description);
    }

    card.append(icon, content);
    grid.appendChild(card);
  });

  container.append(intro, grid);
  section.appendChild(container);
  contentRoot.appendChild(section);
}


/* =========================================================
   23. CUSTOM CONTENT BLOCKS
========================================================= */

function renderCustomBlocks() {
  const config = CONTENT_CONFIG.customBlocks;

  if (!isEnabled(config) || !Array.isArray(config.items)) {
    return;
  }

  config.items.forEach((item, index) => {
    if (!isEnabled(item)) return;

    let section = null;

    if (item.type === "text") {
      section = renderTextBlock(item, index);
    }

    if (item.type === "text-image") {
      section = renderTextImageBlock(item, index);
    }

    if (item.type === "image-grid") {
      section = renderImageGridBlock(item, index);
    }

    if (section) {
      contentRoot.appendChild(section);
    }
  });
}


function createCustomBlockBase(item, index, type) {
  const section = document.createElement("section");
  section.className = `custom-block custom-block--${type}`;
  section.dataset.customBlock = String(index);

  if (hasText(item.id)) {
    section.id = cleanText(item.id);
  }

  const container = document.createElement("div");
  container.className = "container";

  const content = document.createElement("div");
  content.className = "custom-block__content";

  if (hasText(item.eyebrow)) {
    const eyebrow = document.createElement("span");
    eyebrow.className = "section-eyebrow";
    eyebrow.textContent = cleanText(item.eyebrow);
    content.appendChild(eyebrow);
  }

  if (hasText(item.title)) {
    const title = document.createElement("h2");
    title.className = "section-title";
    title.textContent = cleanText(item.title);
    content.appendChild(title);
  }

  if (hasText(item.text)) {
    const paragraph = document.createElement("p");
    paragraph.className = "custom-block__text";
    paragraph.textContent = cleanText(item.text);
    content.appendChild(paragraph);
  }

  if (hasText(item.accentText)) {
    const accent = document.createElement("p");
    accent.className = "custom-block__accent";
    accent.textContent = cleanText(item.accentText);
    content.appendChild(accent);
  }

  return { section, container, content };
}


function renderTextBlock(item, index) {
  const block = createCustomBlockBase(item, index, "text");

  if (!block.content.children.length) return null;

  block.container.appendChild(block.content);
  block.section.appendChild(block.container);

  return block.section;
}


function renderTextImageBlock(item, index) {
  const block = createCustomBlockBase(item, index, "text-image");

  const imageWrap = document.createElement("div");
  imageWrap.className = "custom-block__image";

  if (hasText(item.image)) {
    const image = document.createElement("img");
    image.src = cleanText(item.image);
    image.alt = cleanText(item.imageAlt || "");
    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener("error", () => {
      image.remove();
      imageWrap.classList.add("is-empty");
    }, { once: true });

    imageWrap.appendChild(image);
  } else {
    imageWrap.classList.add("is-empty");
  }

  const position = item.imagePosition === "left"
    ? "custom-block__layout--image-left"
    : "custom-block__layout--image-right";

  const layout = document.createElement("div");
  layout.className = `custom-block__layout ${position}`;

  layout.append(block.content, imageWrap);
  block.container.appendChild(layout);
  block.section.appendChild(block.container);

  if (!block.content.children.length && !hasText(item.image)) {
    return null;
  }

  return block.section;
}


function renderImageGridBlock(item, index) {
  const images = Array.isArray(item.images)
    ? item.images.filter((image) => {
        return isEnabled(image) && hasText(image.image);
      })
    : [];

  if (!images.length) return null;

  const block = createCustomBlockBase(item, index, "image-grid");

  const grid = document.createElement("div");
  grid.className = "custom-block__image-grid";

  images.forEach((imageItem) => {
    const figure = document.createElement("figure");
    figure.className = "custom-block__figure";

    const image = document.createElement("img");
    image.src = cleanText(imageItem.image);
    image.alt = cleanText(imageItem.alt || "");
    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener("error", () => {
      figure.classList.add("is-empty");
      image.remove();
    }, { once: true });

    figure.appendChild(image);

    if (hasText(imageItem.caption)) {
      const caption = document.createElement("figcaption");
      caption.textContent = cleanText(imageItem.caption);
      figure.appendChild(caption);
    }

    grid.appendChild(figure);
  });

  block.container.append(block.content, grid);
  block.section.appendChild(block.container);

  return block.section;
}


/* =========================================================
   24. SCHEDULE
========================================================= */

function renderSchedule() {
  const config = SITE_CONFIG.schedule;

  if (!isEnabled(config) || !Array.isArray(config.days)) {
    return;
  }

  const days = config.days.filter((day) => {
    return isEnabled(day) && hasText(day.name);
  });

  if (!days.length) return;

  const section = document.createElement("section");
  section.className = "schedule section";
  section.id = "schedule";

  const container = document.createElement("div");
  container.className = "container";

  const intro = document.createElement("div");
  intro.className = "section-intro";

  if (hasText(config.eyebrow)) {
    const eyebrow = document.createElement("span");
    eyebrow.className = "section-eyebrow";
    eyebrow.textContent = cleanText(config.eyebrow);
    intro.appendChild(eyebrow);
  }

  if (hasText(config.title)) {
    const title = document.createElement("h2");
    title.className = "section-title";
    title.textContent = cleanText(config.title);
    intro.appendChild(title);
  }

  const list = document.createElement("div");
  list.className = "schedule__list";

  days.forEach((day) => {
    const row = document.createElement("div");
    row.className = "schedule__row";

    const name = document.createElement("span");
    name.className = "schedule__day";
    name.textContent = cleanText(day.name);

    const time = document.createElement("span");
    time.className = "schedule__time";

    if (day.closed === true) {
      row.classList.add("is-closed");
      time.textContent = "Выходной";
    } else {
      time.textContent = hasText(day.time)
        ? cleanText(day.time)
        : "Уточняйте";
    }

    row.append(name, time);
    list.appendChild(row);
  });

  container.append(intro, list);
  section.appendChild(container);
  contentRoot.appendChild(section);
}
/*
 * TIREPOINT — MAIN ENGINE
 * Часть 4/4
 */

/* =========================================================
   25. SVG ICONS
========================================================= */

const SOCIAL_ICONS = {
  vk: [
    "M21.5 7.2c.15-.5 0-.85-.7-.85h-2.3c-.6 0-.87.3-1.02.65",
    "0 0-1.2 2.85-2.9 4.7-.55.55-.8.72-1.1.72-.15 0-.37-.17-.37-.67V7.2c0-.6-.17-.85-.67-.85H8.8",
    "c-.38 0-.62.28-.62.55 0 .58.87.72.96 2.35v3.55",
    "c0 .78-.14.92-.44.92-.8 0-2.75-2.85-3.9-6.12-.23-.63-.46-.88-1.06-.88H1.45",
    "c-.67 0-.8.3-.8.65 0 .62.8 3.75 3.72 7.88",
    "1.95 2.8 4.7 4.3 7.2 4.3 1.5 0 1.7-.34 1.7-.92v-2.12",
    "c0-.67.14-.8.6-.8.35 0 .95.18 2.35 1.53",
    "1.6 1.55 1.87 2.3 2.77 2.3h2.3c.67 0 1-.34.8-1-.22-.65-.97-1.6-1.97-2.72-.55-.65-1.37-1.35-1.62-1.7-.35-.45-.25-.65 0-1.05"
  ].join(" "),

  telegram: [
    "M22 3 2.8 10.4c-1.3.52-1.3 1.25-.24 1.58l4.93 1.54",
    " 1.9 5.94c.24.65.12.9.8.9.53 0 .77-.24 1.07-.52l2.4-2.33",
    " 4.98 3.67c.92.5 1.58.24 1.82-.85L22 3Z",
    "M7.5 13.35 18.9 6.16c.57-.35 1.1-.16.67.22l-9.4 8.5"
  ].join(" "),

  whatsapp: [
    "M20.5 11.8a8.6 8.6 0 0 1-12.7 7.55L3 20.5l1.2-4.6",
    "A8.6 8.6 0 1 1 20.5 11.8Z",
    "M8 7.5c.2-.45.45-.46.7-.46h.5c.18 0 .38.04.52.4",
    "l.85 2.05c.1.24.08.45-.08.65l-.65.78",
    "c-.18.2-.15.4 0 .63.4.65 1.1 1.4 1.9 2",
    " .8.6 1.5.95 2.05 1.1.3.1.5.05.68-.16l.85-1",
    "c.18-.2.38-.25.63-.15l1.9.9c.28.14.42.2.45.38",
    " .03.18-.05.9-.5 1.35-.45.45-1.15.7-1.85.7",
    " -1.05 0-2.5-.55-4.05-1.6-1.55-1.05-2.8-2.5-3.4-3.8"
  ].join(" "),

  viber: [
    "M5 3.5h14A2.5 2.5 0 0 1 21.5 6v10",
    "a2.5 2.5 0 0 1-2.5 2.5h-3l-3.5 3v-3H5A2.5 2.5 0 0 1 2.5 16V6A2.5 2.5 0 0 1 5 3.5Z",
    "M8 8c.5 2.5 2 4.5 4.5 5.5",
    "M14 8.5c.8.3 1.2.8 1.5 1.6",
    "M13.5 6c2.1.4 3.5 1.8 4 4"
  ].join(" "),

  tiktok: [
    "M14 3v11.2a4.2 4.2 0 1 1-4-4.2",
    "M14 3c.5 2.7 2.1 4.3 5 4.7"
  ].join(" ")
};


function createSocialIcon(name) {
  const svg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
  );

  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "24");
  svg.setAttribute("height", "24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  path.setAttribute("d", SOCIAL_ICONS[name] || "");
  svg.appendChild(path);

  return svg;
}


/* =========================================================
   26. CONTACTS
========================================================= */

function renderContacts() {
  const config = SITE_CONFIG.contacts;

  if (!isEnabled(config)) return;

  const manager = config.manager || {};
  const social = config.social || {};
  const address = config.address || {};
  const callButton = config.callButton || {};

  const phone = getSafePhone(manager.phone);

  const socialItems = [
    { id: "vk", label: "ВКонтакте" },
    { id: "telegram", label: "Telegram" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "viber", label: "Viber" },
    { id: "tiktok", label: "TikTok" }
  ].filter((item) => {
    return hasText(social[item.id]) &&
      Boolean(getSafeExternalUrl(social[item.id]));
  });

  const hasManager = isEnabled(manager) &&
    (hasText(manager.name) || Boolean(phone));

  const hasAddress = isEnabled(address) &&
    hasText(address.text);

  if (!hasManager && !socialItems.length && !hasAddress) {
    return;
  }

  const section = document.createElement("section");
  section.className = "contacts section";
  section.id = "contacts";

  const container = document.createElement("div");
  container.className = "container";

  const intro = document.createElement("div");
  intro.className = "section-intro";

  const eyebrow = document.createElement("span");
  eyebrow.className = "section-eyebrow";
  eyebrow.textContent = "СВЯЗЬ С НАМИ";

  const title = document.createElement("h2");
  title.className = "section-title";
  title.textContent = "Давайте обсудим вашу запись";

  intro.append(eyebrow, title);

  const grid = document.createElement("div");
  grid.className = "contacts__grid";

  if (hasManager) {
    const card = document.createElement("div");
    card.className = "contacts__manager";

    if (hasText(manager.label)) {
      const label = document.createElement("span");
      label.className = "contacts__label";
      label.textContent = cleanText(manager.label);
      card.appendChild(label);
    }

    if (hasText(manager.name)) {
      const name = document.createElement("h3");
      name.className = "contacts__name";
      name.textContent = cleanText(manager.name);
      card.appendChild(name);
    }

    if (phone) {
      const phoneLink = document.createElement("a");
      phoneLink.className = "contacts__phone";
      phoneLink.href = `tel:${phone}`;
      phoneLink.textContent = cleanText(manager.phone);
      card.appendChild(phoneLink);

      if (isEnabled(callButton)) {
        const button = document.createElement("a");
        button.className = "button button--primary contacts__call";
        button.href = `tel:${phone}`;
        button.textContent = hasText(callButton.text)
          ? cleanText(callButton.text)
          : "Позвонить";

        card.appendChild(button);
      }
    }

    grid.appendChild(card);
  }

  if (socialItems.length) {
    const socialCard = document.createElement("div");
    socialCard.className = "contacts__social";

    const socialTitle = document.createElement("h3");
    socialTitle.className = "contacts__subheading";
    socialTitle.textContent = "Мы на связи";

    const socialList = document.createElement("div");
    socialList.className = "contacts__social-list";

    socialItems.forEach((item) => {
      const link = document.createElement("a");
      link.className = `social-link social-link--${item.id}`;
      link.href = getSafeExternalUrl(social[item.id]);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", item.label);

      link.appendChild(createSocialIcon(item.id));

      socialList.appendChild(link);
    });

    socialCard.append(socialTitle, socialList);
    grid.appendChild(socialCard);
  }

  if (hasAddress) {
    const addressCard = document.createElement("div");
    addressCard.className = "contacts__address";

    const addressTitle = document.createElement("h3");
    addressTitle.className = "contacts__subheading";
    addressTitle.textContent = "Наш адрес";

    const addressText = document.createElement("p");
    addressText.className = "contacts__address-text";
    addressText.textContent = cleanText(address.text);

    addressCard.append(addressTitle, addressText);

    const mapUrl = getSafeExternalUrl(address.mapUrl);

    if (mapUrl) {
      const mapLink = document.createElement("a");
      mapLink.className = "contacts__map-link";
      mapLink.href = mapUrl;
      mapLink.target = "_blank";
      mapLink.rel = "noopener noreferrer";
      mapLink.textContent = "Открыть карту";
      addressCard.appendChild(mapLink);
    }

    grid.appendChild(addressCard);
  }

  container.append(intro, grid);
  section.appendChild(container);
  contentRoot.appendChild(section);
}


/* =========================================================
   27. FOOTER
========================================================= */

function renderFooter() {
  const config = SITE_CONFIG.footer;

  if (!isEnabled(config) || !footerRoot) return;

  footerRoot.replaceChildren();

  const footer = document.createElement("footer");
  footer.className = "site-footer";

  const container = document.createElement("div");
  container.className = "container site-footer__inner";

  const brand = document.createElement("div");
  brand.className = "site-footer__brand";

  const name = document.createElement("a");
  name.className = "site-footer__logo";
  name.href = "#top";
  name.textContent = cleanText(
    SITE_CONFIG.general?.name || "TIREPOINT"
  );

  brand.appendChild(name);

  if (hasText(config.description)) {
    const description = document.createElement("p");
    description.className = "site-footer__description";
    description.textContent = cleanText(config.description);
    brand.appendChild(description);
  }

  const bottom = document.createElement("div");
  bottom.className = "site-footer__bottom";

  const copyright = document.createElement("span");
  copyright.className = "site-footer__copyright";
  copyright.textContent =
    `© ${new Date().getFullYear()} ${cleanText(
      SITE_CONFIG.general?.name || "TIREPOINT"
    )}`;

  bottom.appendChild(copyright);

  const privacy = config.privacyLink || {};

  if (isEnabled(privacy) && hasText(privacy.url)) {
    const privacyUrl = cleanText(privacy.url);
    const privacyLink = document.createElement("a");

    if (
      privacyUrl.startsWith("#") ||
      privacyUrl.startsWith("./") ||
      privacyUrl.startsWith("../") ||
      privacyUrl.startsWith("/")
    ) {
      privacyLink.href = privacyUrl;
    } else {
      const safeUrl = getSafeExternalUrl(privacyUrl);
      if (safeUrl) {
        privacyLink.href = safeUrl;
        privacyLink.target = "_blank";
        privacyLink.rel = "noopener noreferrer";
      }
    }

    if (privacyLink.href) {
      privacyLink.className = "site-footer__privacy";
      privacyLink.textContent = hasText(privacy.text)
        ? cleanText(privacy.text)
        : "Политика конфиденциальности";

      bottom.appendChild(privacyLink);
    }
  }

  container.append(brand, bottom);
  footer.appendChild(container);
  footerRoot.appendChild(footer);
}


/* =========================================================
   28. FLOATING CONTROLS
========================================================= */

function renderFloatingControls() {
  const wrapper = document.createElement("div");
  wrapper.className = "floating-controls";

  const topButton = document.createElement("button");
  topButton.className = "floating-controls__button floating-controls__top";
  topButton.type = "button";
  topButton.setAttribute("aria-label", "Наверх");
  topButton.textContent = "↑";

  topButton.addEventListener("click", () => {
    const top = document.getElementById("top");

    if (top) {
      top.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  });

  wrapper.appendChild(topButton);

  if (document.getElementById("services")) {
    const servicesButton = document.createElement("button");

    servicesButton.className =
      "floating-controls__button floating-controls__services";

    servicesButton.type = "button";
    servicesButton.textContent = "Услуги";
    servicesButton.setAttribute("aria-label", "Перейти к услугам");

    servicesButton.addEventListener("click", () => {
      document.getElementById("services")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });

    wrapper.appendChild(servicesButton);
  }

  document.body.appendChild(wrapper);

  const updateVisibility = () => {
    wrapper.classList.toggle(
      "is-visible",
      window.scrollY > 350
    );
  };

  window.addEventListener("scroll", updateVisibility, {
    passive: true
  });

  updateVisibility();
}


/* =========================================================
   29. SAFE INTERNAL NAVIGATION
========================================================= */

function validateInternalLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const href = link.getAttribute("href");

    if (!href || href === "#") return;

    const targetId = decodeURIComponent(href.slice(1));

    if (!document.getElementById(targetId)) {
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-unavailable");

      link.addEventListener("click", (event) => {
        event.preventDefault();
      });
    }
  });
}


/* =========================================================
   30. APPLICATION STARTUP
========================================================= */

function startSite() {
  if (!headerRoot || !contentRoot || !footerRoot || !overlayRoot) {
    console.error(
      "TIREPOINT: Не найдены обязательные контейнеры сайта."
    );
    return;
  }

  try {
    applySiteSettings();

    renderHeader();

    contentRoot.replaceChildren();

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

    validateInternalLinks();

    document.documentElement.classList.add("site-ready");

  } catch (error) {
    console.error("TIREPOINT: Ошибка запуска сайта.", error);
  }
}


/* =========================================================
   31. START
========================================================= */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startSite, {
    once: true
  });
} else {
  startSite();
}