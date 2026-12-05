(() => {
  const cfg = window.ATELIER_CONFIG;
  if (!cfg) return;

  const state = {
    product: 'curtains',
    width: cfg.products.curtains.defaultWidth,
    height: cfg.products.curtains.defaultHeight,
    qty: 1,
    fabric: 'linen',
    colorHex: cfg.fabrics.linen.colors[0].hex,
    colorName: cfg.fabrics.linen.colors[0].name,
    fullness: 2,
    header: 'tape',
    cornice: 'hidden',
    shadeMount: 'inside',
    shadeControl: 'chain',
    measure: true,
    install: true
  };

  const els = {
    productTabs: document.getElementById('product-tabs'),
    inputWidth: document.getElementById('input-width'),
    inputHeight: document.getElementById('input-height'),
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    qtyValue: document.getElementById('qty-value'),
    swatchesGrid: document.getElementById('fabric-swatches-grid'),
    selectedFabricLabel: document.getElementById('selected-fabric-label'),
    drapedControls: document.getElementById('draped-controls'),
    flatControls: document.getElementById('flat-controls'),
    fullnessGroup: document.getElementById('fullness-group'),
    fullnessNote: document.getElementById('fullness-note'),
    headerGroup: document.getElementById('header-group'),
    headerNote: document.getElementById('header-note'),
    corniceGroup: document.getElementById('cornice-group'),
    shadeMountGroup: document.getElementById('shade-mount-group'),
    shadeControlGroup: document.getElementById('shade-control-group'),
    includeMeasure: document.getElementById('include-measure'),
    includeInstall: document.getElementById('include-install'),
    metersLabel: document.getElementById('meters-label'),
    priceFabric: document.getElementById('price-fabric'),
    priceSewing: document.getElementById('price-sewing'),
    priceHardware: document.getElementById('price-hardware'),
    priceInstall: document.getElementById('price-install'),
    priceTotal: document.getElementById('price-total'),
    illustrationCaption: document.getElementById('illustration-caption'),
    illustrationArea: document.getElementById('illustration-area'),
    svgMounting: document.getElementById('svg-mounting'),
    svgCurtains: document.getElementById('svg-curtains'),
    fabricsCatalog: document.getElementById('fabrics-catalog'),
    submitBtn: document.getElementById('submit-calc-btn'),
    modal: document.getElementById('lead-modal'),
    modalClose: document.getElementById('modal-close'),
    leadName: document.getElementById('lead-name'),
    leadPhone: document.getElementById('lead-phone'),
    tgMessage: document.getElementById('tg-message'),
    copyLeadBtn: document.getElementById('copy-lead-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    siteNav: document.getElementById('site-nav')
  };

  const formatRub = (n) => Math.round(n).toLocaleString('ru-RU') + ' ₽';

  function darkenHex(hex, amount) {
    const clean = hex.replace('#', '');
    const r = Math.max(0, parseInt(clean.substring(0, 2), 16) - amount);
    const g = Math.max(0, parseInt(clean.substring(2, 4), 16) - amount);
    const b = Math.max(0, parseInt(clean.substring(4, 6), 16) - amount);
    return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function clampDimensions() {
    const w = Math.max(60, Math.min(600, Number(state.width) || 260));
    const h = Math.max(80, Math.min(450, Number(state.height) || 275));
    return { w, h };
  }

  function computeQuote() {
    const { w, h } = clampDimensions();
    const product = cfg.products[state.product];
    const fabric = cfg.fabrics[state.fabric];
    const isFlat = product.mode === 'flat';
    const qty = state.qty;

    const metersPerWindow = isFlat
      ? (w / 100) * (h / 260) * 1.15
      : (w / 100) * state.fullness;

    const fabricCost = metersPerWindow * fabric.pricePerM * qty;

    let sewingPerWindow = product.sewingBase + (w / 100) * product.sewingPerMeter;
    let hardwarePerWindow = 0;

    if (isFlat) {
      const mountObj = cfg.shadeMounts[state.shadeMount];
      const ctrlObj = cfg.shadeControls[state.shadeControl];
      hardwarePerWindow = cfg.flatHardwareBase[state.product] + mountObj.price + ctrlObj.price;
    } else {
      const headerObj = cfg.headerTypes[state.header];
      const corniceObj = cfg.corniceTypes[state.cornice];
      sewingPerWindow += headerObj.price;
      hardwarePerWindow = corniceObj.price;
    }

    const sewingCost = sewingPerWindow * qty;
    const hardwareCost = hardwarePerWindow * qty;
    const installCost = state.install ? cfg.extras.installPrice * qty : 0;
    const total = fabricCost + sewingCost + hardwareCost + installCost;

    return {
      w,
      h,
      qty,
      isFlat,
      product,
      fabric,
      metersTotal: metersPerWindow * qty,
      fabricCost,
      sewingCost,
      hardwareCost,
      installCost,
      total
    };
  }

  function renderSvgWindow(quote) {
    const { fabric, isFlat } = quote;
    const baseColor = state.colorHex;
    const foldStroke = darkenHex(baseColor, 34);
    const deepFold = darkenHex(baseColor, 20);
    const opacity = state.product === 'tulle' ? Math.min(fabric.opacity, 0.58) : fabric.opacity;

    let mountHtml = '';
    if (state.product === 'roller') {
      const mountY = state.shadeMount === 'wall' ? 54 : 66;
      mountHtml = `<rect x="132" y="${mountY}" width="416" height="14" rx="2" fill="#EDE7E2" stroke="#494643" stroke-width="1.3" />`;
      if (state.shadeControl === 'motor') {
        mountHtml += `<rect x="536" y="${mountY + 2}" width="10" height="10" rx="2" fill="#994224" />`;
      }
    } else if (state.product === 'roman') {
      const mountY = state.shadeMount === 'wall' ? 52 : 64;
      mountHtml = `<rect x="132" y="${mountY}" width="416" height="9" fill="#494643" />`;
      if (state.shadeControl === 'motor') {
        mountHtml += `<rect x="538" y="${mountY + 1}" width="8" height="7" rx="1" fill="#994224" />`;
      }
    } else if (state.cornice === 'hidden') {
      mountHtml = `<rect x="90" y="42" width="500" height="8" fill="#DED9D4" stroke="#7A7672" stroke-width="0.9" />`;
    } else {
      const rodColor = state.cornice === 'brass' ? '#B9985A' : '#32302D';
      const rodStroke = state.cornice === 'brass' ? '#7D6333' : '#1D1B19';
      mountHtml = `
        <rect x="82" y="50" width="516" height="7" rx="2" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
        <circle cx="80" cy="53.5" r="6" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
        <circle cx="600" cy="53.5" r="6" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
      `;
    }
    els.svgMounting.innerHTML = mountHtml;

    let curtainHtml = '';
    const topY = state.cornice === 'hidden' ? 50 : 57;

    if (state.product === 'curtains') {
      const foldsPerSide = state.fullness === 1.5 ? 4 : state.fullness === 2 ? 6 : 8;
      const panelWidth = state.fullness === 1.5 ? 92 : state.fullness === 2 ? 112 : 128;

      const drawPanel = (startX, width) => {
        let p = `<g opacity="${opacity}">`;
        const panelStart = state.header === 'loops' ? topY + 10 : topY;
        p += `<rect x="${startX}" y="${panelStart}" width="${width}" height="${454 - panelStart}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1.2" />`;
        p += `<rect x="${startX}" y="${panelStart}" width="${width}" height="${454 - panelStart}" fill="${fabric.svgPattern}" />`;

        const step = width / foldsPerSide;
        for (let i = 1; i < foldsPerSide; i++) {
          const fx = startX + i * step;
          if (i % 2 === 1) {
            p += `<rect x="${fx - step * 0.28}" y="${panelStart + 2}" width="${step * 0.45}" height="${454 - panelStart - 3}" fill="${deepFold}" opacity="0.35" />`;
          }
          p += `<line x1="${fx}" y1="${panelStart + 2}" x2="${fx + (i % 2 === 0 ? 1.5 : -1.5)}" y2="453" stroke="${foldStroke}" stroke-width="1" opacity="0.7" />`;
        }

        if (state.header === 'grommets') {
          for (let g = 1; g < foldsPerSide; g++) {
            const gx = startX + g * step;
            p += `<circle cx="${gx}" cy="${panelStart + 10}" r="4.5" fill="#FAF6EE" stroke="#494643" stroke-width="1.5" />`;
          }
        } else if (state.header === 'loops') {
          for (let l = 0; l < foldsPerSide; l++) {
            const lx = startX + 8 + l * ((width - 16) / Math.max(1, foldsPerSide - 1));
            p += `<rect x="${lx - 3}" y="${topY - 2}" width="6" height="13" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1" />`;
          }
        }

        p += `<line x1="${startX}" y1="444" x2="${startX + width}" y2="444" stroke="${foldStroke}" stroke-width="0.9" stroke-dasharray="3 2" opacity="0.65" />`;
        p += `</g>`;
        return p;
      };

      curtainHtml = drawPanel(94, panelWidth) + drawPanel(586 - panelWidth, panelWidth);
    } else if (state.product === 'tulle') {
      const folds = state.fullness === 1.5 ? 10 : state.fullness === 2 ? 14 : 18;
      const totalW = 492;
      const startX = 94;
      const panelStart = state.header === 'loops' ? topY + 10 : topY;
      curtainHtml += `<g opacity="${opacity}">`;
      curtainHtml += `<rect x="${startX}" y="${panelStart}" width="${totalW}" height="${454 - panelStart}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1" />`;
      curtainHtml += `<rect x="${startX}" y="${panelStart}" width="${totalW}" height="${454 - panelStart}" fill="${fabric.svgPattern}" />`;
      const step = totalW / folds;
      for (let i = 1; i < folds; i++) {
        const fx = startX + i * step;
        curtainHtml += `<line x1="${fx}" y1="${panelStart + 2}" x2="${fx}" y2="453" stroke="${foldStroke}" stroke-width="0.8" opacity="0.45" />`;
      }
      curtainHtml += `</g>`;
    } else if (state.product === 'roman') {
      const shadeY = state.shadeMount === 'wall' ? 61 : 73;
      const shadeH = 215;
      curtainHtml += `<g opacity="${opacity}">`;
      curtainHtml += `<rect x="135" y="${shadeY}" width="410" height="${shadeH}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1.3" />`;
      curtainHtml += `<rect x="135" y="${shadeY}" width="410" height="${shadeH}" fill="${fabric.svgPattern}" />`;
      [52, 102, 152, 192].forEach((offset) => {
        curtainHtml += `<line x1="136" y1="${shadeY + offset}" x2="544" y2="${shadeY + offset}" stroke="${foldStroke}" stroke-width="1.1" opacity="0.7" />`;
      });
      curtainHtml += `<rect x="135" y="${shadeY + shadeH - 18}" width="410" height="18" fill="${deepFold}" opacity="0.32" />`;
      curtainHtml += `<line x1="135" y1="${shadeY + shadeH}" x2="545" y2="${shadeY + shadeH}" stroke="${foldStroke}" stroke-width="2" />`;
      if (state.shadeControl === 'chain') {
        curtainHtml += `<line x1="538" y1="${shadeY}" x2="538" y2="335" stroke="#7A7672" stroke-width="1.3" stroke-dasharray="2 3" />`;
      }
      curtainHtml += `</g>`;
    } else if (state.product === 'roller') {
      const blindY = state.shadeMount === 'wall' ? 68 : 80;
      const blindH = 190;
      curtainHtml += `<g opacity="${opacity}">`;
      curtainHtml += `<rect x="137" y="${blindY}" width="406" height="${blindH}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1.2" />`;
      curtainHtml += `<rect x="137" y="${blindY}" width="406" height="${blindH}" fill="${fabric.svgPattern}" />`;
      curtainHtml += `<rect x="137" y="${blindY + blindH - 6}" width="406" height="6" fill="#494643" />`;
      if (state.shadeControl === 'chain') {
        curtainHtml += `<line x1="538" y1="${blindY}" x2="538" y2="335" stroke="#7A7672" stroke-width="1.4" stroke-dasharray="2 3" />`;
        curtainHtml += `<rect x="535" y="335" width="6" height="14" rx="2" fill="#494643" />`;
      }
      curtainHtml += `</g>`;
    }

    if (isFlat) {
      els.drapedControls.hidden = true;
      els.flatControls.hidden = false;
    } else {
      els.drapedControls.hidden = false;
      els.flatControls.hidden = true;
    }

    els.svgCurtains.innerHTML = curtainHtml;
  }

  function updateUI() {
    const quote = computeQuote();
    const { w, h, qty, isFlat, product, fabric } = quote;

    els.qtyValue.textContent = String(qty);
    els.metersLabel.textContent = `${quote.metersTotal.toFixed(1)} м`;
    els.priceFabric.textContent = formatRub(quote.fabricCost);
    els.priceSewing.textContent = formatRub(quote.sewingCost);
    els.priceHardware.textContent = formatRub(quote.hardwareCost);
    els.priceInstall.textContent = formatRub(quote.installCost);
    els.priceTotal.textContent = formatRub(quote.total);

    els.selectedFabricLabel.textContent = `${fabric.name} · ${state.colorName}`;
    const detailText = isFlat
      ? `${cfg.shadeMounts[state.shadeMount].label} · ${cfg.shadeControls[state.shadeControl].label}`
      : `Сборка ${state.fullness}× · ${cfg.headerTypes[state.header].label}`;
    const qtySuffix = qty > 1 ? ` · ${qty} шт.` : '';

    els.illustrationCaption.textContent = `${product.label} · ${fabric.name} «${state.colorName}» · ${detailText} · ${w} × ${h} см${qtySuffix}`;
    els.illustrationArea.textContent = `${((w * h * qty) / 10000).toFixed(2)} м²`;

    const fullnessObj = cfg.fullnessOptions.find((f) => f.value === state.fullness);
    if (fullnessObj) els.fullnessNote.textContent = fullnessObj.note;
    els.headerNote.textContent = cfg.headerTypes[state.header].label;

    renderSvgWindow(quote);
  }

  function buildProductTabs() {
    Object.values(cfg.products).forEach((prod) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = 'product-tab' + (prod.id === state.product ? ' is-active' : '');
      btn.setAttribute('aria-selected', prod.id === state.product ? 'true' : 'false');
      btn.textContent = prod.label;
      btn.addEventListener('click', () => {
        state.product = prod.id;
        state.width = prod.defaultWidth;
        state.height = prod.defaultHeight;
        els.inputWidth.value = String(prod.defaultWidth);
        els.inputHeight.value = String(prod.defaultHeight);
        els.productTabs.querySelectorAll('.product-tab').forEach((t, idx) => {
          const active = Object.values(cfg.products)[idx].id === state.product;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        updateUI();
      });
      els.productTabs.appendChild(btn);
    });
  }

  function selectFabricColor(fabricId, colorObj) {
    state.fabric = fabricId;
    state.colorHex = colorObj.hex;
    state.colorName = colorObj.name;

    els.swatchesGrid.querySelectorAll('.fabric-card').forEach((card) => {
      const selected = card.dataset.fabric === fabricId;
      card.classList.toggle('is-selected', selected);
      if (selected) {
        const preview = card.querySelector('.swatch-preview');
        if (preview) preview.style.backgroundColor = colorObj.hex;
      }
    });

    els.swatchesGrid.querySelectorAll('.color-dot').forEach((dot) => {
      const active = dot.dataset.fabric === fabricId && dot.dataset.color === colorObj.hex;
      dot.classList.toggle('is-active', active);
    });

    updateUI();
  }

  function buildSwatches() {
    Object.values(cfg.fabrics).forEach((fab) => {
      const card = document.createElement('div');
      card.className = 'fabric-card' + (fab.id === state.fabric ? ' is-selected' : '');
      card.dataset.fabric = fab.id;

      const preview = document.createElement('div');
      preview.className = `swatch-preview swatch-scrap ${fab.textureClass}`;
      preview.style.backgroundColor = fab.colors[0].hex;

      const titleRow = document.createElement('div');
      titleRow.className = 'swatch-title-row';
      titleRow.innerHTML = `<span class="swatch-name">${fab.name}</span><span class="swatch-price tabular-nums">${fab.pricePerM.toLocaleString('ru-RU')} ₽/м</span>`;

      const dotsRow = document.createElement('div');
      dotsRow.className = 'dots-row';
      dotsRow.setAttribute('role', 'group');
      dotsRow.setAttribute('aria-label', `Оттенки ${fab.name}`);

      fab.colors.forEach((col, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'color-dot' + (fab.id === state.fabric && index === 0 ? ' is-active' : '');
        dot.dataset.fabric = fab.id;
        dot.dataset.color = col.hex;
        dot.style.backgroundColor = col.hex;
        dot.setAttribute('aria-label', `${fab.name}: ${col.name}`);
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          selectFabricColor(fab.id, col);
        });
        dotsRow.appendChild(dot);
      });

      card.addEventListener('click', () => {
        const current = fab.id === state.fabric
          ? fab.colors.find((c) => c.hex === state.colorHex) || fab.colors[0]
          : fab.colors[0];
        selectFabricColor(fab.id, current);
      });

      card.append(preview, titleRow, dotsRow);
      els.swatchesGrid.appendChild(card);
    });
  }

  function buildChoiceButtons(container, items, currentValue, extraClass, onSelect) {
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-btn ${extraClass}` + (item.value === currentValue ? ' is-active' : '');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        container.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        onSelect(item.value);
        updateUI();
      });
      container.appendChild(btn);
    });
  }

  function buildFabricsCatalog() {
    Object.values(cfg.fabrics).forEach((fab) => {
      const card = document.createElement('article');
      card.className = 'fabric-catalog-card';

      const scrap = document.createElement('div');
      scrap.className = `catalog-scrap swatch-scrap ${fab.textureClass}`;
      scrap.style.backgroundColor = fab.colors[0].hex;

      const head = document.createElement('div');
      head.className = 'catalog-head';
      head.innerHTML = `<h3>${fab.name}</h3><span class="catalog-price tabular-nums">${fab.pricePerM.toLocaleString('ru-RU')} ₽/м</span>`;

      const comp = document.createElement('p');
      comp.className = 'catalog-comp';
      comp.textContent = fab.composition;

      const desc = document.createElement('p');
      desc.className = 'catalog-desc';
      desc.textContent = fab.description;

      const tryBtn = document.createElement('button');
      tryBtn.type = 'button';
      tryBtn.className = 'btn-secondary';
      tryBtn.textContent = 'Примерить на окне';
      tryBtn.addEventListener('click', () => {
        selectFabricColor(fab.id, fab.colors[0]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      card.append(scrap, head, comp, desc, tryBtn);
      els.fabricsCatalog.appendChild(card);
    });
  }

  function buildTelegramText() {
    const q = computeQuote();
    const clientName = (els.leadName.value || '').trim() || 'Анна';
    const clientPhone = (els.leadPhone.value || '').trim() || '+7 999 123-45-67';
    const optionsLine = q.isFlat
      ? `Крепление: ${cfg.shadeMounts[state.shadeMount].label}\nУправление: ${cfg.shadeControls[state.shadeControl].label}`
      : `Сборка: ${state.fullness}×\nВерх: ${cfg.headerTypes[state.header].label}\nКарниз: ${cfg.corniceTypes[state.cornice].label}`;

    return [
      `Заявка с сайта «${cfg.atelier.name}»`,
      ``,
      `Клиент: ${clientName}`,
      `Контакт: ${clientPhone}`,
      ``,
      `Изделие: ${q.product.fullTitle}`,
      `Размеры: ${q.w} × ${q.h} см (окон: ${q.qty})`,
      `Ткань: ${q.fabric.name}, оттенок «${state.colorName}»`,
      optionsLine,
      `Замер с образцами: ${state.measure ? 'да (бесплатно)' : 'не требуется'}`,
      `Монтаж и отпаривание: ${state.install ? 'да' : 'нет'}`,
      ``,
      `Расчёт:`,
      `- Ткань (${q.metersTotal.toFixed(1)} м): ${formatRub(q.fabricCost)}`,
      `- Пошив: ${formatRub(q.sewingCost)}`,
      `- Фурнитура: ${formatRub(q.hardwareCost)}`,
      `- Монтаж: ${formatRub(q.installCost)}`,
      `Итого: ${formatRub(q.total)}`
    ].join('\n');
  }

  function openModal() {
    els.tgMessage.textContent = buildTelegramText();
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.modalClose.focus();
  }

  function closeModal() {
    els.modal.hidden = true;
    document.body.style.overflow = '';
  }

  buildProductTabs();
  buildSwatches();
  buildFabricsCatalog();

  buildChoiceButtons(
    els.fullnessGroup,
    cfg.fullnessOptions,
    state.fullness,
    'choice-mono is-filled',
    (val) => { state.fullness = val; }
  );
  buildChoiceButtons(
    els.headerGroup,
    Object.values(cfg.headerTypes).map((h) => ({ value: h.id, label: h.label })),
    state.header,
    '',
    (val) => { state.header = val; }
  );
  buildChoiceButtons(
    els.corniceGroup,
    Object.values(cfg.corniceTypes).map((c) => ({ value: c.id, label: c.label })),
    state.cornice,
    '',
    (val) => { state.cornice = val; }
  );
  buildChoiceButtons(
    els.shadeMountGroup,
    Object.values(cfg.shadeMounts).map((m) => ({ value: m.id, label: m.label })),
    state.shadeMount,
    '',
    (val) => { state.shadeMount = val; }
  );
  buildChoiceButtons(
    els.shadeControlGroup,
    Object.values(cfg.shadeControls).map((c) => ({ value: c.id, label: c.label })),
    state.shadeControl,
    '',
    (val) => { state.shadeControl = val; }
  );

  els.inputWidth.addEventListener('input', () => {
    state.width = Number(els.inputWidth.value) || 260;
    updateUI();
  });
  els.inputHeight.addEventListener('input', () => {
    state.height = Number(els.inputHeight.value) || 275;
    updateUI();
  });
  els.qtyMinus.addEventListener('click', () => {
    if (state.qty > 1) {
      state.qty -= 1;
      updateUI();
    }
  });
  els.qtyPlus.addEventListener('click', () => {
    if (state.qty < 20) {
      state.qty += 1;
      updateUI();
    }
  });
  els.includeMeasure.addEventListener('change', () => {
    state.measure = els.includeMeasure.checked;
  });
  els.includeInstall.addEventListener('change', () => {
    state.install = els.includeInstall.checked;
    updateUI();
  });

  els.submitBtn.addEventListener('click', openModal);
  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (e) => {
    if (e.target === els.modal) closeModal();
  });
  els.leadName.addEventListener('input', () => {
    els.tgMessage.textContent = buildTelegramText();
  });
  els.leadPhone.addEventListener('input', () => {
    els.tgMessage.textContent = buildTelegramText();
  });

  els.copyLeadBtn.addEventListener('click', async () => {
    const text = buildTelegramText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    const prev = els.copyLeadBtn.textContent;
    els.copyLeadBtn.textContent = 'Текст расчёта скопирован';
    setTimeout(() => {
      els.copyLeadBtn.textContent = prev;
    }, 2000);
  });

  if (els.menuToggle && els.siteNav) {
    const closeMenu = () => {
      els.siteNav.classList.remove('is-open');
      els.menuToggle.setAttribute('aria-expanded', 'false');
    };
    els.menuToggle.addEventListener('click', () => {
      const open = els.siteNav.classList.toggle('is-open');
      els.menuToggle.setAttribute('aria-expanded', String(open));
    });
    els.siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeMenu();
        if (!els.modal.hidden) closeModal();
      }
    });
  }

  updateUI();
})();
