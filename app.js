(() => {
  const cfg = window.ATELIER_CONFIG;
  if (!cfg) return;

  const DEFAULT_CLOSURE = {
    curtains: 28,
    tulle: 100,
    roman: 52,
    roller: 48
  };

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
    install: true,
    closure: DEFAULT_CLOSURE.curtains,
    lighting: 'day',
    wall: 'linen',
    withTulle: false,
    activePreset: null
  };

  const els = {
    windowFigure: document.getElementById('window-figure'),
    productTabs: document.getElementById('product-tabs'),
    roomPresets: document.getElementById('room-presets'),
    inputWidth: document.getElementById('input-width'),
    inputHeight: document.getElementById('input-height'),
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    qtyValue: document.getElementById('qty-value'),
    swatchesGrid: document.getElementById('fabric-swatches-grid'),
    selectedFabricLabel: document.getElementById('selected-fabric-label'),
    drapedControls: document.getElementById('draped-controls'),
    flatControls: document.getElementById('flat-controls'),
    tulleComboWrap: document.getElementById('tulle-combo-wrap'),
    includeTulle: document.getElementById('include-tulle'),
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
    illustrationShade: document.getElementById('illustration-shade'),
    illustrationArea: document.getElementById('illustration-area'),
    closureInput: document.getElementById('curtain-closure'),
    closureLabel: document.getElementById('closure-label'),
    closureValue: document.getElementById('closure-value'),
    lightingGroup: document.getElementById('scene-lighting-group'),
    wallGroup: document.getElementById('scene-wall-group'),
    svgWallBg: document.getElementById('svg-wall-bg'),
    svgMoulding1: document.getElementById('svg-moulding-1'),
    svgMoulding2: document.getElementById('svg-moulding-2'),
    svgFloorBg: document.getElementById('svg-floor-bg'),
    svgBaseboard: document.getElementById('svg-baseboard'),
    svgFloorLines: document.getElementById('svg-floor-lines'),
    svgOutsideScene: document.getElementById('svg-outside-scene'),
    svgMuntins: document.getElementById('svg-muntins'),
    svgSunbeam: document.getElementById('svg-sunbeam'),
    svgTulleLayer: document.getElementById('svg-tulle-layer'),
    svgMounting: document.getElementById('svg-mounting'),
    svgCurtains: document.getElementById('svg-curtains'),
    svgRoomAmbient: document.getElementById('svg-room-ambient'),
    fabricsCatalog: document.getElementById('fabrics-catalog'),
    submitBtn: document.getElementById('submit-calc-btn'),
    mobileStickyBar: document.getElementById('mobile-sticky-bar'),
    stickyMeta: document.getElementById('sticky-meta'),
    stickyPrice: document.getElementById('sticky-price'),
    stickySketchBtn: document.getElementById('sticky-sketch-btn'),
    stickySubmitBtn: document.getElementById('sticky-submit-btn'),
    modal: document.getElementById('lead-modal'),
    modalClose: document.getElementById('modal-close'),
    leadName: document.getElementById('lead-name'),
    leadPhone: document.getElementById('lead-phone'),
    tgMessage: document.getElementById('tg-message'),
    copyLeadBtn: document.getElementById('copy-lead-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    siteNav: document.getElementById('site-nav')
  };

  let lastShadePct = 30;
  let stickyRaf = null;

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
    const withTulle = state.product === 'curtains' && state.withTulle;

    const metersPerWindow = isFlat
      ? (w / 100) * (h / 260) * 1.15
      : (w / 100) * state.fullness;

    let fabricCost = metersPerWindow * fabric.pricePerM * qty;
    let metersTotal = metersPerWindow * qty;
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

    if (withTulle && cfg.tulleLayer) {
      const tulleMeters = (w / 100) * cfg.tulleLayer.fullness * qty;
      metersTotal += tulleMeters;
      fabricCost += tulleMeters * cfg.fabrics[cfg.tulleLayer.fabricId].pricePerM;
      sewingPerWindow += cfg.products.tulle.sewingBase + (w / 100) * cfg.products.tulle.sewingPerMeter;
      hardwarePerWindow += cfg.tulleLayer.dualTrackUpgrade;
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
      withTulle,
      product,
      fabric,
      metersTotal,
      fabricCost,
      sewingCost,
      hardwareCost,
      installCost,
      total
    };
  }

  function renderOutsideScene() {
    if (state.lighting === 'sunset') {
      els.svgOutsideScene.innerHTML = `
        <rect x="135" y="74" width="410" height="236" fill="url(#sky-sunset)"></rect>
        <circle cx="430" cy="228" r="36" fill="#FCE4B4" opacity="0.92"></circle>
        <circle cx="430" cy="228" r="56" fill="#F9C98A" opacity="0.28"></circle>
        <rect x="135" y="304" width="410" height="116" fill="#C7B69B"></rect>
        <circle cx="212" cy="272" r="52" fill="#9FA286"></circle>
        <circle cx="268" cy="288" r="38" fill="#8C8F74"></circle>
        <circle cx="468" cy="280" r="46" fill="#9FA286"></circle>
      `;
      els.svgMuntins.querySelectorAll('line').forEach((line, idx) => {
        line.setAttribute('stroke', idx < 2 ? '#6E665E' : '#BFB2A3');
      });
    } else if (state.lighting === 'night') {
      els.svgOutsideScene.innerHTML = `
        <rect x="135" y="74" width="410" height="236" fill="url(#sky-night)"></rect>
        <circle cx="455" cy="132" r="20" fill="#F4ECCD" opacity="0.92"></circle>
        <circle cx="462" cy="126" r="18" fill="#233046"></circle>
        <circle cx="195" cy="112" r="1.7" fill="#F4ECCD" opacity="0.85"></circle>
        <circle cx="268" cy="144" r="1.3" fill="#F4ECCD" opacity="0.7"></circle>
        <circle cx="315" cy="100" r="1.5" fill="#F4ECCD" opacity="0.8"></circle>
        <circle cx="385" cy="122" r="1.2" fill="#F4ECCD" opacity="0.6"></circle>
        <circle cx="512" cy="160" r="1.6" fill="#F4ECCD" opacity="0.75"></circle>
        <rect x="135" y="304" width="410" height="116" fill="#242C36"></rect>
        <circle cx="212" cy="272" r="52" fill="#222B28"></circle>
        <circle cx="268" cy="288" r="38" fill="#1A2220"></circle>
        <circle cx="468" cy="280" r="46" fill="#222B28"></circle>
        <line x1="195" y1="328" x2="195" y2="420" stroke="#181D22" stroke-width="4"></line>
        <circle cx="195" cy="325" r="26" fill="#FFD384" opacity="0.22"></circle>
        <circle cx="195" cy="325" r="11" fill="#FFE6A8" opacity="0.55"></circle>
        <circle cx="195" cy="325" r="4.5" fill="#FFF7DC"></circle>
      `;
      els.svgMuntins.querySelectorAll('line').forEach((line, idx) => {
        line.setAttribute('stroke', idx < 2 ? '#4C515A' : '#656C78');
      });
    } else {
      els.svgOutsideScene.innerHTML = `
        <rect x="135" y="74" width="410" height="236" fill="url(#sky-day)"></rect>
        <path d="M180 126 C194 114, 218 114, 232 126 C244 126, 250 138, 240 142 L176 142 C166 138, 170 126, 180 126 Z" fill="#FFFFFF" opacity="0.58"></path>
        <path d="M402 150 C414 140, 434 140, 446 150 C456 150, 460 160, 452 162 L398 162 C390 160, 394 150, 402 150 Z" fill="#FFFFFF" opacity="0.48"></path>
        <rect x="135" y="304" width="410" height="116" fill="#E6DFD3"></rect>
        <circle cx="215" cy="270" r="52" fill="#D5DACB"></circle>
        <circle cx="265" cy="285" r="38" fill="#C8CFBC"></circle>
        <circle cx="465" cy="278" r="46" fill="#D5DACB"></circle>
      `;
      els.svgMuntins.querySelectorAll('line').forEach((line, idx) => {
        line.setAttribute('stroke', idx < 2 ? '#7A7672' : '#CBC6C1');
      });
    }
  }

  function applyWallPalette() {
    const pal = cfg.scenePresets.walls[state.wall] || cfg.scenePresets.walls.linen;
    els.svgWallBg.setAttribute('fill', pal.wall);
    els.svgFloorBg.setAttribute('fill', pal.floor);
    els.svgBaseboard.setAttribute('fill', pal.baseboard);
    els.svgBaseboard.setAttribute('stroke', pal.moulding);
    els.svgMoulding1.setAttribute('stroke', pal.moulding);
    els.svgMoulding2.setAttribute('stroke', pal.mouldingLight);
    els.svgFloorLines.setAttribute('stroke', pal.moulding);
  }

  function renderSvgWindow(quote) {
    const { fabric, isFlat, withTulle } = quote;
    const baseColor = state.colorHex;
    const foldStroke = darkenHex(baseColor, 34);
    const deepFold = darkenHex(baseColor, 20);
    const opacity = state.product === 'tulle' ? Math.min(fabric.opacity, 0.58) : fabric.opacity;
    const closureRatio = Math.max(0, Math.min(1, state.closure / 100));

    applyWallPalette();
    renderOutsideScene();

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
      if (withTulle) {
        mountHtml += `<line x1="92" y1="46" x2="588" y2="46" stroke="#9B9691" stroke-width="0.9" stroke-dasharray="4 3" />`;
      }
    } else {
      const rodColor = state.cornice === 'brass' ? '#B9985A' : '#32302D';
      const rodStroke = state.cornice === 'brass' ? '#7D6333' : '#1D1B19';
      if (withTulle) {
        mountHtml += `<rect x="90" y="45" width="500" height="4" rx="1" fill="#A9A39D" stroke="#6E6964" stroke-width="0.7" />`;
      }
      mountHtml += `
        <rect x="82" y="50" width="516" height="7" rx="2" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
        <circle cx="80" cy="53.5" r="6" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
        <circle cx="600" cy="53.5" r="6" fill="${rodColor}" stroke="${rodStroke}" stroke-width="1" />
      `;
    }
    els.svgMounting.innerHTML = mountHtml;

    const topY = state.cornice === 'hidden' ? 50 : 57;

    if (withTulle) {
      const tStart = 98;
      const tW = 484;
      const tFolds = 14;
      let tulleHtml = `<g opacity="0.52">`;
      tulleHtml += `<rect x="${tStart}" y="${topY}" width="${tW}" height="${454 - topY}" fill="${cfg.tulleLayer.colorHex}" stroke="#C5BEB4" stroke-width="0.8" />`;
      tulleHtml += `<rect x="${tStart}" y="${topY}" width="${tW}" height="${454 - topY}" fill="url(#pat-voile)" />`;
      const tStep = tW / tFolds;
      for (let i = 1; i < tFolds; i++) {
        const tx = tStart + i * tStep;
        tulleHtml += `<line x1="${tx}" y1="${topY + 2}" x2="${tx}" y2="453" stroke="#BEB6AB" stroke-width="0.7" opacity="0.55" />`;
      }
      tulleHtml += `</g>`;
      els.svgTulleLayer.innerHTML = tulleHtml;
    } else {
      els.svgTulleLayer.innerHTML = '';
    }

    let curtainHtml = '';
    let coverage = 0;

    if (state.product === 'curtains') {
      const openW = state.fullness === 1.5 ? 86 : state.fullness === 2 ? 104 : 118;
      const panelWidth = Math.round(openW + (246 - openW) * closureRatio);
      const baseFolds = state.fullness === 1.5 ? 4 : state.fullness === 2 ? 6 : 8;
      const foldsPerSide = Math.max(baseFolds, Math.round(baseFolds * (0.85 + closureRatio * 0.45)));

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
          const gCount = Math.min(foldsPerSide, 8);
          for (let g = 1; g < gCount; g++) {
            const gx = startX + g * (width / gCount);
            p += `<circle cx="${gx}" cy="${panelStart + 10}" r="4.5" fill="#FAF6EE" stroke="#494643" stroke-width="1.5" />`;
          }
        } else if (state.header === 'loops') {
          const lCount = Math.min(foldsPerSide, 7);
          for (let l = 0; l < lCount; l++) {
            const lx = startX + 8 + l * ((width - 16) / Math.max(1, lCount - 1));
            p += `<rect x="${lx - 3}" y="${topY - 2}" width="6" height="13" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1" />`;
          }
        }

        p += `<line x1="${startX}" y1="444" x2="${startX + width}" y2="444" stroke="${foldStroke}" stroke-width="0.9" stroke-dasharray="3 2" opacity="0.65" />`;
        p += `</g>`;
        return p;
      };

      curtainHtml = drawPanel(94, panelWidth) + drawPanel(586 - panelWidth, panelWidth);
      const coveredLeft = Math.max(0, 94 + panelWidth - 135);
      const coveredRight = Math.max(0, 545 - (586 - panelWidth));
      coverage = Math.min(1, (coveredLeft + coveredRight) / 410);
    } else if (state.product === 'tulle') {
      const panelStart = state.header === 'loops' ? topY + 10 : topY;
      if (state.closure >= 96) {
        const folds = state.fullness === 1.5 ? 10 : state.fullness === 2 ? 14 : 18;
        const totalW = 492;
        const startX = 94;
        curtainHtml += `<g opacity="${opacity}">`;
        curtainHtml += `<rect x="${startX}" y="${panelStart}" width="${totalW}" height="${454 - panelStart}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1" />`;
        curtainHtml += `<rect x="${startX}" y="${panelStart}" width="${totalW}" height="${454 - panelStart}" fill="${fabric.svgPattern}" />`;
        const step = totalW / folds;
        for (let i = 1; i < folds; i++) {
          const fx = startX + i * step;
          curtainHtml += `<line x1="${fx}" y1="${panelStart + 2}" x2="${fx}" y2="453" stroke="${foldStroke}" stroke-width="0.8" opacity="0.45" />`;
        }
        curtainHtml += `</g>`;
        coverage = 1;
      } else {
        const panelWidth = Math.round(90 + (246 - 90) * closureRatio);
        const folds = state.fullness === 1.5 ? 5 : state.fullness === 2 ? 7 : 9;
        const drawSheer = (startX) => {
          let s = `<g opacity="${opacity}">`;
          s += `<rect x="${startX}" y="${panelStart}" width="${panelWidth}" height="${454 - panelStart}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1" />`;
          s += `<rect x="${startX}" y="${panelStart}" width="${panelWidth}" height="${454 - panelStart}" fill="${fabric.svgPattern}" />`;
          const step = panelWidth / folds;
          for (let i = 1; i < folds; i++) {
            const fx = startX + i * step;
            s += `<line x1="${fx}" y1="${panelStart + 2}" x2="${fx}" y2="453" stroke="${foldStroke}" stroke-width="0.8" opacity="0.45" />`;
          }
          s += `</g>`;
          return s;
        };
        curtainHtml = drawSheer(94) + drawSheer(586 - panelWidth);
        const coveredLeft = Math.max(0, 94 + panelWidth - 135);
        const coveredRight = Math.max(0, 545 - (586 - panelWidth));
        coverage = Math.min(1, (coveredLeft + coveredRight) / 410);
      }
    } else if (state.product === 'roman') {
      const shadeY = state.shadeMount === 'wall' ? 61 : 73;
      const maxH = 420 - shadeY;
      const shadeH = Math.round(56 + (maxH - 56) * closureRatio);
      curtainHtml += `<g opacity="${opacity}">`;
      curtainHtml += `<rect x="135" y="${shadeY}" width="410" height="${shadeH}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1.3" />`;
      curtainHtml += `<rect x="135" y="${shadeY}" width="410" height="${shadeH}" fill="${fabric.svgPattern}" />`;
      for (let offset = 48; offset < shadeH - 22; offset += 48) {
        curtainHtml += `<line x1="136" y1="${shadeY + offset}" x2="544" y2="${shadeY + offset}" stroke="${foldStroke}" stroke-width="1.1" opacity="0.7" />`;
      }
      curtainHtml += `<rect x="135" y="${shadeY + shadeH - 18}" width="410" height="18" fill="${deepFold}" opacity="0.32" />`;
      curtainHtml += `<line x1="135" y1="${shadeY + shadeH}" x2="545" y2="${shadeY + shadeH}" stroke="${foldStroke}" stroke-width="2" />`;
      if (state.shadeControl === 'chain') {
        curtainHtml += `<line x1="538" y1="${shadeY}" x2="538" y2="335" stroke="#7A7672" stroke-width="1.3" stroke-dasharray="2 3" />`;
      }
      curtainHtml += `</g>`;
      coverage = Math.min(1, shadeH / maxH);
    } else if (state.product === 'roller') {
      const blindY = state.shadeMount === 'wall' ? 68 : 80;
      const maxH = 420 - blindY;
      const blindH = Math.round(38 + (maxH - 38) * closureRatio);
      curtainHtml += `<g opacity="${opacity}">`;
      curtainHtml += `<rect x="137" y="${blindY}" width="406" height="${blindH}" fill="${baseColor}" stroke="${foldStroke}" stroke-width="1.2" />`;
      curtainHtml += `<rect x="137" y="${blindY}" width="406" height="${blindH}" fill="${fabric.svgPattern}" />`;
      curtainHtml += `<rect x="137" y="${blindY + blindH - 6}" width="406" height="6" fill="#494643" />`;
      if (state.shadeControl === 'chain') {
        curtainHtml += `<line x1="538" y1="${blindY}" x2="538" y2="335" stroke="#7A7672" stroke-width="1.4" stroke-dasharray="2 3" />`;
        curtainHtml += `<rect x="535" y="335" width="6" height="14" rx="2" fill="#494643" />`;
      }
      curtainHtml += `</g>`;
      coverage = Math.min(1, blindH / maxH);
    }

    const effectiveBlock =
      coverage * fabric.lightBlock +
      (withTulle ? (1 - coverage) * cfg.fabrics[cfg.tulleLayer.fabricId].lightBlock : 0);
    const shadePct = Math.round(Math.min(0.98, effectiveBlock) * 100);

    // Sunbeam on the floor for day/sunset while opening isn't blocked
    if ((state.lighting === 'day' || state.lighting === 'sunset') && effectiveBlock < 0.94) {
      const beamAlpha = Math.max(0, (1 - effectiveBlock) * (state.lighting === 'sunset' ? 0.58 : 0.42));
      const beamHalf = 195 * Math.max(0.2, 1 - coverage * 0.72);
      const beamColor = state.lighting === 'sunset' ? '#FFD7A3' : '#FFF4D6';
      els.svgSunbeam.innerHTML = `
        <polygon points="${340 - beamHalf},420 ${340 + beamHalf},420 ${340 + beamHalf + 92},540 ${340 - beamHalf - 55},540"
          fill="${beamColor}" opacity="${beamAlpha.toFixed(2)}"></polygon>
      `;
    } else {
      els.svgSunbeam.innerHTML = '';
    }

    // Room ambient tint
    if (state.lighting === 'night') {
      els.svgRoomAmbient.setAttribute('fill', '#182030');
      els.svgRoomAmbient.setAttribute('opacity', (0.14 + effectiveBlock * 0.12).toFixed(2));
    } else if (state.lighting === 'sunset') {
      els.svgRoomAmbient.setAttribute('fill', '#2E1E17');
      els.svgRoomAmbient.setAttribute('opacity', (0.05 + effectiveBlock * 0.17).toFixed(2));
    } else {
      els.svgRoomAmbient.setAttribute('fill', '#1C2230');
      els.svgRoomAmbient.setAttribute('opacity', (0.02 + effectiveBlock * 0.16).toFixed(2));
    }

    els.drapedControls.hidden = isFlat;
    els.flatControls.hidden = !isFlat;
    els.tulleComboWrap.hidden = state.product !== 'curtains';
    els.svgCurtains.innerHTML = curtainHtml;

    return shadePct;
  }

  function updateStickyVisibility() {
    if (!els.mobileStickyBar || !els.windowFigure || !els.submitBtn) return;
    const isNarrow = window.innerWidth <= 1024;
    if (!isNarrow || !els.modal.hidden) {
      els.mobileStickyBar.hidden = true;
      return;
    }
    const figRect = els.windowFigure.getBoundingClientRect();
    const btnRect = els.submitBtn.getBoundingClientRect();
    const sketchScrolledPast = figRect.bottom < 120;
    const submitVisible = btnRect.top < window.innerHeight - 20 && btnRect.bottom > 0;
    els.mobileStickyBar.hidden = !(sketchScrolledPast && !submitVisible);
  }

  function scheduleStickyUpdate() {
    if (stickyRaf) return;
    stickyRaf = requestAnimationFrame(() => {
      stickyRaf = null;
      updateStickyVisibility();
    });
  }

  function updatePresetHighlight() {
    els.roomPresets.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.preset === state.activePreset);
    });
  }

  function updateUI() {
    const quote = computeQuote();
    const { w, h, qty, isFlat, withTulle, product, fabric } = quote;

    els.qtyValue.textContent = String(qty);
    els.metersLabel.textContent = `${quote.metersTotal.toFixed(1)} м`;
    els.priceFabric.textContent = formatRub(quote.fabricCost);
    els.priceSewing.textContent = formatRub(quote.sewingCost);
    els.priceHardware.textContent = formatRub(quote.hardwareCost);
    els.priceInstall.textContent = formatRub(quote.installCost);
    els.priceTotal.textContent = formatRub(quote.total);

    els.selectedFabricLabel.textContent = `${fabric.name} · ${state.colorName}`;
    const tulleSuffix = withTulle ? ' + тюль' : '';
    const detailText = isFlat
      ? `${cfg.shadeMounts[state.shadeMount].label} · ${cfg.shadeControls[state.shadeControl].label}`
      : `Сборка ${state.fullness}× · ${cfg.headerTypes[state.header].label}${tulleSuffix}`;
    const qtySuffix = qty > 1 ? ` · ${qty} шт.` : '';

    els.illustrationCaption.textContent = `${product.label} · ${fabric.name} «${state.colorName}» · ${detailText} · ${w} × ${h} см${qtySuffix}`;
    els.illustrationArea.textContent = `${((w * h * qty) / 10000).toFixed(2)} м²`;

    els.closureLabel.textContent = isFlat ? 'Высота опускания' : 'Положение штор';
    els.closureValue.textContent = `${state.closure}%`;
    els.closureInput.value = String(state.closure);

    const fullnessObj = cfg.fullnessOptions.find((f) => f.value === state.fullness);
    if (fullnessObj) els.fullnessNote.textContent = fullnessObj.note;
    els.headerNote.textContent = cfg.headerTypes[state.header].label;

    const shadePct = renderSvgWindow(quote);
    lastShadePct = shadePct;
    els.illustrationShade.textContent = `Затемнение ~${shadePct}%`;

    if (els.stickyMeta && els.stickyPrice) {
      els.stickyMeta.textContent = `${product.label}${tulleSuffix} · ${fabric.name} · ${w}×${h} см`;
      els.stickyPrice.textContent = formatRub(quote.total);
    }

    updatePresetHighlight();
    scheduleStickyUpdate();
  }

  function syncProductTabs() {
    els.productTabs.querySelectorAll('.product-tab').forEach((t) => {
      const active = t.dataset.product === state.product;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function buildProductTabs() {
    Object.values(cfg.products).forEach((prod) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.dataset.product = prod.id;
      btn.className = 'product-tab' + (prod.id === state.product ? ' is-active' : '');
      btn.setAttribute('aria-selected', prod.id === state.product ? 'true' : 'false');
      btn.textContent = prod.label;
      btn.addEventListener('click', () => {
        state.product = prod.id;
        state.width = prod.defaultWidth;
        state.height = prod.defaultHeight;
        state.closure = DEFAULT_CLOSURE[prod.id] ?? 40;
        if (prod.id !== 'curtains') {
          state.withTulle = false;
          els.includeTulle.checked = false;
        }
        state.activePreset = null;
        els.inputWidth.value = String(prod.defaultWidth);
        els.inputHeight.value = String(prod.defaultHeight);
        syncProductTabs();
        updateUI();
      });
      els.productTabs.appendChild(btn);
    });
  }

  function syncSceneButtons() {
    els.lightingGroup.querySelectorAll('.scene-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.lighting === state.lighting);
    });
    els.wallGroup.querySelectorAll('.wall-dot').forEach((dot) => {
      dot.classList.toggle('is-active', dot.dataset.wall === state.wall);
    });
  }

  function buildSceneControls() {
    cfg.scenePresets.lighting.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.lighting = item.id;
      btn.className = 'scene-pill' + (item.id === state.lighting ? ' is-active' : '');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        state.lighting = item.id;
        state.activePreset = null;
        syncSceneButtons();
        updateUI();
      });
      els.lightingGroup.appendChild(btn);
    });

    Object.values(cfg.scenePresets.walls).forEach((wItem) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.dataset.wall = wItem.id;
      dot.className = 'wall-dot' + (wItem.id === state.wall ? ' is-active' : '');
      dot.style.backgroundColor = wItem.wall;
      dot.title = wItem.label;
      dot.setAttribute('aria-label', `Стена: ${wItem.label}`);
      dot.addEventListener('click', () => {
        state.wall = wItem.id;
        state.activePreset = null;
        syncSceneButtons();
        updateUI();
      });
      els.wallGroup.appendChild(dot);
    });
  }

  function syncChoiceButtons(container, activeVal) {
    container.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.value === String(activeVal));
    });
  }

  function applyPreset(presetId, shouldScroll) {
    const preset = cfg.roomPresets[presetId];
    if (!preset) return;

    state.activePreset = presetId;
    state.product = preset.product;
    state.width = preset.width;
    state.height = preset.height;
    state.qty = preset.qty || 1;
    state.closure = preset.closure;
    state.lighting = preset.lighting;
    state.wall = preset.wall;
    state.withTulle = Boolean(preset.withTulle && preset.product === 'curtains');

    if (preset.fullness) state.fullness = preset.fullness;
    if (preset.header) state.header = preset.header;
    if (preset.cornice) state.cornice = preset.cornice;
    if (preset.shadeMount) state.shadeMount = preset.shadeMount;
    if (preset.shadeControl) state.shadeControl = preset.shadeControl;

    els.inputWidth.value = String(state.width);
    els.inputHeight.value = String(state.height);
    els.includeTulle.checked = state.withTulle;

    syncProductTabs();
    syncSceneButtons();
    syncChoiceButtons(els.fullnessGroup, state.fullness);
    syncChoiceButtons(els.headerGroup, state.header);
    syncChoiceButtons(els.corniceGroup, state.cornice);
    syncChoiceButtons(els.shadeMountGroup, state.shadeMount);
    syncChoiceButtons(els.shadeControlGroup, state.shadeControl);

    const fab = cfg.fabrics[preset.fabric];
    if (fab) {
      const col = fab.colors[preset.colorIndex || 0] || fab.colors[0];
      selectFabricColor(fab.id, col, true);
    } else {
      updateUI();
    }

    if (shouldScroll && els.windowFigure) {
      els.windowFigure.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function buildRoomPresets() {
    Object.values(cfg.roomPresets).forEach((preset) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'preset-chip';
      chip.dataset.preset = preset.id;
      chip.innerHTML = `<span class="preset-chip-title">${preset.label}</span><span class="preset-chip-note">${preset.note}</span>`;
      chip.addEventListener('click', () => applyPreset(preset.id, false));
      els.roomPresets.appendChild(chip);
    });

    document.querySelectorAll('.portfolio-try-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset, true));
    });
  }

  function selectFabricColor(fabricId, colorObj, keepPreset) {
    state.fabric = fabricId;
    state.colorHex = colorObj.hex;
    state.colorName = colorObj.name;
    if (!keepPreset) state.activePreset = null;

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
          selectFabricColor(fab.id, col, false);
        });
        dotsRow.appendChild(dot);
      });

      card.addEventListener('click', () => {
        const current = fab.id === state.fabric
          ? fab.colors.find((c) => c.hex === state.colorHex) || fab.colors[0]
          : fab.colors[0];
        selectFabricColor(fab.id, current, false);
      });

      card.append(preview, titleRow, dotsRow);
      els.swatchesGrid.appendChild(card);
    });
  }

  function buildChoiceButtons(container, items, currentValue, extraClass, onSelect) {
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.value = String(item.value);
      btn.className = `choice-btn ${extraClass}` + (item.value === currentValue ? ' is-active' : '');
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        state.activePreset = null;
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
        selectFabricColor(fab.id, fab.colors[0], false);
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
    const tulleLine = q.withTulle ? `\nДоп. ряд: + молочный тюль (двойной карниз)` : '';
    const optionsLine = q.isFlat
      ? `Крепление: ${cfg.shadeMounts[state.shadeMount].label}\nУправление: ${cfg.shadeControls[state.shadeControl].label}`
      : `Сборка: ${state.fullness}×\nВерх: ${cfg.headerTypes[state.header].label}\nКарниз: ${cfg.corniceTypes[state.cornice].label}${tulleLine}`;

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
      `Затемнение на эскизе: ~${lastShadePct}% (закрытие ${state.closure}%)`,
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
    updateStickyVisibility();
    els.modalClose.focus();
  }

  function closeModal() {
    els.modal.hidden = true;
    document.body.style.overflow = '';
    updateStickyVisibility();
  }

  buildProductTabs();
  buildRoomPresets();
  buildSceneControls();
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

  els.closureInput.addEventListener('input', () => {
    state.closure = Number(els.closureInput.value) || 0;
    state.activePreset = null;
    updateUI();
  });

  els.includeTulle.addEventListener('change', () => {
    state.withTulle = els.includeTulle.checked;
    state.activePreset = null;
    updateUI();
  });

  els.inputWidth.addEventListener('input', () => {
    state.width = Number(els.inputWidth.value) || 260;
    state.activePreset = null;
    updateUI();
  });
  els.inputHeight.addEventListener('input', () => {
    state.height = Number(els.inputHeight.value) || 275;
    state.activePreset = null;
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
  if (els.stickySubmitBtn) els.stickySubmitBtn.addEventListener('click', openModal);
  if (els.stickySketchBtn) {
    els.stickySketchBtn.addEventListener('click', () => {
      if (els.windowFigure) {
        els.windowFigure.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  window.addEventListener('scroll', scheduleStickyUpdate, { passive: true });
  window.addEventListener('resize', scheduleStickyUpdate, { passive: true });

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
