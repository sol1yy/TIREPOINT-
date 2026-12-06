
/* =========================================
   TIREPOINT — SERVICES
   js/services.js

   Добавление и удаление услуг:
   редактируйте только этот массив.
========================================= */

window.TIREPOINT_SERVICES = [

  /* 1. СЕЗОННАЯ ЗАМЕНА ШИН */

  {
    visible: true,

    title: "Сезонная замена шин",

    description:
      "Демонтаж и установка шин при переходе на летний или зимний комплект.",

    price: 1500,

    priceLabel: "от",

    currency: "₽",

    icon: `
      <svg viewBox="0 0 48 48" fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="18"
          stroke="currentColor" stroke-width="2.5"/>
        <circle cx="24" cy="24" r="8"
          stroke="currentColor" stroke-width="2.5"/>
        <path d="M24 6V16M24 32V42M6 24H16M32 24H42"
          stroke="currentColor" stroke-width="2.5"
          stroke-linecap="round"/>
        <path d="M11.3 11.3L18.3 18.3M29.7 29.7L36.7 36.7M36.7 11.3L29.7 18.3M18.3 29.7L11.3 36.7"
          stroke="currentColor" stroke-width="1.5"
          stroke-linecap="round"/>
      </svg>
    `
  },


  /* 2. БАЛАНСИРОВКА */

  {
    visible: true,

    title: "Балансировка",

    description:
      "Проверка распределения массы колеса и устранение дисбаланса.",

    price: 600,

    priceLabel: "от",

    currency: "₽",

    icon: `
      <svg viewBox="0 0 48 48" fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="18"
          stroke="currentColor" stroke-width="2.5"/>
        <circle cx="24" cy="24" r="6"
          stroke="currentColor" stroke-width="2.5"/>
        <path d="M24 6V18M24 30V42M6 24H18M30 24H42"
          stroke="currentColor" stroke-width="2.5"
          stroke-linecap="round"/>
        <path d="M14 14L18 18M30 30L34 34M34 14L30 18M18 30L14 34"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round"/>
      </svg>
    `
  },


  /* 3. РЕМОНТ ШИН */

  {
    visible: true,

    title: "Ремонт шин",

    description:
      "Устранение повреждений шин с предварительной оценкой возможности ремонта.",

    price: 500,

    priceLabel: "от",

    currency: "₽",

    icon: `
      <svg viewBox="0 0 48 48" fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <path d="M29 9L39 19L19 39L9 29L29 9Z"
          stroke="currentColor" stroke-width="2.5"
          stroke-linejoin="round"/>
        <path d="M25 13L35 23M21 17L31 27M17 21L27 31"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round"/>
        <path d="M8 40L14 34"
          stroke="currentColor" stroke-width="2.5"
          stroke-linecap="round"/>
      </svg>
    `
  },


  /* 4. ХРАНЕНИЕ ШИН */

  {
    visible: true,

    title: "Хранение шин",

    description:
      "Сезонное хранение комплекта шин при наличии соответствующей услуги.",

    price: 2500,

    priceLabel: "от",

    currency: "₽",

    icon: `
      <svg viewBox="0 0 48 48" fill="none"
        xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="8" width="32" height="32" rx="5"
          stroke="currentColor" stroke-width="2.5"/>
        <circle cx="24" cy="24" r="9"
          stroke="currentColor" stroke-width="2.5"/>
        <circle cx="24" cy="24" r="3"
          stroke="currentColor" stroke-width="2"/>
        <path d="M24 15V21M24 27V33M15 24H21M27 24H33"
          stroke="currentColor" stroke-width="2"
          stroke-linecap="round"/>
      </svg>
    `
  }

];
