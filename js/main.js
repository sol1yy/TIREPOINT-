(() => {
  "use strict";

  const CONFIG = window.TIREPOINT_CONFIG || {};
  const SERVICES = window.TIREPOINT_SERVICES || [];

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  const getValue = (path, fallback = "") => {
    const value = path.split(".").reduce((object, key) => {
      return object && object[key] !== undefined
        ? object[key]
        : undefined;
    }, CONFIG);

    return value ?? fallback;
  };

  const setText = (selector, value) => {
    const element = $(selector);

    if (element && value !== undefined && value !== null) {
      element.textContent = value;
    }
  };

  const setHTML = (selector, value) => {
    const element = $(selector);

    if (element && value !== undefined && value !== null) {
      element.innerHTML = value;
    }
  };

  const showElement = (element, visible = true) => {
    if (!element) return;

    element.hidden = !visible;
    element.style.display = visible ? "" : "none";
  };

  const cleanPhone = (phone) =>
    String(phone || "").replace(/[^\d+]/g, "");

  const isValidPhone = (phone) =>
    cleanPhone(phone).replace(/\D/g, "").length >= 5;

  const safeUrl = (value) => {
    if (!value) return "";

    try {
      const url = new URL(value, window.location.origin);

      if (["http:", "https:"].includes(url.protocol)) {
        return url.href;
      }

      return "";
    } catch {
      return "";
    }
  };

  const createElement = (tag, className, text) => {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  };

  function renderConfigTexts() {
    $$("[data-config]").forEach((element) => {
      const path = element.dataset.config;
      const value = getValue(path);

      if (value === "" || value === null) return;

      element.textContent = value;
    });
  }

  function renderCompany() {
    const company = CONFIG.company || {};
    const hero = CONFIG.hero || {};
    const about = CONFIG.about || {};

    setText("[data-company-name]", company.name);
    setText("[data-company-short-name]", company.shortName);

    setText(".hero__eyebrow", hero.eyebrow);
    setText(".hero__description", hero.description);

    setText(".about__title", about.title);
    setText(".about__description", about.description);

    const heroTitle = $(".hero__title");

    if (heroTitle) {
      const top = hero.titleTop || "";
      const bottom = hero.titleBottom || "";

      heroTitle.textContent = `${top} ${bottom}`.trim();
    }

    const description = $(".contacts__description");

    if (description && CONFIG.contacts?.description) {
      description.textContent = CONFIG.contacts.description;
    }

    const logo = $(".site-logo");

    if (logo && company.logo) {
      if (company.logo.type === "image" && company.logo.src) {
        const image = document.createElement("img");

        image.src = company.logo.src;
        image.alt = company.name || "Логотип";
        image.className = "site-logo__image";

        logo.replaceChildren(image);
      } else if (company.logo.type === "text") {
        logo.textContent = company.logo.text || company.shortName || "";
      }
    }

    const heroImage = hero.image || "assets/images/hero.jpg";
    const heroBackground = $(".hero__background");

    if (heroBackground) {
      heroBackground.style.backgroundImage =
        `url("${heroImage}")`;
    }

    const aboutImage = $(".about__image");
    const aboutImagePath = about.image || "assets/images/about.jpg";

    if (aboutImage && aboutImage.tagName === "IMG") {
      aboutImage.src = aboutImagePath;
    }

    const year = $("#current-year");

    if (year) {
      year.textContent = new Date().getFullYear();
    }

    document.title = company.name
      ? `${company.name} — шиномонтаж`
      : "TIREPOINT — шиномонтаж";
  }

  function renderAbout() {
    const about = CONFIG.about || {};
    const container = $(".about__text");

    if (!container) return;

    const paragraphs = Array.isArray(about.paragraphs)
      ? about.paragraphs
      : [];

    if (!paragraphs.length) return;

    container.replaceChildren();

    paragraphs.forEach((paragraph) => {
      if (!paragraph) return;

      container.appendChild(
        createElement("p", "about__paragraph", paragraph)
      );
    });
  }

  function renderServices() {
    const container = $("#services-grid");

    if (!container) return;

    const services = Array.isArray(SERVICES)
      ? SERVICES
      : SERVICES.items || [];

    container.replaceChildren();

    services
      .filter((service) => service && service.visible !== false)
      .forEach((service) => {
        const card = createElement("article", "service-card");

        const icon = createElement("div", "service-card__icon");

        if (service.icon) {
          icon.innerHTML = service.icon;
        }

        const content = createElement(
          "div",
          "service-card__content"
        );

        const title = createElement(
          "h3",
          "service-card__title",
          service.title || "Услуга"
        );

        const description = createElement(
          "p",
          "service-card__description",
          service.description || ""
        );

        const footer = createElement(
          "div",
          "service-card__footer"
        );

        const price = createElement(
          "span",
          "service-card__price"
        );

        const priceLabel = service.priceLabel || "от";

        if (service.price !== undefined && service.price !== "") {
          price.textContent =
            `${priceLabel} ${service.price} ${service.currency || "₽"}`;
        }

        footer.append(price);

        content.append(title, description, footer);
        card.append(icon, content);

        container.appendChild(card);
      });
  }

  function renderAdvantages() {
    const container = $("#advantages-grid");

    if (!container) return;

    const advantages = CONFIG.advantages || [];

    container.replaceChildren();

    advantages
      .filter((item) => item && item.visible !== false)
      .forEach((item, index) => {
        const card = createElement(
          "article",
          "advantage-card"
        );

        const number = createElement(
          "span",
          "advantage-card__number",
          String(index + 1).padStart(2, "0")
        );

        const title = createElement(
          "h3",
          "advantage-card__title",
          item.title || ""
        );

        const description = createElement(
          "p",
          "advantage-card__description",
          item.description || ""
        );

        card.append(number, title, description);
        container.appendChild(card);
      });
  }
    function renderPhones() {
    const container = $("#phone-list");
    const footerContainer = $("#footer-contacts");

    const phones = CONFIG.contacts?.phones || {};

    const phoneEntries = [
      {
        role: "Руководитель",
        data: phones.director
      },
      {
        role: "Менеджер",
        data: phones.manager
      }
    ].filter((item) => {
      const phone = typeof item.data === "string"
        ? item.data
        : item.data?.number;

      return isValidPhone(phone);
    });

    if (container) {
      container.replaceChildren();

      phoneEntries.forEach((item) => {
        const phone = typeof item.data === "string"
          ? item.data
          : item.data.number;

        const link = createElement(
          "a",
          "phone-item"
        );

        link.href = `tel:${cleanPhone(phone)}`;

        const role = createElement(
          "span",
          "phone-item__role",
          item.role
        );

        const number = createElement(
          "span",
          "phone-item__number",
          phone
        );

        link.append(role, number);
        container.appendChild(link);
      });

      showElement(container, phoneEntries.length > 0);
    }

    if (footerContainer) {
      footerContainer.replaceChildren();

      phoneEntries.forEach((item) => {
        const phone = typeof item.data === "string"
          ? item.data
          : item.data.number;

        const link = createElement(
          "a",
          "footer-phone",
          `${item.role}: ${phone}`
        );

        link.href = `tel:${cleanPhone(phone)}`;

        footerContainer.appendChild(link);
      });
    }

    $$("[data-phone-link]").forEach((link) => {
      const phone = phoneEntries[0];

      if (!phone) {
        showElement(link, false);
        return;
      }

      const number = typeof phone.data === "string"
        ? phone.data
        : phone.data.number;

      link.href = `tel:${cleanPhone(number)}`;
      showElement(link, true);
    });

    $$("[data-phone-text]").forEach((element) => {
      const phone = phoneEntries[0];

      if (!phone) {
        element.textContent = "";
        return;
      }

      element.textContent = typeof phone.data === "string"
        ? phone.data
        : phone.data.number;
    });

    $$("[data-call-button]").forEach((button) => {
      const phone = phoneEntries[0];

      if (!phone) {
        showElement(button, false);
        return;
      }

      const number = typeof phone.data === "string"
        ? phone.data
        : phone.data.number;

      button.href = `tel:${cleanPhone(number)}`;
      showElement(button, true);
    });
  }

  function renderSocialLinks() {
    const container = $("#social-links");

    if (!container) return;

    const social = CONFIG.contacts?.social || {};

    const platforms = [
      { key: "vk", label: "ВКонтакте" },
      { key: "telegram", label: "Telegram" },
      { key: "whatsapp", label: "WhatsApp" },
      { key: "viber", label: "Viber" },
      { key: "tiktok", label: "TikTok" }
    ];

    container.replaceChildren();

    platforms.forEach((platform) => {
      const rawValue = social[platform.key];

      if (!rawValue) return;

      let url = String(rawValue).trim();

      if (
        platform.key === "viber" &&
        url.startsWith("viber://")
      ) {
        const link = createElement(
          "a",
          "social-link",
          platform.label
        );

        link.href = url;
        link.setAttribute("aria-label", platform.label);

        container.appendChild(link);
        return;
      }

      if (
        platform.key === "whatsapp" &&
        /^\+?[\d\s()-]+$/.test(url)
      ) {
        url = `https://wa.me/${url.replace(/\D/g, "")}`;
      }

      const safe = safeUrl(url);

      if (!safe) return;

      const link = createElement(
        "a",
        `social-link social-link--${platform.key}`,
        platform.label
      );

      link.href = safe;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", platform.label);

      container.appendChild(link);
    });

    showElement(container, container.children.length > 0);
  }

  function renderAddress() {
    const location = CONFIG.contacts?.location || {};

    const addressBlock = $("#address-block");
    const addressText = $("#address-text");
    const routeButton = $("#route-button");

    const address = location.address || "";

    if (addressText) {
      addressText.textContent = address;
    }

    showElement(addressBlock, Boolean(address));

    if (routeButton) {
      const mapUrl = safeUrl(location.mapUrl);

      if (mapUrl) {
        routeButton.href = mapUrl;
        routeButton.target = "_blank";
        routeButton.rel = "noopener noreferrer";
        showElement(routeButton, true);
      } else {
        showElement(routeButton, false);
      }
    }
  }

  function renderSchedule() {
    const container = $("#schedule-list");
    const block = $("#schedule-block");

    if (!container) return;

    const schedule = CONFIG.contacts?.schedule || {};

    const days = [
      ["monday", "Понедельник"],
      ["tuesday", "Вторник"],
      ["wednesday", "Среда"],
      ["thursday", "Четверг"],
      ["friday", "Пятница"],
      ["saturday", "Суббота"],
      ["sunday", "Воскресенье"]
    ];

    container.replaceChildren();

    days.forEach(([key, label]) => {
      const value = schedule[key];

      if (!value) return;

      let hours = "";

      if (typeof value === "string") {
        hours = value;
      } else if (value.closed) {
        hours = "Выходной";
      } else {
        hours = [
          value.from || "",
          value.to ? `– ${value.to}` : ""
        ].join(" ").trim();
      }

      if (!hours) return;

      const item = createElement(
        "div",
        "schedule-item"
      );

      const day = createElement(
        "span",
        "schedule-item__day",
        label
      );

      const time = createElement(
        "span",
        "schedule-item__time",
        hours
      );

      item.append(day, time);
      container.appendChild(item);
    });

    showElement(block, container.children.length > 0);
  }

  function initTheme() {
    const button = $(".theme-toggle");

    const savedTheme = (() => {
      try {
        return localStorage.getItem("tirepoint-theme");
      } catch {
        return null;
      }
    })();

    const systemDark = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const initialTheme = savedTheme ||
      (systemDark ? "dark" : "light");

    function applyTheme(theme) {
      const normalized = theme === "dark" ? "dark" : "light";

      document.documentElement.dataset.theme = normalized;
      document.documentElement.style.colorScheme = normalized;

      if (button) {
        button.setAttribute(
          "aria-label",
          normalized === "dark"
            ? "Включить светлую тему"
            : "Включить тёмную тему"
        );

        button.setAttribute(
          "aria-pressed",
          String(normalized === "dark")
        );
      }

      try {
        localStorage.setItem("tirepoint-theme", normalized);
      } catch {
        // Хранилище может быть недоступно.
      }
    }

    applyTheme(initialTheme);

    if (button) {
      button.addEventListener("click", () => {
        const current =
          document.documentElement.dataset.theme;

        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  function initMobileMenu() {
    const button = $(".menu-toggle");
    const menu = $("#mobile-menu");

    if (!button || !menu) return;

    function closeMenu() {
      menu.classList.remove("is-open");
      button.classList.remove("is-active");

      button.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-hidden", "true");
    }

    function toggleMenu() {
      const isOpen = menu.classList.toggle("is-open");

      button.classList.toggle("is-active", isOpen);
      button.setAttribute("aria-expanded", String(isOpen));
      menu.setAttribute("aria-hidden", String(!isOpen));
    }

    button.addEventListener("click", toggleMenu);

    $$("a", menu).forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (
        !menu.contains(event.target) &&
        !button.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }
    function initReveal() {
    const elements = $$(".reveal, [data-reveal]");

    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });
  }

  function initImages() {
    $$("img").forEach((image) => {
      const handleError = () => {
        image.classList.add("image-error");

        const wrapper = image.closest(
          ".about__image-wrap, .hero__image-wrap"
        );

        if (wrapper) {
          wrapper.classList.add("has-image-error");
        }

        const fallback = image.parentElement?.querySelector(
          "[data-image-fallback]"
        );

        showElement(fallback, true);
      };

      image.addEventListener("error", handleError);

      if (image.complete && image.naturalWidth === 0) {
        handleError();
      }

      image.addEventListener("load", () => {
        image.classList.remove("image-error");

        const wrapper = image.closest(
          ".about__image-wrap, .hero__image-wrap"
        );

        wrapper?.classList.remove("has-image-error");

        const fallback = image.parentElement?.querySelector(
          "[data-image-fallback]"
        );

        showElement(fallback, false);
      });
    });
  }

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = $(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        if (history.replaceState) {
          history.replaceState(null, "", targetId);
        }
      });
    });
  }

  function initFloatingNavigation() {
    const navigation = $(".floating-nav");

    if (!navigation) return;

    const update = () => {
      navigation.classList.toggle(
        "is-visible",
        window.scrollY > 450
      );
    };

    window.addEventListener("scroll", update, {
      passive: true
    });

    update();
  }

  function initHeroScroll() {
    const hero = $(".hero");

    if (!hero) return;

    const background = $(".hero__background", hero);

    if (!background) return;

    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY;

      if (scrollY < window.innerHeight) {
        background.style.transform =
          `translate3d(0, ${scrollY * 0.16}px, 0)`;
      }

      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (ticking) return;

      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
  }

  function initCurrentYear() {
    const element = $("#current-year");

    if (element) {
      element.textContent = new Date().getFullYear();
    }
  }

  function initExternalLinks() {
    $$('a[target="_blank"]').forEach((link) => {
      link.rel = "noopener noreferrer";
    });
  }

  function initHeaderScroll() {
    const header = $(".site-header");

    if (!header) return;

    const update = () => {
      header.classList.toggle(
        "is-scrolled",
        window.scrollY > 30
      );
    };

    window.addEventListener("scroll", update, {
      passive: true
    });

    update();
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

    initTheme();
    initMobileMenu();

    initReveal();
    initImages();
    initSmoothScroll();

    initFloatingNavigation();
    initHeroScroll();
    initHeaderScroll();

    initCurrentYear();
    initExternalLinks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
