
(() => {
  "use strict";

  /* =========================================
     TIREPOINT — MAIN SCRIPT
     All interactive site behavior.
  ========================================= */

  const CONFIG = window.TIREPOINT_CONFIG || {};
  const SERVICES = Array.isArray(window.TIREPOINT_SERVICES)
    ? window.TIREPOINT_SERVICES
    : [];

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));

  const make = (tag, className = "", text = "") => {
    const element = document.createElement(tag);

    if (className) element.className = className;

    if (text !== undefined && text !== null) {
      element.textContent = String(text);
    }

    return element;
  };

  const setVisible = (element, visible) => {
    if (element) element.hidden = !visible;
  };

  const reduceMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cleanPhone = value =>
    String(value || "").replace(/[^\d+]/g, "");

  const validPhone = value =>
    cleanPhone(value).replace(/\D/g, "").length >= 5;

  const safeUrl = value => {
    if (typeof value !== "string" || !value.trim()) return "";

    try {
      const url = new URL(value.trim(), window.location.href);

      if (
        url.protocol === "https:" ||
        url.protocol === "http:"
      ) {
        return url.href;
      }
    } catch {
      return "";
    }

    return "";
  };

  const scrollToElement = element => {
    if (!element) return;

    element.scrollIntoView({
      behavior: reduceMotion() ? "auto" : "smooth",
      block: "start"
    });
  };


  /* =========================================
     1. CONFIGURATION TEXT
  ========================================= */

  function getConfigValue(path) {
    return path.split(".").reduce(
      (value, key) => value && value[key],
      CONFIG
    );
  }

  function renderConfigTexts() {
    $$("[data-config]").forEach(element => {
      const value = getConfigValue(element.dataset.config);

      if (typeof value === "string" && value.trim()) {
        element.textContent = value;
      }
    });
  }

  function renderCompany() {
    const company = CONFIG.company || {};
    const hero = CONFIG.hero || {};
    const about = CONFIG.about || {};

    const companyName =
      company.shortName || company.name || "TIREPOINT";

    $$(".brand__name").forEach(element => {
      element.textContent = companyName;
    });

    const titleTop = $('[data-config="hero.titleTop"]');
    const titleBottom = $('[data-config="hero.titleBottom"]');

    if (titleTop && hero.titleTop) {
      titleTop.textContent = String(hero.titleTop)
        .replace(/[.!?]+$/, "");
    }

    if (titleBottom && hero.titleBottom) {
      titleBottom.textContent = String(hero.titleBottom)
        .replace(/[.!?]+$/, "");
    }

    const heroBackground = $(".hero__background");
    const heroImage = String(hero.image || "").trim();

    if (heroBackground && heroImage) {
      heroBackground.style.backgroundImage =
        `url("${heroImage.replace(/["\\]/g, "")}")`;
    }

    const aboutImage = $(".about__image");

    if (aboutImage && about.image) {
      aboutImage.src = about.image;
    }

    if (aboutImage && about.imageAlt) {
      aboutImage.alt = about.imageAlt;
    }

    document.title =
      `${company.name || "TIREPOINT"} — шиномонтаж и обслуживание колёс`;
  }

  function renderAbout() {
    const container = $(".about__text");

    const paragraphs = Array.isArray(CONFIG.about?.paragraphs)
      ? CONFIG.about.paragraphs
      : [];

    if (!container || !paragraphs.length) return;

    container.replaceChildren();

    paragraphs.forEach(text => {
      if (typeof text !== "string" || !text.trim()) return;

      container.appendChild(
        make("p", "about__paragraph", text)
      );
    });
  }


  /* =========================================
     2. SVG HELPERS
  ========================================= */

  function appendSafeSvg(container, markup) {
    if (typeof markup !== "string" || !markup.trim()) return;

    const parsed = new DOMParser().parseFromString(
      markup,
      "image/svg+xml"
    );

    const svg = parsed.documentElement;

    if (
      svg.nodeName.toLowerCase() !== "svg" ||
      parsed.querySelector("parsererror") ||
      svg.querySelector("script, foreignObject, iframe, object, embed")
    ) {
      return;
    }

    [svg, ...svg.querySelectorAll("*")].forEach(node => {
      Array.from(node.attributes).forEach(attribute => {
        if (
          /^on/i.test(attribute.name) ||
          /javascript:/i.test(attribute.value)
        ) {
          node.removeAttribute(attribute.name);
        }
      });
    });

    container.appendChild(document.importNode(svg, true));
  }

  function createSvg(markup, className = "") {
    const wrapper = make("span", className);
    appendSafeSvg(wrapper, markup);
    return wrapper;
  }

  const ICONS = {
    phone: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 3H4.5C3.7 3 3 3.7 3 4.5C3 13.6 10.4 21 19.5 21C20.3 21 21 20.3 21 19.5V17L16.5 14.8L14 17.3C10.8 15.9 8.1 13.2 6.7 10L9.2 7.5L7 3Z"
          stroke="currentColor" stroke-width="1.6"
          stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,

    arrow: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12H19M12 5L19 12L12 19"
          stroke="currentColor" stroke-width="1.8"
          stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,

    vk: `
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M17.3 23.2c-7.7 0-12.1-5.3-12.3-14.2h3.9c.1 6.5 3 9.2 5.2 9.8V9h3.7v5.6c2.2-.2 4.5-2.7 5.3-5.6h3.7c-.6 3.5-3.1 6-4.9 7 1.8.8 4.6 3 5.7 7.2h-4.1c-.9-2.8-3-4.9-5.7-5.2v5.2h-.5Z"/>
      </svg>
    `,

    telegram: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M26.7 6.2 22.8 25c-.3 1.3-1.1 1.6-2.2 1L14.2 21l-3.1 3c-.3.3-.6.6-1.2.6l.5-6.7 12.2-11c.5-.5-.1-.7-.8-.3L6.7 16.2.1 14.1c-1.4-.4-1.4-1.4.3-2L25 2.7c1.1-.4 2.1.3 1.7 3.5Z"
          fill="currentColor" transform="translate(2 2) scale(.9)"/>
      </svg>
    `,

    whatsapp: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 3.5A12 12 0 0 0 5.7 21.7L4 28l6.5-1.7A12 12 0 1 0 16 3.5Z"
          stroke="currentColor" stroke-width="2"
          stroke-linejoin="round"/>
        <path d="M11.2 9.7c-.5-.9-1-.9-1.4-.9h-.8c-.3 0-.8.1-1.2.6-.4.5-1.5 1.5-1.5 3.6s1.5 4.1 1.7 4.4c.2.3 2.9 4.6 7.1 6.2 3.5 1.4 4.2 1.1 5 .9.8-.1 2.5-1 2.9-2 .4-1 .4-1.8.3-2-.1-.2-.4-.3-.9-.6l-2.8-1.3c-.4-.2-.7-.2-1 .2l-1.3 1.5c-.2.3-.5.3-.9.1a11.2 11.2 0 0 1-3.3-2 12.4 12.4 0 0 1-2.3-2.9c-.2-.4 0-.6.2-.8l.7-.9c.2-.3.3-.5.5-.8.1-.3 0-.6 0-.8l-1.2-2.7Z"
          fill="currentColor" transform="translate(5 4) scale(.72)"/>
      </svg>
    `,

    viber: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M8 4.5C5.5 5.2 4 7.1 4 10c0 10 8 18 18 18 2.9 0 4.8-1.5 5.5-4l-5.7-4.1-3.5 3.4c-4.1-1.6-7.5-5-9.1-9.1L12.6 11 8 4.5Z"
          fill="currentColor"/>
        <path d="M17 7c4.4.5 7.5 3.6 8 8M17 11c2 .3 3.7 2 4 4"
          stroke="currentColor" stroke-width="1.7"
          stroke-linecap="round"/>
      </svg>
    `,

    tiktok: `
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M19 4v15.1a5.1 5.1 0 1 1-4-5V10a9 9 0 1 0 8 9V12c2 1.4 4.1 2.1 6 2.1V10c-4.1-.2-7.1-2.3-8-6Z"
          fill="currentColor"/>
      </svg>
    `,

    clock: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/>
        <path d="M12 7v5l3.5 2" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round"/>
      </svg>
    `,

    location: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
          stroke="currentColor" stroke-width="1.6"/>
        <circle cx="12" cy="10" r="2.5"
          stroke="currentColor" stroke-width="1.6"/>
      </svg>
    `
  };


  /* =========================================
     3. SERVICES
  ========================================= */

  function renderServices() {
    const container = $("#services-grid");
    if (!container) return;

    container.replaceChildren();

    SERVICES
      .filter(service => service && service.visible !== false)
      .forEach((service, index) => {
        const card = make("article", "service-card reveal");
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-pressed", "false");
        card.setAttribute(
          "aria-label",
          `${service.title || "Услуга"} — выбрать карточку`
        );

        const top = make("div", "service-card__top");

        top.append(
          make(
            "span",
            "service-card__index",
            String(index + 1).padStart(2, "0")
          ),
          make("span", "service-card__selected", "")
        );

        const icon = createSvg(
          service.icon,
          "service-card__icon"
        );

        const content = make("div", "service-card__content");

        content.append(
          make("h3", "service-card__title", service.title || "Услуга"),
          make("p", "service-card__description", service.description || "")
        );

        if (
          service.price !== undefined &&
          service.price !== null &&
          service.price !== ""
        ) {
          const amount = Number(service.price);

          const formatted = Number.isFinite(amount)
            ? new Intl.NumberFormat("ru-RU").format(amount)
            : String(service.price);

          content.appendChild(
            make(
              "div",
              "service-card__price",
              `${service.priceLabel || "от"} ${formatted} ${service.currency || "₽"}`
            )
          );
        }

        card.append(top, icon, content);
        container.appendChild(card);
      });

    initSelectableCards(container, ".service-card");
  }


  /* =========================================
     4. SELECTABLE CARDS
  ========================================= */

  function initSelectableCards(container, selector) {
    if (!container) return;

    const cards = $$(selector, container);

    const selectCard = card => {
      const wasSelected = card.classList.contains("is-selected");

      cards.forEach(item => {
        item.classList.remove("is-selected");
        item.setAttribute("aria-pressed", "false");
      });

      if (!wasSelected) {
        card.classList.add("is-selected");
        card.setAttribute("aria-pressed", "true");
      }
    };

    cards.forEach(card => {
      card.addEventListener("click", () => {
        selectCard(card);
      });

      card.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;

        event.preventDefault();
        selectCard(card);
      });
    });
  }


  /* =========================================
     5. ADVANTAGES
  ========================================= */

  function makeAdvantageIcon(name) {
    const drawings = {
      clock:
        '<circle cx="24" cy="24" r="16"/><path d="M24 14V24L31 28"/>',

      balance:
        '<path d="M24 8V40M10 15H38M14 15L7 29H21L14 15ZM34 15L27 29H41L34 15Z"/><path d="M17 40H31"/>',

      equipment:
        '<path d="M10 38L38 10M29 9L39 19M8 29L19 40"/><path d="M14 34L34 14"/>',

      message:
        '<path d="M9 12H39V33H22L13 40V33H9V12Z"/><path d="M16 21H32M16 27H28"/>',

      shield:
        '<path d="M24 7L38 13V23C38 32 32 38 24 42C16 38 10 32 10 23V13L24 7Z"/><path d="M17 24L22 29L32 18"/>',

      garage:
        '<path d="M7 21L24 9L41 21V40H7V21Z"/><path d="M14 25H34V40H14V25Z"/><path d="M14 30H34M14 35H34"/>',

      wrench:
        '<path d="M29 10A11 11 0 0 0 17 24L8 33L15 40L24 31A11 11 0 0 0 38 19L31 26L23 18L29 10Z"/>',

      check:
        '<circle cx="24" cy="24" r="16"/><path d="M15 24L21 30L34 17"/>'
    };

    const svg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg"
    );

    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const template = document.createElement("template");
    template.innerHTML = drawings[name] || drawings.check;

    svg.appendChild(template.content.cloneNode(true));

    const wrapper = make("span", "advantage-card__icon");
    wrapper.appendChild(svg);

    return wrapper;
  }

  function renderAdvantages() {
    const container = $("#advantages-grid");
    if (!container) return;

    container.replaceChildren();

    const advantages = Array.isArray(CONFIG.advantages)
      ? CONFIG.advantages
      : [];

    advantages
      .filter(item => item && item.visible !== false)
      .forEach((item, index) => {
        const card = make("article", "advantage-card reveal");

        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-pressed", "false");
        card.setAttribute(
          "aria-label",
          `${item.title || "Преимущество"} — выбрать карточку`
        );

        const top = make("div", "advantage-card__top");

        const number = make(
          "span",
          "advantage-card__number",
          String(index + 1)
        );

        number.setAttribute("aria-label", `Пункт ${index + 1}`);

        top.append(
          makeAdvantageIcon(item.icon),
          number,
          make("span", "advantage-card__selected", "")
        );

        card.appendChild(top);

        card.append(
          make("h3", "advantage-card__title", item.title || ""),
          make(
            "p",
            "advantage-card__description",
            item.description || ""
          )
        );

        if (item.demonstration) {
          card.appendChild(
            make("span", "advantage-card__demo", "ДЕМО-ПУНКТ")
          );
        }

        container.appendChild(card);
      });

    initSelectableCards(container, ".advantage-card");
  }


  /* =========================================
     6. PHONE NUMBERS
  ========================================= */

  function getPhones() {
    const phones = CONFIG.phones || {};

    return ["manager", "director"]
      .map(key => ({
        key,
        ...(phones[key] || {})
      }))
      .filter(item => validPhone(item.number));
  }

  function getPreferredPhone() {
    const phones = getPhones();

    return phones.find(item => item.key === "manager") || phones[0] || null;
  }

  function createPhoneLink(item, className = "phone-item") {
    const link = make("a", className);

    link.href = `tel:${cleanPhone(item.number)}`;

    const role = item.label ||
      (item.key === "manager" ? "Менеджер" : "Руководитель");

    link.append(
      make("span", "phone-item__role", role),
      make("span", "phone-item__number", item.number),
      createSvg(ICONS.arrow, "phone-item__arrow")
    );

    link.setAttribute(
      "aria-label",
      `Позвонить: ${role}, ${item.number}`
    );

    return link;
  }

  function renderPhones() {
    const phones = getPhones();
    const preferred = getPreferredPhone();

    const list = $("#phone-list");
    const footer = $("#footer-contacts");

    if (list) {
      list.replaceChildren();

      phones.forEach(item => {
        list.appendChild(createPhoneLink(item));
      });

      setVisible(list, phones.length > 0);
    }

    if (footer) {
      footer.replaceChildren();

      phones.forEach(item => {
        const link = make(
          "a",
          "footer-phone",
          `${item.label || item.key}: ${item.number}`
        );

        link.href = `tel:${cleanPhone(item.number)}`;
        footer.appendChild(link);
      });
    }

    $$("[data-phone-link], [data-call-button]").forEach(link => {
      if (!preferred) {
        setVisible(link, false);
        link.removeAttribute("href");
        return;
      }

      link.href = `tel:${cleanPhone(preferred.number)}`;
      setVisible(link, true);
    });

    $$("[data-phone-text]").forEach(element => {
      element.textContent = preferred ? preferred.number : "";
    });
  }


  /* =========================================
     7. SOCIAL NETWORKS
  ========================================= */

  const SOCIAL_ITEMS = [
    { key: "vk", icon: ICONS.vk },
    { key: "telegram", icon: ICONS.telegram },
    { key: "whatsapp", icon: ICONS.whatsapp },
    { key: "viber", icon: ICONS.viber },
    { key: "tiktok", icon: ICONS.tiktok }
  ];

  function getSocialHref(key, rawValue) {
    const raw = String(rawValue || "").trim();

    if (!raw) return "";

    if (key === "whatsapp" && /^[+\d\s()\-]+$/.test(raw)) {
      const digits = raw.replace(/\D/g, "");
      return digits.length >= 5 ? `https://wa.me/${digits}` : "";
    }

    if (key === "viber" && /^viber:\/\//i.test(raw)) {
      return raw;
    }

    if (/^(https?:\/\/|viber:\/\/)/i.test(raw)) {
      if (/^viber:\/\//i.test(raw)) return raw;
      return safeUrl(raw);
    }

    return "";
  }

  function renderSocialLinks() {
    const container = $("#social-links");
    if (!container) return;

    container.replaceChildren();

    const social = CONFIG.social || {};

    SOCIAL_ITEMS.forEach(definition => {
      const item = social[definition.key];

      if (!item || item.enabled === false) return;

      const href = getSocialHref(definition.key, item.url);

      if (!href) return;

      const name = item.name || definition.key;

      const link = make(
        "a",
        `social-link social-link--${definition.key}`
      );

      link.href = href;
      link.setAttribute("aria-label", name);
      link.setAttribute("title", name);

      const icon = createSvg(
        definition.icon,
        "social-link__icon"
      );

      const text = make("span", "social-link__name", name);
      const arrow = createSvg(ICONS.arrow, "social-link__arrow");

      link.append(icon, text, arrow);

      if (/^https?:/i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      container.appendChild(link);
    });

    setVisible(container, container.children.length > 0);

    const panel = $(".contact-panel--social");

    if (panel) {
      setVisible(panel, container.children.length > 0);
    }
  }


  /* =========================================
     8. ADDRESS AND MAP
  ========================================= */

  function renderAddress() {
    const location = CONFIG.location || {};

    const block = $("#address-block");
    const text = $("#address-text");
    const route = $("#route-button");

    const address = String(location.address || "").trim();

    if (text) text.textContent = address;

    setVisible(block, Boolean(address));

    const mapUrl = safeUrl(location.mapUrl);

    if (route && mapUrl) {
      route.href = mapUrl;
      route.target = "_blank";
      route.rel = "noopener noreferrer";
      setVisible(route, true);
    } else {
      setVisible(route, false);
    }
  }


  /* =========================================
     9. WORKING SCHEDULE
  ========================================= */

  function renderSchedule() {
    const container = $("#schedule-list");
    const panel = $("#schedule-block");

    if (!container) return;

    container.replaceChildren();

    const schedule = CONFIG.schedule || {};

    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday"
    ];

    days.forEach(key => {
      const entry = schedule[key];

      if (!entry) return;

      const label =
        typeof entry === "object" ? entry.label : key;

      const hours =
        typeof entry === "object" ? entry.hours : entry;

      if (!String(hours || "").trim()) return;

      const row = make("div", "schedule-item");

      row.append(
        make("span", "schedule-item__day", label || key),
        make("span", "schedule-item__time", hours)
      );

      if (/выходной/i.test(String(hours))) {
        row.classList.add("is-closed");
      }

      container.appendChild(row);
    });

    setVisible(panel, container.children.length > 0);
  }


  /* =========================================
     10. PHOTO GALLERY
     
     Expected config:
     CONFIG.gallery.images = [
       {
         src: "assets/images/photo-1.jpg",
         alt: "Описание фотографии",
         caption: "Подпись"
       }
     ]
  ========================================= */

  function getGalleryImages() {
    const gallery = CONFIG.gallery || {};
    const images = Array.isArray(gallery.images)
      ? gallery.images
      : [];

    return images.filter(item =>
      item &&
      typeof item.src === "string" &&
      item.src.trim()
    );
  }

  function renderGallery() {
    const track = $("#gallery-track");
    const empty = $("#gallery-empty");
    const stage = $("#gallery-stage");
    const status = $("#gallery-status");

    if (!track) return;

    track.replaceChildren();

    const images = getGalleryImages();

    if (!images.length) {
      setVisible(empty, true);
      if (stage) stage.classList.add("is-empty");
      if (status) status.textContent = "ФОТОГРАФИИ ПОКА НЕ ДОБАВЛЕНЫ";
      return;
    }

    setVisible(empty, false);

    if (stage) stage.classList.remove("is-empty");

    images.forEach((item, index) => {
      const card = make("button", "gallery__item");
      card.type = "button";

      const image = make("img", "gallery__image");
      image.src = item.src;
      image.alt = item.alt || `Фотография сервиса ${index + 1}`;
      image.loading = "lazy";
      image.draggable = false;

      const overlay = make("span", "gallery__item-overlay");
      const number = make(
        "span",
        "gallery__item-number",
        String(index + 1).padStart(2, "0")
      );

      const caption = make(
        "span",
        "gallery__item-caption",
        item.caption || item.alt || "TIREPOINT"
      );

      card.append(image, overlay, number, caption);

      card.addEventListener("click", () => {
        openGalleryViewer(item);
      });

      image.addEventListener("error", () => {
        card.remove();

        if (!track.querySelector(".gallery__item")) {
          setVisible(empty, true);
          if (stage) stage.classList.add("is-empty");
          if (status) {
            status.textContent = "ФОТОГРАФИИ ПОКА НЕ ДОБАВЛЕНЫ";
          }
        }
      });

      track.appendChild(card);
    });

    if (status) {
      status.textContent =
        `${images.length} ФОТОГРАФИЙ / TIREPOINT`;
    }

    initGalleryControls();
  }

  function openGalleryViewer(item) {
    const dialog = $("#gallery-viewer");
    const image = $("#gallery-viewer-image");
    const caption = $("#gallery-viewer-caption");

    if (!dialog || !image) return;

    image.src = item.src;
    image.alt = item.alt || "Фотография сервиса";

    if (caption) {
      caption.textContent = item.caption || item.alt || "";
    }

    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
      dialog.classList.add("is-open");
    }
  }

  function closeGalleryViewer() {
    const dialog = $("#gallery-viewer");
    const image = $("#gallery-viewer-image");

    if (!dialog) return;

    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
      dialog.classList.remove("is-open");
    }

    if (image) image.removeAttribute("src");
  }

  function initGalleryViewer() {
    const dialog = $("#gallery-viewer");
    const close = $("#gallery-viewer-close");

    if (!dialog) return;

    if (close) {
      close.addEventListener("click", closeGalleryViewer);
    }

    dialog.addEventListener("click", event => {
      if (event.target === dialog) {
        closeGalleryViewer();
      }
    });

    dialog.addEventListener("close", () => {
      const image = $("#gallery-viewer-image");
      if (image) image.removeAttribute("src");
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && dialog.open) {
        closeGalleryViewer();
      }
    });
  }

  function initGalleryControls() {
    const stage = $("#gallery-stage");
    const button = $("#gallery-pause");
    const label = $("#gallery-pause-label");

    if (!stage || !button || button.dataset.ready === "true") return;

    button.dataset.ready = "true";

    button.addEventListener("click", () => {
      const paused = !stage.classList.contains("is-paused");

      stage.classList.toggle("is-paused", paused);
      button.setAttribute("aria-pressed", String(paused));

      if (label) {
        label.textContent = paused
          ? "Продолжить движение"
          : "Остановить движение";
      }
    });

    if (reduceMotion()) {
      stage.classList.add("is-paused");
      button.setAttribute("aria-pressed", "true");

      if (label) {
        label.textContent = "Движение отключено";
      }

      button.disabled = true;
    }
  }


  /* =========================================
     11. MOBILE MENU
  ========================================= */

  function initMobileMenu() {
    const button = $(".menu-toggle");
    const menu = $("#mobile-menu");

    if (!button || !menu) return;

    const close = () => {
      menu.classList.remove("is-open");
      button.classList.remove("is-active");

      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-label", "Открыть меню");

      menu.inert = true;
      menu.setAttribute("aria-hidden", "true");
    };

    const open = () => {
      menu.classList.add("is-open");
      button.classList.add("is-active");

      button.setAttribute("aria-expanded", "true");
      button.setAttribute("aria-label", "Закрыть меню");

      menu.inert = false;
      menu.setAttribute("aria-hidden", "false");
    };

    button.addEventListener("click", () => {
      const isOpen = menu.classList.contains("is-open");

      if (isOpen) close();
      else open();
    });

    menu.inert = true;
    menu.setAttribute("aria-hidden", "true");

    $$('a[href^="#"]', menu).forEach(link => {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") close();
    });

    document.addEventListener("click", event => {
      if (
        !menu.contains(event.target) &&
        !button.contains(event.target)
      ) {
        close();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) close();
    });
  }


  /* =========================================
     12. SMOOTH ANCHOR SCROLL
  ========================================= */

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const selector = link.getAttribute("href");

        if (!selector || selector === "#") return;

        let target = null;

        try {
          target = $(selector);
        } catch {
          return;
        }

        if (!target) return;

        event.preventDefault();
        scrollToElement(target);
      });
    });
  }


  /* =========================================
     13. REVEAL ANIMATIONS
  ========================================= */

  function initReveal() {
    const elements = $$(".reveal");

    if (!elements.length) return;

    if (
      reduceMotion() ||
      !("IntersectionObserver" in window)
    ) {
      elements.forEach(element => {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -28px 0px"
      }
    );

    elements.forEach(element => observer.observe(element));
  }


  /* =========================================
     14. IMAGE FALLBACK
  ========================================= */

  function initImages() {
    const image = $(".about__image");
    const placeholder = $(".about__image-placeholder");

    if (!image) return;

    const showFallback = () => {
      image.classList.add("image-error");
      setVisible(placeholder, true);
    };

    const hideFallback = () => {
      image.classList.remove("image-error");
      setVisible(placeholder, false);
    };

    image.addEventListener("error", showFallback);
    image.addEventListener("load", hideFallback);

    if (image.complete) {
      if (image.naturalWidth > 0) hideFallback();
      else showFallback();
    }
  }


  /* =========================================
     15. FLOATING SCROLL CONTROLS
  ========================================= */

  function initScrollControls() {
    const controls = $(".scroll-controls");
    const up = $(".scroll-controls__button--up");
    const down = $(".scroll-controls__button--down");

    if (!controls) return;

    const getNextSection = () => {
      const sections = $$("main > section");
      const currentPosition = window.scrollY + window.innerHeight * 0.45;

      return sections.find(section => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        const bottom = top + section.offsetHeight;

        return bottom > currentPosition + 80;
      });
    };

    const update = () => {
      const scrollable =
        document.documentElement.scrollHeight > window.innerHeight + 200;

      controls.classList.toggle(
        "is-visible",
        scrollable && window.scrollY > 240
      );

      const atTop = window.scrollY < 120;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;

      if (up) {
        up.disabled = atTop;
        up.setAttribute(
          "aria-label",
          atTop ? "Вы на верхней части страницы" : "Прокрутить вверх"
        );
      }

      if (down) {
        down.disabled = atBottom;
        down.setAttribute(
          "aria-label",
          atBottom ? "Вы внизу страницы" : "Прокрутить к следующему разделу"
        );
      }
    };

    if (up) {
      up.addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion() ? "auto" : "smooth"
        });
      });
    }

    if (down) {
      down.addEventListener("click", () => {
        const next = getNextSection();

        if (next) {
          scrollToElement(next);
        } else {
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: reduceMotion() ? "auto" : "smooth"
          });
        }
      });
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    update();
  }


  /* =========================================
     16. HEADER SCROLL STATE
  ========================================= */

  function initHeader() {
    const header = $(".header");

    if (!header) return;

    const update = () => {
      header.classList.toggle(
        "is-scrolled",
        window.scrollY > 24
      );
    };

    window.addEventListener("scroll", update, {
      passive: true
    });

    update();
  }


  /* =========================================
     17. FOOTER YEAR
  ========================================= */

  function initCurrentYear() {
    const year = $("#current-year");

    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }


  /* =========================================
     18. INITIALIZATION
  ========================================= */

  function init() {
    renderConfigTexts();
    renderCompany();
    renderAbout();

    renderServices();
    renderAdvantages();

    renderPhones();
    renderSocialLinks();
    renderAddress();
    renderSchedule();

    renderGallery();

    initGalleryViewer();
    initMobileMenu();
    initSmoothScroll();
    initImages();

    initScrollControls();
    initHeader();
    initCurrentYear();

    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }

})();