// Единый конфиг ателье и калькулятора.
// Чтобы адаптировать сайт под другую нишу (жалюзи, шкафы-купе, потолки),
// достаточно обновить параметры, ткани/материалы и ставки в этом файле.

window.ATELIER_CONFIG = {
  atelier: {
    name: 'Лён и свет',
    city: 'Москва',
    phone: '+7 (495) 742-18-30',
    phoneHref: 'tel:+74957421830',
    address: 'Столярный переулок, 3, корп. 2 (шоурум по записи)',
    hours: 'Ежедневно с 10:00 до 20:00',
    leadTime: '7-10 дней',
    developerTelegram: '@an_stelmakh',
    developerTelegramUrl: 'https://t.me/an_stelmakh',
    developerGithubUrl: 'https://github.com/Pharmacis1/len-i-svet'
  },

  products: {
    curtains: {
      id: 'curtains',
      label: 'Шторы',
      fullTitle: 'Классические шторы',
      mode: 'draped',
      sewingBase: 3000,
      sewingPerMeter: 1850,
      defaultWidth: 260,
      defaultHeight: 275
    },
    tulle: {
      id: 'tulle',
      label: 'Тюль',
      fullTitle: 'Лёгкий тюль',
      mode: 'draped',
      sewingBase: 2600,
      sewingPerMeter: 1550,
      defaultWidth: 260,
      defaultHeight: 275
    },
    roman: {
      id: 'roman',
      label: 'Римская',
      fullTitle: 'Римская штора',
      mode: 'flat',
      sewingBase: 6200,
      sewingPerMeter: 1850,
      defaultWidth: 160,
      defaultHeight: 180
    },
    roller: {
      id: 'roller',
      label: 'Рулонная',
      fullTitle: 'Рулонная штора',
      mode: 'flat',
      sewingBase: 3900,
      sewingPerMeter: 1450,
      defaultWidth: 150,
      defaultHeight: 175
    }
  },

  fabrics: {
    linen: {
      id: 'linen',
      name: 'Лён',
      pricePerM: 2900,
      textureClass: 'swatch-linen',
      svgPattern: 'url(#pat-linen)',
      opacity: 0.96,
      composition: '100% европейский умягчённый лён, 240 г/м²',
      description: 'Дышащая фактурная ткань с живой складкой. Мягко рассеивает дневной свет.',
      colors: [
        { name: 'Небелёный песок', hex: '#D6C3A5' },
        { name: 'Терракота', hex: '#B85A3A' },
        { name: 'Олива', hex: '#606C4E' },
        { name: 'Графит', hex: '#494643' }
      ]
    },
    blackout: {
      id: 'blackout',
      name: 'Блэкаут',
      pricePerM: 3400,
      textureClass: 'swatch-blackout',
      svgPattern: 'url(#pat-blackout)',
      opacity: 1.0,
      composition: 'Трёхслойное переплетение, 320 г/м², затемнение до 98%',
      description: 'Плотная матовая ткань без синтетического блеска для спальни и детской.',
      colors: [
        { name: 'Тёплый графит', hex: '#32302D' },
        { name: 'Тёмная олива', hex: '#576245' },
        { name: 'Глина', hex: '#85513E' },
        { name: 'Тауп', hex: '#9A8B7A' }
      ]
    },
    velvet: {
      id: 'velvet',
      name: 'Бархат',
      pricePerM: 4200,
      textureClass: 'swatch-velvet',
      svgPattern: 'url(#pat-velvet)',
      opacity: 1.0,
      composition: 'Матовый хлопковый бархат, 390 г/м²',
      description: 'Глубокие тени в складках, приглушает шум с улицы и согревает интерьер.',
      colors: [
        { name: 'Охра терракота', hex: '#994224' },
        { name: 'Мох', hex: '#4A553B' },
        { name: 'Бронзовый песок', hex: '#7B684E' },
        { name: 'Уголь', hex: '#2B2926' }
      ]
    },
    voile: {
      id: 'voile',
      name: 'Вуаль',
      pricePerM: 1850,
      textureClass: 'swatch-voile',
      svgPattern: 'url(#pat-voile)',
      opacity: 0.62,
      composition: 'Тонкая матовая вуаль, 75 г/м²',
      description: 'Невесомое полотно, которое сохраняет приватность днём и пропускает воздух.',
      colors: [
        { name: 'Молочный', hex: '#F3EDE2' },
        { name: 'Слоновая кость', hex: '#E4D6C1' },
        { name: 'Шалфей', hex: '#D5DEC7' },
        { name: 'Пудровая глина', hex: '#E6CBC0' }
      ]
    }
  },

  fullnessOptions: [
    { value: 1.5, label: '1.5×', note: 'Лёгкая волна' },
    { value: 2, label: '2×', note: 'Классическая складка' },
    { value: 2.5, label: '2.5×', note: 'Глубокая драпировка' }
  ],

  headerTypes: {
    tape: { id: 'tape', label: 'Шторная лента', price: 0 },
    grommets: { id: 'grommets', label: 'Люверсы', price: 2400 },
    loops: { id: 'loops', label: 'Петли', price: 1400 }
  },

  corniceTypes: {
    hidden: { id: 'hidden', label: 'Скрытый профиль', price: 4600 },
    brass: { id: 'brass', label: 'Латунь с кольцами', price: 6800 },
    graphite: { id: 'graphite', label: 'Графитовый карниз', price: 5900 }
  },

  shadeMounts: {
    inside: { id: 'inside', label: 'В проём', price: 0 },
    sash: { id: 'sash', label: 'На створку', price: 600 },
    wall: { id: 'wall', label: 'На стену', price: 900 }
  },

  shadeControls: {
    chain: { id: 'chain', label: 'Цепочка', price: 0 },
    motor: { id: 'motor', label: 'Электропривод', price: 9500 }
  },

  flatHardwareBase: {
    roman: 5200,
    roller: 3400
  },

  extras: {
    measurePrice: 0,
    measureLabel: 'Бесплатный выезд замерщика с образцами',
    installPrice: 3500,
    installLabel: 'Выездной монтаж и отпаривание'
  }
};
