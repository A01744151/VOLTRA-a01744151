(() => {
  const $ = (id) => document.getElementById(id);
  const intro = $('intro');
  const closeIntro = () => {
    if (!intro || intro.classList.contains('dismissed')) return;
    intro.classList.add('dismissed'); intro.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked');
    try { sessionStorage.setItem('voltra-intro-seen', '1'); } catch (_) {}
  };
  let seen = false; try { seen = sessionStorage.getItem('voltra-intro-seen') === '1'; } catch (_) {}
  if (seen) { closeIntro(); } else { document.body.classList.add('locked'); window.setTimeout(closeIntro, 2100); }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeIntro(); });

  const menu = $('menuToggle'), nav = document.querySelector('.nav');
  menu?.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); nav.classList.toggle('open', open); });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu?.setAttribute('aria-expanded','false'); menu?.setAttribute('aria-label','Abrir menú'); }));

  const solarSim = $('heroSolarSim'), sunPosition = $('sunPosition');
  const sunStates = [
    { position: 'morning', name: 'Mañana · sol bajo', status: 'Sol bajo · exposición en ascenso' },
    { position: 'midday', name: 'Mediodía · sol alto', status: 'Sol alto · mayor incidencia directa' },
    { position: 'evening', name: 'Tarde · sol bajo', status: 'Sol bajo · exposición decreciente' }
  ];
  function updateSolarSimulation() {
    if (!solarSim || !sunPosition) return;
    const state = sunStates[Number(sunPosition.value)] || sunStates[1];
    solarSim.dataset.sunPosition = state.position;
    $('sunPositionName').textContent = state.name;
    $('sunPositionHelp').textContent = state.status;
    sunPosition.setAttribute('aria-valuetext', state.name);
  }
  sunPosition?.addEventListener('input', updateSolarSimulation);
  updateSolarSimulation();

  const drawerToggle = $('catalogDrawerToggle'), drawer = $('catalogDrawer');
  drawerToggle?.addEventListener('click', () => {
    const open = drawerToggle.getAttribute('aria-expanded') !== 'true';
    drawerToggle.setAttribute('aria-expanded', String(open));
    drawerToggle.querySelector('span:first-child').textContent = open ? 'Cerrar información de las tres piezas' : 'Desplegar información de las tres piezas';
    drawer?.setAttribute('aria-hidden', String(!open));
    if (drawer) drawer.inert = !open;
    drawer?.classList.toggle('open', open);
  });

  const basePanels = [
    { id: 'longi-light-540', brand: 'LONGi', model: 'Hi-MO X10 Light / LR7-60HVHL-540M', watts: 540, technology: 'HPBC 2.0', pallet: 36, vmp: 37.11, voc: 44.88, imp: 14.55, isc: 15.25, price: 3660.44, priceSource: 'Wireless Shop', sourceUrl: 'https://www.wirelessshop.mx/prod.asp?id=LOLR760HVHL540M', techSourceUrl: 'https://www.longi.com/mx/products/modules/hi-mo-x10-guardian-light-design/' },
    { id: 'leapton-660', brand: 'Leapton', model: 'LP182*210M66QNB660W', watts: 660, technology: 'L-TOPCon', pallet: 37, vmp: 42.86, voc: 51.12, imp: 15.40, isc: 16.30, price: 3964.91, priceSource: 'RimeIT', sourceUrl: 'https://rimeit.mx/marcas/leapton/modulos-solares', techSourceUrl: 'https://www.tmsmx.com/panel-solar-de-660w-leapton-lp182210m66qnb660w/' },
    { id: 'longi-explorer-645', brand: 'LONGi', model: 'Hi-MO X10 Explorer / LR772HVH645M', watts: 645, technology: 'HPBC 2.0', pallet: 36, vmp: 44.46, voc: 53.8, imp: 14.51, isc: 15.21, price: 2607, priceSource: 'Stratech', sourceUrl: 'https://stratech.com.mx/tienda/marca/longi', techSourceUrl: 'https://static.longi.com/LR_7_72_HVH_630_650_M_30_30_and_15_Explorer_BGV_02_20241118_EN_Draft_426c93d9d1.pdf' },
    { id: 'leapton-730', brand: 'Leapton', model: 'LP210*210M66NB730W', watts: 730, technology: 'TOPCon', pallet: 34, vmp: 41.41, voc: 49.40, imp: 17.63, isc: 18.74, price: 3921.40, priceSource: 'RimeIT', sourceUrl: 'https://rimeit.mx/marcas/leapton/modulos-solares', techSourceUrl: 'https://www.tmsmx.com/panel-solar-de-730w-leapton-lp210210m66nb730w/' },
    { id: 'longi-antidust-645', brand: 'LONGi', model: 'Hi-MO X10 Anti-Dust / LR772HVHF645M', watts: 645, technology: 'HPBC', pallet: 35, vmp: 44.46, voc: 53.8, imp: 14.51, isc: 15.21, price: 2593, priceSource: 'Stratech', sourceUrl: 'https://stratech.com.mx/tienda/marca/longi', techSourceUrl: 'https://eu.longi.com/longi-solar-panels-datasheets/lr7-72hvhf-640-670-anti-dust' },
    { id: 'leapton-620', brand: 'Leapton', model: 'LP182*210M66NB620WBLK', watts: 620, technology: 'TOPCon', pallet: 37, vmp: 41.06, voc: 49.55, imp: 15.10, isc: 15.93, price: 3409.52, priceSource: 'RimeIT', sourceUrl: 'https://rimeit.mx/marcas/leapton/modulos-solares', techSourceUrl: 'https://www.tmsmx.com/panel-solar-de-620-w-leapton-lp182210m66nb620wblk/' }
  ];
  const panelGrid = $('panelCatalogGrid');
  const customPanelDialog = $('customPanelDialog');
  let customPanels = [];
  try {
    const saved = JSON.parse(localStorage.getItem('voltra-custom-panels') || '[]');
    if (Array.isArray(saved)) customPanels = saved.filter(p => p && typeof p.id === 'string' && typeof p.brand === 'string' && typeof p.model === 'string' && Number.isFinite(Number(p.watts)));
  } catch (_) {}
  let panels = [...basePanels, ...customPanels];
  let selectedPanelId = basePanels[0].id;
  let moduleSpecsConfirmed = true;
  let activePanelFilter = 'all';
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  function renderPanelCatalog() {
    if (!panelGrid) return;
    const shown = panels.filter(panel => activePanelFilter === 'all' || (activePanelFilter === 'custom' ? panel.custom : panel.brand === activePanelFilter));
    if (!shown.length) {
      panelGrid.innerHTML = '<div class="model-empty"><b>Aún no agregas paneles personalizados.</b><span>Agrega el modelo y sus datos para incorporarlo al cotizador.</span></div>';
      return;
    }
    panelGrid.innerHTML = shown.map(panel => {
      const priceText = panel.price == null ? 'Cotizar con proveedor' : `$${fmt(Number(panel.price), 2)} MXN`;
      const priceLabel = panel.custom ? (panel.price == null ? 'Precio pendiente' : 'Precio capturado') : (panel.price == null ? 'Precio pendiente' : `Precio publicado / panel · ${panel.priceSource}`);
      const palletText = panel.pallet ? `<div><small>Pallet de referencia</small><b>${escapeHTML(panel.pallet)} módulos</b></div>` : '';
      const electricText = Number.isFinite(Number(panel.vmp)) ? `<div><small>STC · Vmp / Voc</small><b>${fmt(Number(panel.vmp),2)} / ${fmt(Number(panel.voc),2)} V</b></div><div><small>STC · Imp / Isc</small><b>${fmt(Number(panel.imp),2)} / ${fmt(Number(panel.isc),2)} A</b></div>` : '<div><small>Datos eléctricos</small><b>Capturar desde ficha técnica</b></div>';
      const tech = panel.technology ? escapeHTML(panel.technology) : 'Tecnología no indicada';
      const selected = panel.id === selectedPanelId;
      return `<article class="model-card${selected ? ' selected' : ''}"><div class="model-card-visual"><span class="model-tech">${tech}</span><div class="model-panel-art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="model-watts">${escapeHTML(panel.watts)} Wp</span></div><div class="model-card-body"><div class="model-brand-row"><b>${escapeHTML(panel.brand)}</b>${panel.custom ? '<span>PERSONALIZADO</span>' : ''}</div><h3>${escapeHTML(panel.model)}</h3><div class="model-specs"><div><small>Potencia nominal</small><b>${escapeHTML(panel.watts)} Wp</b></div>${electricText}${palletText}</div><div class="model-card-footer"><div><small>${priceLabel}</small><b>${priceText}</b>${panel.sourceUrl ? `<a class="supplier-link" href="${escapeHTML(panel.sourceUrl)}" target="_blank" rel="noopener">Ver precio y proveedor</a>` : ''}${panel.techSourceUrl ? `<a class="supplier-link" href="${escapeHTML(panel.techSourceUrl)}" target="_blank" rel="noopener">Ver ficha técnica</a>` : ''}</div><button type="button" class="choose-panel" data-panel-id="${escapeHTML(panel.id)}" aria-pressed="${selected}">${selected ? 'Seleccionado' : 'Elegir'}</button></div></div></article>`;
    }).join('');
  }
  function selectPanel(id, scrollToQuote = false) {
    const panel = panels.find(item => item.id === id);
    if (!panel) return;
    selectedPanelId = panel.id;
    $('panelWatt').value = Number(panel.watts);
    $('selectedPanelLabel').textContent = `${panel.brand} · ${panel.model} · ${panel.watts} Wp`;
    $('modulePrice').value = panel.price == null ? 0 : Number(panel.price);
    const electricalNote = $('electricalDataNote');
    moduleSpecsConfirmed = [panel.vmp, panel.voc, panel.imp, panel.isc].every(Number.isFinite);
    if (moduleSpecsConfirmed) {
      $('moduleVmp').value = panel.vmp; $('moduleVoc').value = panel.voc;
      $('moduleImp').value = panel.imp; $('moduleIsc').value = panel.isc;
    } else {
      $('moduleVmp').value = ''; $('moduleVoc').value = '';
      $('moduleImp').value = ''; $('moduleIsc').value = '';
    }
    if ($('confirmModuleSpecs')) $('confirmModuleSpecs').checked = moduleSpecsConfirmed;
    if (electricalNote) electricalNote.textContent = moduleSpecsConfirmed
      ? `Los valores eléctricos se precargaron para el ${panel.brand} ${panel.model}. Confirma Vmp, Voc, Imp e Isc en la ficha adjunta; las cadenas en paralelo elevan la corriente.`
      : `Captura Vmp, Voc, Imp e Isc desde la ficha técnica del ${panel.brand} ${panel.model} antes de validar el arreglo.`;
    renderPanelCatalog();
    updateQuote();
    if (scrollToQuote) $('cotizador')?.scrollIntoView({ behavior: 'smooth' });
  }
  panelGrid?.addEventListener('click', event => {
    const button = event.target.closest('[data-panel-id]');
    if (button) selectPanel(button.dataset.panelId, true);
  });
  document.querySelectorAll('.model-filter').forEach(button => button.addEventListener('click', () => {
    activePanelFilter = button.dataset.filter;
    document.querySelectorAll('.model-filter').forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderPanelCatalog();
  }));
  $('openCustomPanel')?.addEventListener('click', () => customPanelDialog?.showModal());
  [$('closeCustomPanel'), $('cancelCustomPanel')].forEach(button => button?.addEventListener('click', () => customPanelDialog?.close()));
  $('customPanelForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const brand = $('customBrand').value.trim();
    const model = $('customModel').value.trim();
    const watts = Number($('customWatts').value);
    const priceValue = $('customPrice').value.trim();
    const price = priceValue === '' ? null : Number(priceValue);
    if (!brand || !model || !Number.isFinite(watts) || watts < 100 || watts > 1000 || (price !== null && (!Number.isFinite(price) || price < 0))) return;
    const electrical = ['customVmp','customVoc','customImp','customIsc'].map(id => $(id).value.trim() === '' ? null : Number($(id).value));
    if (electrical.some(value => value !== null && (!Number.isFinite(value) || value <= 0))) return;
    const panel = { id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, brand, model, watts, technology: $('customTech').value.trim(), pallet: null, price, vmp: electrical[0], voc: electrical[1], imp: electrical[2], isc: electrical[3], custom: true };
    customPanels.push(panel);
    panels.push(panel);
    try { localStorage.setItem('voltra-custom-panels', JSON.stringify(customPanels)); } catch (_) {}
    $('customPanelForm').reset();
    customPanelDialog?.close();
    activePanelFilter = 'custom';
    document.querySelectorAll('.model-filter').forEach(filter => {
      const active = filter.dataset.filter === 'custom';
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderPanelCatalog();
    selectPanel(panel.id, true);
  });
  const getNum = (id, fallback = 0) => { const v = Number($(id)?.value); return Number.isFinite(v) ? v : fallback; };
  const safe = (v, min, max) => Math.min(max, Math.max(min, v));
  const fmt = (n, digits = 0) => new Intl.NumberFormat('es-MX', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
  let currentModules = 4, dailyTarget = 5;
  function getScenario() {
    const consumption = safe(getNum('monthlyKwh', 143.55), 1, 20000);
    const watts = safe(getNum('panelWatt', 540), 100, 1000);
    const hours = safe(getNum('sunHours', 5.2), 2, 8);
    const yieldPct = safe(getNum('performance', 80), 50, 100) / 100;
    const perPanel = watts / 1000 * hours * 30 * yieldPct;
    const neededModules = Math.ceil(consumption / perPanel);
    const seriesModules = safe(Math.round(getNum('modulesPerString', neededModules)), 1, 20);
    const parallelStrings = Math.ceil(neededModules / seriesModules);
    const modules = seriesModules * parallelStrings;
    const production = modules * perPanel;
    return { consumption, watts, hours, yieldPct, neededModules, seriesModules, parallelStrings, modules, production, kwp: modules * watts / 1000 };
  }
  function updateQuote() {
    const s = getScenario(); currentModules = s.modules; dailyTarget = s.consumption / 30;
    $('performanceValue').textContent = `${$('performance').value}%`;
    $('moduleCount').textContent = fmt(s.modules);
    $('systemSize').innerHTML = `${fmt(s.kwp, 2)} <span>kWp</span>`;
    $('monthlyProduction').innerHTML = `${fmt(s.production)} <span>kWh/mes</span>`;
    $('dailyProduction').textContent = `${fmt(s.production / 30, 1)} kWh`;
    $('coverage').innerHTML = `${fmt(s.production / s.consumption * 100)} <span>% aprox.</span>`;
    $('capacityBar').style.width = `${safe(s.kwp / 12 * 100, 7, 100)}%`;
    const unitModule = Math.max(0, getNum('modulePrice'));
    const install = Math.max(0, getNum('installPrice'));
    const inverter = Math.max(0, getNum('inverterPrice'));
    const batteryCount = safe(Math.round(getNum('batteryCount', 0)), 0, 20);
    const desiredAutonomy = safe(getNum('targetAutonomyDays', 0.5), 0, 5);
    const recommendedBatteries = Math.ceil((s.consumption / 30 * desiredAutonomy) / 2.30);
    if ($('batteryRecommendation')) $('batteryRecommendation').textContent = `${recommendedBatteries} recomendada${recommendedBatteries === 1 ? '' : 's'} para ${fmt(desiredAutonomy, 2)} días`;
    const batteryPrice = Math.max(0, getNum('batteryPrice'));
    const misc = Math.max(0, getNum('miscPrice'));
    const investment = s.modules * (unitModule + install) + inverter + (batteryCount * batteryPrice) + misc;
    const rate = safe(getNum('electricityRate', 1.5), 0, 100);
    const ownUse = safe(getNum('selfConsumptionPct', 80), 0, 100) / 100;
    const savingsKwh = Math.min(s.consumption, s.production * ownUse);
    const savings = savingsKwh * rate;
    $('quoteTotal').textContent = investment > 0 ? `$${fmt(investment, 2)} MXN` : 'Agrega precios';
    $('monthlySavings').innerHTML = `$${fmt(savings, 2)} <span>MXN/mes</span>`;
    $('monthlySavingsKwh').textContent = `${fmt(savingsKwh, 1)} kWh/mes de ahorro energético`;
    $('payback').innerHTML = savings > 0 && investment > 0 ? `${fmt(investment / (savings * 12), 1)} <span>años</span>` : '— <span>años</span>';
    const moduleVmp = safe(getNum('moduleVmp', 37.11), 0.1, 100);
    const moduleVoc = safe(getNum('moduleVoc', 44.88), 0.1, 120);
    const moduleImp = safe(getNum('moduleImp', 14.55), 0.1, 30);
    const moduleIsc = safe(getNum('moduleIsc', 15.25), 0.1, 35);
    const stringVmp = moduleVmp * s.seriesModules;
    const stringVoc = moduleVoc * s.seriesModules;
    const arrayImp = moduleImp * s.parallelStrings;
    const arrayIsc = moduleIsc * s.parallelStrings;
    $('arrayTopology').textContent = `${s.seriesModules} en serie × ${s.parallelStrings} ${s.parallelStrings === 1 ? 'cadena' : 'cadenas'} (${s.modules} módulos)`;
    $('arrayVoltage').textContent = `${fmt(stringVmp, 1)} / ${fmt(stringVoc, 1)} V`;
    $('arrayCurrent').textContent = `${fmt(arrayImp, 2)} / ${fmt(arrayIsc, 2)} A`;
    if ($('connectedDemand')) $('connectedDemand').textContent = `${fmt(updateClassroom().connectedKw, 2)} kW`;
    if ($('batterySizingStatus')) {
      const autonomy = batteryCount * 2.3 / (s.consumption / 30);
      $('batterySizingStatus').textContent = `${batteryCount} instaladas / ${recommendedBatteries} recomendadas · ${fmt(autonomy, 2)} días`;
      $('batterySizingStatus').classList.toggle('status-warning', batteryCount < recommendedBatteries);
      $('batterySizingStatus').classList.toggle('status-good', batteryCount >= recommendedBatteries);
    }
    const validVoltage = stringVmp >= 120 && stringVmp <= 430 && stringVoc < 450;
    const validCurrent = arrayImp <= 22 && s.parallelStrings === 1;
    const validPower = s.kwp <= 6;
    const compatible = validVoltage && validCurrent && validPower && moduleSpecsConfirmed;
    const compatibility = $('compatibilityStatus');
    compatibility.textContent = compatible ? 'Dentro de límites de referencia' : (!moduleSpecsConfirmed ? 'Confirma datos eléctricos del módulo' : 'Revisar o cambiar componentes');
    compatibility.classList.toggle('status-good', compatible);
    compatibility.classList.toggle('status-warning', !compatible);
    $('electricalSummary').dataset.compatible = String(compatible);
    if ($('selfConsumptionValue')) $('selfConsumptionValue').textContent = `${fmt(ownUse * 100)}%`;
    updateLabChart();
  }
  ['monthlyKwh','panelWatt','sunHours','performance','electricityRate','selfConsumptionPct','modulePrice','installPrice','inverterPrice','batteryPrice','batteryCount','targetAutonomyDays','miscPrice','modulesPerString','moduleVmp','moduleVoc','moduleImp','moduleIsc'].forEach(id => $(id)?.addEventListener('input', updateQuote));
  $('confirmModuleSpecs')?.addEventListener('change', event => { moduleSpecsConfirmed = event.currentTarget.checked; updateQuote(); });
  $('quoteForm')?.addEventListener('submit', e => e.preventDefault());

  const equipmentRows = $('equipmentRows');
  function updateClassroom() {
    if (!equipmentRows) return { daily: 0, monthly: 0, items: [] };
    const schoolDays = safe(getNum('schoolDays', 22), 1, 31);
    const items = [...equipmentRows.querySelectorAll('tr')].map(row => {
      const fields = row.querySelectorAll('input');
      const name = fields[0]?.value.trim() || 'Equipo';
      const quantity = safe(Number(fields[1]?.value) || 0, 0, 10000);
      const watts = safe(Number(fields[2]?.value) || 0, 0, 100000);
      const hours = safe(Number(fields[3]?.value) || 0, 0, 24);
      const daily = quantity * watts * hours / 1000;
      const output = row.querySelector('.row-energy');
      if (output) output.textContent = fmt(daily, 2);
      return { name, quantity, watts, hours, daily };
    });
    const daily = items.reduce((sum, item) => sum + item.daily, 0);
    const connectedKw = items.reduce((sum, item) => sum + item.quantity * item.watts / 1000, 0);
    const monthly = daily * schoolDays;
    $('classDaily').value = fmt(daily, 2);
    $('classMonthly').value = fmt(monthly, 2);
    if ($('classDemand')) $('classDemand').value = fmt(connectedKw, 2);
    return { daily, monthly, connectedKw, items, schoolDays };
  }
  equipmentRows?.addEventListener('input', updateClassroom);
  equipmentRows?.addEventListener('click', event => {
    if (event.target.closest('.remove-equipment')) {
      event.target.closest('tr')?.remove();
      updateClassroom();
    }
  });
  $('schoolDays')?.addEventListener('input', updateClassroom);
  $('addEquipment')?.addEventListener('click', () => {
    const row = document.createElement('tr');
    row.innerHTML = '<td><input aria-label="Nombre del equipo" placeholder="Nombre del equipo"></td><td><input aria-label="Cantidad" type="number" min="0" value="1"></td><td><input aria-label="Potencia en watts" type="number" min="0" value="100"></td><td><input aria-label="Horas diarias" type="number" min="0" max="24" step="0.5" value="1"></td><td class="row-energy">0.10</td><td><button type="button" class="remove-equipment" aria-label="Quitar equipo">×</button></td>';
    equipmentRows.append(row);
    updateClassroom();
    row.querySelector('input')?.focus();
  });
  $('applyClassroom')?.addEventListener('click', () => {
    const classroom = updateClassroom();
    const perPanel = getNum('panelWatt', 540) / 1000 * safe(getNum('sunHours', 5.2), 2, 8) * 30 * safe(getNum('performance', 80), 50, 100) / 100;
    const demandModules = perPanel > 0 ? Math.ceil(classroom.monthly / perPanel) : 1;
    const mpptMinimum = Math.ceil(120 / safe(getNum('moduleVmp', 37.11), 0.1, 100));
    $('monthlyKwh').value = Math.max(1, classroom.monthly).toFixed(2);
    $('modulesPerString').value = Math.max(demandModules, mpptMinimum, 1);
    updateQuote();
    $('cotizador').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const htmlEscape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function downloadProposalPdf() {
    const s = getScenario();
    const classroom = updateClassroom();
    const rate = safe(getNum('electricityRate', 1.5), 0, 100);
    const ownUse = safe(getNum('selfConsumptionPct', 80), 0, 100);
    const savingsKwh = Math.min(s.consumption, s.production * ownUse / 100);
    const savings = savingsKwh * rate;
    const modulePrice = Math.max(0, getNum('modulePrice'));
    const install = Math.max(0, getNum('installPrice'));
    const inverter = Math.max(0, getNum('inverterPrice'));
    const batteryPrice = Math.max(0, getNum('batteryPrice'));
    const batteryCount = safe(Math.round(getNum('batteryCount')), 0, 20);
    const batteryUseful = batteryCount * 2.30;
    const batteryAutonomy = s.consumption > 0 ? batteryUseful / (s.consumption / 30) : 0;
    const targetDays = safe(getNum('targetAutonomyDays', 0.5), 0, 5);
    const recommendedBatteries = Math.ceil((s.consumption / 30 * targetDays) / 2.30);
    const misc = Math.max(0, getNum('miscPrice'));
    const investment = s.modules * (modulePrice + install) + inverter + batteryCount * batteryPrice + misc;
    const payback = savings > 0 ? investment / (savings * 12) : 0;
    const panel = panels.find(item => item.id === selectedPanelId) || basePanels[0];
    const contact = [
      `Cliente: ${$('clientName').value.trim() || 'Por definir'}`,
      `Celular: ${$('clientPhone').value.trim() || 'Por proporcionar'}`,
      `Correo: ${$('clientEmail').value.trim() || 'Por proporcionar'}`,
      `Ubicacion del proyecto: ${$('clientAddress').value.trim() || 'Por definir'}`
    ];
    const date = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long', timeZone: 'America/Mazatlan' }).format(new Date());
    const commands = [];
    const pageCommands = [];
    let y = 0;
    const newPage = () => {
      if (pageCommands.length) commands.push(pageCommands.join('\n'));
      pageCommands.length = 0;
      pageCommands.push('0.035 0.15 0.24 rg 0 785 595 57 re f');
      pdfText(48, 812, 'PHOTON LABS', 18, true, '0.89 1 0.96');
      pdfText(48, 795, 'PROPUESTA FOTOVOLTAICA · VOLTRA', 8, true, '0.72 0.88 0.82');
      pageCommands.push('0.76 0.91 0.84 RG 48 42 m 547 42 l S');
      y = 765;
    };
    const pdfText = (x, yy, value, size=10, bold=false, color='0.12 0.22 0.29') => {
      const safeText = String(value).normalize('NFC').replace(/[^\x20-\xFF]/g, '?').replace(/[\\()]/g, c => `\\${c}`);
      pageCommands.push(`${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x} ${yy} Tm (${safeText}) Tj ET`);
    };
    const ensure = (height=16) => { if (y-height < 66) newPage(); };
    const wrap = (value, max=88) => {
      const words = String(value).split(/\s+/); const lines=[]; let line='';
      for (const word of words) { if (line && (line+' '+word).length>max) { lines.push(line); line=word; } else line += (line?' ':'')+word; }
      if (line) lines.push(line); return lines;
    };
    const line = (value, size=10, bold=false, color='0.12 0.22 0.29') => {
      for (const part of wrap(value, size>=15?55:88)) { ensure(size+7); pdfText(48,y,part,size,bold,color); y -= size+7; }
    };
    const gap = (amount=7) => { y-=amount; ensure(1); };
    const section = (title) => { gap(8); ensure(27); pdfText(48,y,title.toUpperCase(),11,true,'0.04 0.53 0.39'); y-=22; };
    const key = (label,value) => line(`${label}: ${value}`,10,false);
    const bar = (label,value,max,color) => {
      ensure(28); pdfText(48,y,label,9,true); pdfText(460,y,`${fmt(value,1)} kWh`,9,true);
      const width=Math.max(2,Math.min(360,value/Math.max(max,1)*360));
      pageCommands.push(`0.88 0.92 0.91 rg 48 ${y-13} 360 7 re f`);
      pageCommands.push(`${color} rg 48 ${y-13} ${width.toFixed(2)} 7 re f`); y-=25;
    };
    newPage();
    pdfText(48,y,'Propuesta técnica-comercial',23,true,'0.035 0.15 0.24'); y-=28;
    line(`Fecha de elaboración: ${date}`,9,false,'0.35 0.44 0.48');
    line('Elaborado por Enrique Martínez · Matrícula A01744151',10,true,'0.04 0.53 0.39'); gap(6);
    section('Datos del cliente'); contact.forEach(item=>line(item,10));
    section('Resumen de la propuesta');
    key('Consumo de referencia',`${fmt(s.consumption,2)} kWh/mes`);
    key('Generacion fotovoltaica estimada',`${fmt(s.production,1)} kWh/mes`);
    key('Cobertura aproximada',`${fmt(s.production/s.consumption*100)}%`);
    key('Inversion estimada',`$${fmt(investment,2)} MXN`);
    key('Ahorro de energia estimado',`${fmt(savingsKwh,1)} kWh/mes`);
    key('Ahorro mensual estimado',`$${fmt(savings,2)} MXN`);
    key('Recuperacion simple',payback?`${fmt(payback,1)} anos`:'No disponible');
    gap(7);
    const chartMax=Math.max(s.consumption,s.production,1);
    bar('Consumo mensual',s.consumption,chartMax,'0.12 0.34 0.49');
    bar('Generacion mensual',s.production,chartMax,'0.06 0.66 0.49');
    section('Inventario demostrativo del aula');
    line(`Demanda conectada estimada: ${fmt(classroom.connectedKw,2)} kW. Consumo: ${fmt(classroom.daily,2)} kWh/dia · ${fmt(classroom.monthly,2)} kWh/mes · ${classroom.schoolDays} dias de clase`,9,true);
    classroom.items.forEach(item=>line(`${item.name}: ${fmt(item.quantity)} equipo(s) x ${fmt(item.watts)} W x ${fmt(item.hours,1)} h/dia = ${fmt(item.daily,2)} kWh/dia`,9));
    line('El inventario es editable y demostrativo; no representa mediciones reales hasta ser validado.',8,false,'0.39 0.45 0.48');
    section('Arreglo fotovoltaico');
    key('Modulo seleccionado',`${panel.brand} ${panel.model}`);
    key('Cantidad y potencia pico',`${s.modules} modulos x ${fmt(s.watts)} Wp = ${fmt(s.kwp,2)} kWp`);
    key('Configuracion electrica',`${s.seriesModules} en serie x ${s.parallelStrings} cadena(s) en paralelo`);
    key('Vmp / Voc del arreglo',`${fmt(getNum('moduleVmp')*s.seriesModules,2)} V / ${fmt(getNum('moduleVoc')*s.seriesModules,2)} V`);
    key('Imp / Isc del arreglo',`${fmt(getNum('moduleImp')*s.parallelStrings,2)} A / ${fmt(getNum('moduleIsc')*s.parallelStrings,2)} A`);
    key('Horas solares pico y rendimiento',`${fmt(s.hours,1)} h/dia y ${fmt(s.yieldPct*100)}%`);
    section('Inversor y almacenamiento');
    line('Growatt SPF 5000 ES: 5 kW, banco de 48 V, arreglo FV maximo de referencia 6 kW, MPPT de 120 a 430 Vcc y Voc maximo de 450 Vcc.',9);
    key('Bateria de referencia','Growatt ARK 2.5L-A1 · 2.56 kWh nominales / 2.30 kWh utilizables por unidad');
    key('Autonomia objetivo y baterias recomendadas',`${fmt(targetDays,2)} dias / ${recommendedBatteries} unidad(es)`);
    key('Configuracion capturada',`${batteryCount} bateria(s) = ${fmt(batteryUseful,2)} kWh utiles y ${fmt(batteryAutonomy,2)} dias teoricos`);
    line('Compatibilidad preliminar: confirma limites, temperatura, BMS, normativa y diseno con un instalador calificado.',8,false,'0.39 0.45 0.48');
    section('Inversion y ahorro');
    key(`${s.modules} modulos x $${fmt(modulePrice,2)} MXN`,`$${fmt(s.modules*modulePrice,2)} MXN`);
    key('Instalacion por modulo capturada',`$${fmt(s.modules*install,2)} MXN`);
    key('Inversor Growatt SPF 5000 ES',`$${fmt(inverter,2)} MXN`);
    key(`${batteryCount} bateria(s) ARK 2.5L-A1`,`$${fmt(batteryCount*batteryPrice,2)} MXN`);
    key('Estructura, protecciones y otros costos',`$${fmt(misc,2)} MXN`);
    line(`TOTAL DE REFERENCIA: $${fmt(investment,2)} MXN`,15,true,'0.035 0.48 0.36');
    key('Tarifa editable',`$${fmt(rate,2)} MXN/kWh · autoconsumo supuesto ${fmt(ownUse)}%`);
    key('Ahorro de energia mensual estimado',`${fmt(savingsKwh,1)} kWh/mes`);
    key('Ahorro anual estimado',`$${fmt(savings*12,2)} MXN`);
    section('Supuestos y referencias');
    line(`Estimacion preliminar con ${fmt(s.hours,1)} horas solares pico al dia y rendimiento de ${fmt(s.yieldPct*100)}%. El ahorro usa la tarifa media editable y el autoconsumo indicado.`,9);
    line('No incluye cargos fijos, degradacion, mantenimiento, financiamiento, permisos, impuestos o compensacion de excedentes. Importes de referencia sujetos a existencias, envio, aduana e instalacion.',9);
    line(`Ficha tecnica del modulo ${panel.brand}: ${panel.techSourceUrl || 'verificar con proveedor'}`,8);
    line('Inversor: es.growatt.com/products/spf-3000-5000-es · Bateria: es.growatt.com/products/bateria-ark-bt',8);
    line('Precios y datos de catalogo consultados el 2 de diciembre de 2026. Cotizacion sujeta a validacion de ubicacion y visita tecnica.',8,false,'0.39 0.45 0.48');
    commands.push(pageCommands.join('\n'));
    const objects=[];
    const addObject=value=>{objects.push(value);return objects.length;};
    addObject(''); // catalog 1
    addObject(''); // pages 2
    const font1=addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const font2=addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const pageIds=[];
    commands.forEach(content=>{
      const contentId=addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      const pageId=addObject(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> /Contents ${contentId} 0 R >>`);
      pageIds.push(pageId);
    });
    objects[0]='<< /Type /Catalog /Pages 2 0 R >>';
    objects[1]=`<< /Type /Pages /Kids [${pageIds.map(id=>`${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
    let pdf='%PDF-1.4\n%VOLTRA\n'; const offsets=[0];
    objects.forEach((obj,index)=>{offsets.push(pdf.length);pdf+=`${index+1} 0 obj\n${obj}\nendobj\n`;});
    const xref=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;
    for(let i=1;i<offsets.length;i++)pdf+=`${String(offsets[i]).padStart(10,'0')} 00000 n \n`;
    pdf+=`trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes=new Uint8Array(pdf.length);for(let i=0;i<pdf.length;i++)bytes[i]=pdf.charCodeAt(i)&255;
    const blob=new Blob([bytes],{type:'application/pdf'});
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);
    link.download=`VOLTRA-cotizacion-${new Date().toISOString().slice(0,10)}.pdf`;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }
  $('printQuote')?.addEventListener('click', downloadProposalPdf);
  equipmentRows?.addEventListener('change', updateClassroom);
  updateClassroom();

  const lab = { count: $('labCount'), watt: $('labWatt'), hours: $('labHours'), yield: $('labYield') };
  let labCount = 8;
  function updateLabChart() {
    if (!$('labCurve')) return;
    const w = Number(lab.watt.value), h = Number(lab.hours.value), y = Number(lab.yield.value) / 100;
    const daily = labCount * w / 1000 * h * y;
    $('labDaily').textContent = fmt(daily, 1);
    $('labWattText').textContent = w; $('labHoursText').textContent = fmt(h, 1); $('labYieldText').textContent = Math.round(y * 100);
    const target = Math.max(0, getNum('monthlyKwh', 420) / 30);
    const peakY = Math.max(1, daily, target) * .9;
    const scale = (v) => 220 - Math.min(190, v / peakY * 185);
    const factors = [0, .01, .09, .28, .56, .83, .98, 1, .91, .69, .43, .2, .05, 0];
    const pts = factors.map((v, i) => [i * (600 / (factors.length - 1)), scale(daily * v)]);
    const path = `M ${pts[0][0]} ${pts[0][1]} ` + pts.slice(1).map(p => `L ${p[0]} ${p[1]}`).join(' ');
    $('labCurve').setAttribute('d', path);
    $('labArea').setAttribute('d', `${path} L 600 230 L 0 230 Z`);
    const targetY = Math.min(220, scale(target)); $('targetLine').setAttribute('y1', targetY); $('targetLine').setAttribute('y2', targetY);
    const msg = daily >= target ? 'La generación estimada alcanza la meta diaria' : 'La generación estimada queda por debajo de la meta';
    $('labMessage').textContent = msg;
  }
  document.querySelectorAll('.lab-count').forEach(btn => btn.addEventListener('click', () => { labCount = Number(btn.dataset.count); document.querySelectorAll('.lab-count').forEach(b => b.classList.toggle('active', b === btn)); updateLabChart(); }));
  [lab.watt, lab.hours, lab.yield].forEach(input => input?.addEventListener('input', updateLabChart));
  $('syncLab')?.addEventListener('click', () => { const s = getScenario(); labCount = s.modules; lab.watt.value = s.watts; lab.hours.value = s.hours; lab.yield.value = Math.round(s.yieldPct * 100); document.querySelectorAll('.lab-count').forEach(b => b.classList.remove('active')); updateLabChart(); $('simulador').scrollIntoView({behavior:'smooth'}); });
  renderPanelCatalog();
  selectPanel(selectedPanelId);
})();
