
(() => {
  "use strict";

  const CONFIG = window.TIREPOINT_CONFIG || {};
  const SERVICES = Array.isArray(window.TIREPOINT_SERVICES)
    ? window.TIREPOINT_SERVICES
    : [];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  };

  const setVisible = (element, visible) => {
    if (element) element.hidden = !visible;
  };

  const getPhone = value => String(value || "").replace(/[^\d+]/g, "");
  const isPhoneValid = value => getPhone(value).replace(/\D/g, "").length >= 5;

  const safeWebUrl = value => {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim(), window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  };

  function renderConfigTexts() {
    $$('[data-config]').forEach(element => {
      const path = element.dataset.config.split(".");
      const value = path.reduce((object, key) => object && object[key], CONFIG);
      if (typeof value === "string" && value.trim()) {
        element.textContent = value;
      }
    });
  }

  function renderCompany() {
    const company = CONFIG.company || {};
    const hero = CONFIG.hero || {};
    const about = CONFIG.about || {};
    const companyName = company.shortName || company.name || "TIREPOINT";

    $$(".brand__name").forEach(element => {
      element.textContent = companyName;
    });

    const titleTop = $('[data-config="hero.titleTop"]');
    const titleBottom = $('[data-config="hero.titleBottom"]');

    if (titleTop && hero.titleTop) {
      titleTop.textContent = String(hero.titleTop).replace(/[.!?]+$/, "");
    }

    if (titleBottom && hero.titleBottom) {
      titleBottom.textContent = String(hero.titleBottom).replace(/[.!?]+$/, "");
    }

    const heroBackground = $(".hero__background");
    const heroImage = typeof hero.image === "string" ? hero.image.trim() : "";

    if (heroBackground && heroImage && !/^javascript:/i.test(heroImage)) {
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
      if (typeof text === "string" && text.trim()) {
        container.appendChild(
          make("p", "about__paragraph", text)
        );
      }
    });
  }

  function appendServiceIcon(container, markup) {
    if (typeof markup !== "string" || !markup.trim()) return;

    const parsed = new DOMParser().parseFromString(
      markup,
      "image/svg+xml"
    );

    const svg = parsed.documentElement;

    if (
      svg.nodeName.toLowerCase() !== "svg" ||
      parsed.querySelector("parsererror")
    ) return;

    if (svg.querySelector("script, foreignObject, iframe, object, embed")) {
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

  function renderServices() {
    const container = $("#services-grid");
    if (!container) return;

    container.replaceChildren();

    SERVICES
      .filter(service => service && service.visible !== false)
      .forEach((service, index) => {
        const card = make("article", "service-card reveal");

        card.appendChild(
          make(
            "span",
            "service-card__index",
            String(index + 1).padStart(2, "0")
          )
        );

        const icon = make("div", "service-card__icon");
        appendServiceIcon(icon, service.icon);

        const content = make("div", "service-card__content");

        content.appendChild(
          make("h3", "service-card__title", service.title || "Услуга")
        );

        content.appendChild(
          make("p", "service-card__description", service.description || "")
        );

        if (
          service.price !== undefined &&
          service.price !== null &&
          service.price !== ""
        ) {
          const price = make("div", "service-card__price");
          const amount = Number(service.price);

          const formatted = Number.isFinite(amount)
            ? new Intl.NumberFormat("ru-RU").format(amount)
            : String(service.price);

          price.textContent =
            `${service.priceLabel || "от"} ${formatted} ${service.currency || "₽"}`;

          content.appendChild(price);
        }

        card.append(icon, content);
        container.appendChild(card);
      });
  }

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
        const top = make("div", "advantage-card__top");

        const number = make(
          "span",
          "advantage-card__number",
          String(index + 1)
        );

        number.setAttribute("aria-label", `Пункт ${index + 1}`);

        top.append(
          makeAdvantageIcon(item.icon),
          number
        );

        card.appendChild(top);

        card.appendChild(
          make("h3", "advantage-card__title", item.title || "")
        );

        card.appendChild(
          make("p", "advantage-card__description", item.description || "")
        );

        if (item.demonstration) {
          card.appendChild(
            make("span", "advantage-card__demo", "ДЕМО-ПУНКТ")
          );
        }

        container.appendChild(card);
      });
  }

  function getPhones() {
    const phones = CONFIG.phones || {};

    return ["manager", "director"]
      .map(key => ({
        key,
        ...(phones[key] || {})
      }))
      .filter(item => isPhoneValid(item.number));
  }

  function renderPhones() {
    const phones = getPhones();
    const list = $("#phone-list");
    const footer = $("#footer-contacts");

    const preferred =
      phones.find(item => item.key === "manager") || phones[0];

    if (list) {
      list.replaceChildren();

      phones.forEach(item => {
        const link = make("a", "phone-item");

        link.href = `tel:${getPhone(item.number)}`;

        link.append(
          make(
            "span",
            "phone-item__role",
            item.label ||
              (item.key === "manager" ? "Менеджер" : "Руководитель")
          ),
          make("span", "phone-item__number", item.number)
        );

        list.appendChild(link);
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

        link.href = `tel:${getPhone(item.number)}`;
        footer.appendChild(link);
      });
    }

    $$('[data-phone-link], [data-call-button]').forEach(link => {
      if (!preferred) {
        setVisible(link, false);
        link.removeAttribute("href");
        return;
      }

      link.href = `tel:${getPhone(preferred.number)}`;
      setVisible(link, true);
    });

    $$('[data-phone-text]').forEach(element => {
      element.textContent = preferred ? preferred.number : "";
    });
  }

  function renderSocialLinks() {
    const container = $("#social-links");
    if (!container) return;

    container.replaceChildren();

    const social = CONFIG.social || {};

    ["vk", "telegram", "whatsapp", "viber", "tiktok"].forEach(key => {
      const item = social[key];

      if (!item || item.enabled === false || !item.url) return;

      const raw = String(item.url).trim();
      let href = "";

      if (key === "viber" && /^viber:\/\//i.test(raw)) {
        href = raw;
      } else if (
        key === "whatsapp" &&
        /^[+\d\s()\-]+$/.test(raw)
      ) {
        const digits = raw.replace(/\D/g, "");

        if (digits.length >= 5) {
          href = `https://wa.me/${digits}`;
        }
      } else {
        href = safeWebUrl(raw);
      }

      if (!href) return;

      const link = make("a", `social-link social-link--${key}`);

      link.href = href;

      link.appendChild(
        make("span", "social-link__name", item.name || key)
      );

      link.setAttribute("aria-label", item.name || key);

      if (/^https?:/i.test(href)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      container.appendChild(link);
    });

    setVisible(container, container.children.length > 0);
  }

  function renderAddress() {
    const location = CONFIG.location || {};

    const block = $("#address-block");
    const text = $("#address-text");
    const route = $("#route-button");

    const address = String(location.address || "").trim();

    if (text) {
      text.textContent = address;
    }

    setVisible(block, Boolean(address));

    const mapUrl = safeWebUrl(location.mapUrl);

    if (route && mapUrl) {
      route.href = mapUrl;
      route.target = "_blank";
      route.rel = "noopener noreferrer";

      setVisible(route, true);
    } else {
      setVisible(route, false);
    }
  }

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

    button.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");

      menu.classList.toggle("is-open", open);
      button.classList.toggle("is-active", open);

      button.setAttribute("aria-expanded", String(open));
      button.setAttribute(
        "aria-label",
        open ? "Закрыть меню" : "Открыть меню"
      );

      menu.inert = !open;
      menu.setAttribute("aria-hidden", String(!open));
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
  }

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const selector = link.getAttribute("href");

        if (!selector || selector === "#") return;

        const target = $(selector);
        if (!target) return;

        event.preventDefault();

        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        target.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start"
        });
      });
    });
  }

  function initReveal() {
    const elements = $$(".reveal");

    if (!elements.length) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      reduced ||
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
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px"
      }
    );

    elements.forEach(element => {
      observer.observe(element);
    });
  }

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
      if (image.naturalWidth > 0) {
        hideFallback();
      } else {
        showFallback();
      }
    }
  }

  function initScrollControls() {
    const controls = $(".scroll-controls");
    const down = $(".scroll-controls__button--down");

    if (!controls) return;

    const update = () => {
      controls.classList.toggle(
        "is-visible",
        window.scrollY > 240
      );

      if (down) {
        const atBottom =
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 80;

        down.href = atBottom ? "#top" : "#contacts";

        down.setAttribute(
          "aria-label",
          atBottom ? "Наверх" : "К контактам"
        );
      }
    };

    window.addEventListener("scroll", update, {
      passive: true
    });

    window.addEventListener("resize", update);

    update();
  }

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

  function initCurrentYear() {
    const year = $("#current-year");

    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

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

    initMobileMenu();
    initSmoothScroll();
    initReveal();
    initImages();

    initScrollControls();
    initHeader();
    initCurrentYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }
})();