'use strict';

const el = (id) => document.getElementById(id);
const langStorageKey = 'tw-post-calc.language';
const stateStorageKey = 'tw-post-calc.state.v1';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoSnapshot = null;

function showToast(message, durationMs = 1800, undoState = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  undoSnapshot = undoState;
  toastText.textContent = String(message ?? '');
  if (toastUndo) toastUndo.hidden = !undoState;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoSnapshot = null;
    if (toastUndo) toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

// Global error fallback so unexpected runtime faults never leave a dead blank screen.
function showErrorFallback(err) {
  const banner = el('errorBanner');
  const text = el('errorText');
  if (!banner || !text) return;
  text.textContent = String(err?.message || err || 'Unexpected error');
  banner.hidden = false;
}
window.addEventListener('error', (e) => showErrorFallback(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => showErrorFallback(e.reason));

const DEFAULT_STATE = {
  schemaVersion: 1,
  preset: 'apparel',
  unit: 'g',
  weightVal: '350',
  lengthCm: '25',
  widthCm: '20',
  heightCm: '4',
  requireTracking: false,
  rigid: false,
  isIsland: false
};

let state = { ...DEFAULT_STATE };
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

el('version').textContent = RELEASE + ' · Beta by TaiOne';

language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmt(templateStr, vars) {
  return String(templateStr || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

function formatWeight(weightG) {
  if (weightG >= 1000) {
    const kg = Math.round((weightG / 1000) * 100) / 100;
    return kg + ' kg';
  }
  return Math.round(weightG * 10) / 10 + ' g';
}

function parseHashState() {
  const raw = location.hash.replace(/^#/, '');
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  if (!params.has('w') && !params.has('l')) return null;
  const num = (k) => {
    const v = params.get(k);
    if (v === null || v === '') return '';
    const n = Number(v);
    return Number.isFinite(n) && n > 0 && n <= 50000 ? String(n) : '';
  };
  return {
    schemaVersion: 1,
    preset: '',
    unit: params.get('u') === 'kg' ? 'kg' : 'g',
    weightVal: num('w'),
    lengthCm: num('l'),
    widthCm: num('wi'),
    heightCm: num('h'),
    requireTracking: params.get('t') === '1',
    rigid: params.get('r') === '1',
    isIsland: params.get('i') === '1'
  };
}

function loadInitialState() {
  const fromHash = parseHashState();
  if (fromHash) {
    state = fromHash;
    return;
  }
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.schemaVersion === 1) {
      state = {
        schemaVersion: 1,
        preset: typeof parsed.preset === 'string' ? parsed.preset : '',
        unit: parsed.unit === 'kg' ? 'kg' : 'g',
        weightVal: typeof parsed.weightVal === 'string' ? parsed.weightVal : DEFAULT_STATE.weightVal,
        lengthCm: typeof parsed.lengthCm === 'string' ? parsed.lengthCm : DEFAULT_STATE.lengthCm,
        widthCm: typeof parsed.widthCm === 'string' ? parsed.widthCm : DEFAULT_STATE.widthCm,
        heightCm: typeof parsed.heightCm === 'string' ? parsed.heightCm : DEFAULT_STATE.heightCm,
        requireTracking: Boolean(parsed.requireTracking),
        rigid: Boolean(parsed.rigid),
        isIsland: Boolean(parsed.isIsland)
      };
    }
  } catch {
    state = { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
  if (location.protocol !== 'file:') {
    const p = new URLSearchParams();
    if (state.weightVal) p.set('w', state.weightVal);
    p.set('u', state.unit);
    if (state.lengthCm) p.set('l', state.lengthCm);
    if (state.widthCm) p.set('wi', state.widthCm);
    if (state.heightCm) p.set('h', state.heightCm);
    if (state.requireTracking) p.set('t', '1');
    if (state.rigid) p.set('r', '1');
    if (state.isIsland) p.set('i', '1');
    const nextHash = '#' + p.toString();
    if (location.hash !== nextHash) {
      try { history.replaceState(null, '', nextHash); } catch {}
    }
  }
}

function syncInputsFromState() {
  el('weightInput').value = state.weightVal;
  el('lengthInput').value = state.lengthCm;
  el('widthInput').value = state.widthCm;
  el('heightInput').value = state.heightCm;
  el('unitToggle').textContent = state.unit;
  el('optTrack').setAttribute('aria-pressed', String(state.requireTracking));
  el('optRigid').setAttribute('aria-pressed', String(state.rigid));
  el('optIsland').setAttribute('aria-pressed', String(state.isIsland));
  for (const id of ['presetLetter', 'presetApparel', 'presetBook', 'presetMedium']) {
    const btn = el(id);
    if (btn) btn.setAttribute('aria-pressed', String(btn.dataset.preset === state.preset));
  }
}

function carrierBadgeInfo(carrier, t) {
  if (carrier === 'post') return { label: t.carrierPost, cls: 'carrier-post' };
  if (carrier === 'seven') return { label: t.carrierSeven, cls: 'carrier-seven' };
  if (carrier === 'fami') return { label: t.carrierFami, cls: 'carrier-fami' };
  return { label: t.carrierShopee, cls: 'carrier-shopee' };
}

function formatReason(reason, t) {
  if (reason.type === 'tracking') return t.reasonTracking;
  if (reason.type === 'island') return t.reasonIsland;
  if (reason.type === 'weight') {
    return fmt(t.reasonWeight, { limit: formatWeight(reason.limitG), actual: formatWeight(reason.actualG) });
  }
  if (reason.type === 'sum') return fmt(t.reasonSum, { limit: reason.limitCm, actual: reason.actualCm });
  if (reason.type === 'side') return fmt(t.reasonSide, { limit: reason.limitCm, actual: reason.actualCm });
  if (reason.type === 'pouch') return fmt(t.reasonPouch, { w: reason.pouchCm[0], h: reason.pouchCm[1] });
  if (reason.type === 'box') return fmt(t.reasonBox, { a: reason.boxCm[0], b: reason.boxCm[1], c: reason.boxCm[2] });
  return '';
}

let lastEval = null;

function render() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  const rawW = Number(state.weightVal);
  const weightG = Number.isFinite(rawW) && rawW > 0 ? (state.unit === 'kg' ? rawW * 1000 : rawW) : 0;

  const result = ShippingRates.evaluateShipping({
    weightG,
    lengthCm: Number(state.lengthCm),
    widthCm: Number(state.widthCm),
    heightCm: Number(state.heightCm),
    requireTracking: state.requireTracking,
    rigid: state.rigid,
    isIsland: state.isIsland
  });
  lastEval = result;

  const heroTitle = el('heroTitle');
  const heroMeta = el('heroMeta');
  const heroPrice = el('heroPrice');
  const heroCompare = el('heroCompare');
  const heroBadge = el('heroCarrierBadge');
  const shareBtn = el('shareBtn');
  const eligibleList = el('eligibleList');
  const ineligibleList = el('ineligibleList');
  const noneMsg = el('noneEligibleMsg');

  eligibleList.replaceChildren();
  ineligibleList.replaceChildren();

  if (!result.valid) {
    heroBadge.hidden = true;
    heroTitle.textContent = t.heroEmptyTitle;
    heroMeta.textContent = '';
    heroPrice.textContent = '--';
    heroCompare.textContent = t.heroEmptyHint;
    shareBtn.disabled = true;
    el('eligibleCount').textContent = '0';
    el('ineligibleCount').textContent = '0';
    noneMsg.hidden = true;
    return;
  }

  const dimsText = result.dimsDesc.map((n) => Math.round(n * 10) / 10).join(' × ') + ' cm';
  heroMeta.textContent = fmt(t.heroSummary, {
    dims: dimsText,
    weight: formatWeight(result.weightG),
    sum: result.sumCm
  });

  if (result.eligible.length === 0) {
    heroBadge.hidden = true;
    heroTitle.textContent = t.heroNoneTitle;
    heroPrice.textContent = '--';
    heroCompare.textContent = t.heroNoneHint;
    shareBtn.disabled = true;
    noneMsg.hidden = false;
  } else {
    noneMsg.hidden = true;
    shareBtn.disabled = false;
    const best = result.eligible[0];
    const badge = carrierBadgeInfo(best.carrier, t);
    heroBadge.hidden = false;
    heroBadge.textContent = badge.label;
    heroBadge.className = 'carrier-badge ' + badge.cls;
    heroTitle.textContent = t['svc_' + best.id];
    heroPrice.textContent = 'NT$ ' + best.total;

    if (result.eligible.length > 1) {
      const next = result.eligible[1];
      const diff = next.total - best.total;
      const nextName = t['svc_' + next.id];
      heroCompare.textContent = diff > 0
        ? fmt(t.heroSave, { diff, next: nextName })
        : fmt(t.heroTie, { next: nextName });
    } else {
      heroCompare.textContent = t.heroOnly;
    }

    result.eligible.forEach((opt, idx) => {
      const li = document.createElement('li');
      li.className = 'option-item' + (idx === 0 ? ' is-best' : '');

      const mainCol = document.createElement('div');
      mainCol.className = 'option-main';

      const head = document.createElement('div');
      head.className = 'option-head';
      const b = carrierBadgeInfo(opt.carrier, t);
      const badgeEl = document.createElement('span');
      badgeEl.className = 'carrier-badge ' + b.cls;
      badgeEl.textContent = b.label;
      const nameEl = document.createElement('span');
      nameEl.className = 'option-name';
      nameEl.textContent = t['svc_' + opt.id];
      head.append(badgeEl, nameEl);

      const specEl = document.createElement('div');
      specEl.className = 'option-spec';
      specEl.textContent = t[opt.specKey] || '';

      const tagsEl = document.createElement('div');
      tagsEl.className = 'option-tags';
      const trackTag = document.createElement('span');
      trackTag.className = 'mini-tag' + (opt.tracked ? '' : ' warn');
      trackTag.textContent = opt.tracked ? t.tagTracked : t.tagNoTrack;
      tagsEl.append(trackTag);

      if (opt.letterOnly) {
        const lt = document.createElement('span');
        lt.className = 'mini-tag';
        lt.textContent = t.tagLetterOnly;
        tagsEl.append(lt);
      }
      if (opt.bagFee > 0) {
        const bt = document.createElement('span');
        bt.className = 'mini-tag';
        bt.textContent = t.tagBagExtra;
        tagsEl.append(bt);
      }
      if (opt.fragileWarning) {
        const ft = document.createElement('span');
        ft.className = 'mini-tag warn';
        ft.textContent = t.tagFragile;
        tagsEl.append(ft);
      }
      if (opt.smallFaceNote && opt.minFaceCm) {
        const st = document.createElement('span');
        st.className = 'mini-tag warn';
        st.textContent = fmt(t.tagSmallFace, { w: opt.minFaceCm[0], h: opt.minFaceCm[1] });
        tagsEl.append(st);
      }

      mainCol.append(head, specEl, tagsEl);

      const priceCol = document.createElement('div');
      priceCol.className = 'option-price-col';
      const priceEl = document.createElement('div');
      priceEl.className = 'option-price';
      priceEl.dir = 'ltr';
      priceEl.textContent = 'NT$ ' + opt.total;
      priceCol.append(priceEl);
      if (opt.bagFee > 0) {
        const sub = document.createElement('div');
        sub.className = 'option-subprice';
        sub.textContent = fmt(t.feeBreakdown, { ship: opt.shippingFee, bag: opt.bagFee });
        priceCol.append(sub);
      }

      li.append(mainCol, priceCol);
      eligibleList.append(li);
    });
  }

  for (const opt of result.ineligible) {
    const li = document.createElement('li');
    li.className = 'option-item';
    const mainCol = document.createElement('div');
    mainCol.className = 'option-main';
    const head = document.createElement('div');
    head.className = 'option-head';
    const b = carrierBadgeInfo(opt.carrier, t);
    const badgeEl = document.createElement('span');
    badgeEl.className = 'carrier-badge ' + b.cls;
    badgeEl.textContent = b.label;
    const nameEl = document.createElement('span');
    nameEl.className = 'option-name';
    nameEl.textContent = t['svc_' + opt.id];
    head.append(badgeEl, nameEl);

    const reasonEl = document.createElement('div');
    reasonEl.className = 'option-spec';
    reasonEl.textContent = opt.reasons.map((r) => formatReason(r, t)).join(' · ');
    mainCol.append(head, reasonEl);

    const priceCol = document.createElement('div');
    priceCol.className = 'option-price-col';
    const priceEl = document.createElement('div');
    priceEl.className = 'option-subprice';
    priceEl.dir = 'ltr';
    priceEl.textContent = 'NT$ ' + opt.total;
    priceCol.append(priceEl);

    li.append(mainCol, priceCol);
    ineligibleList.append(li);
  }

  el('eligibleCount').textContent = String(result.eligible.length);
  el('ineligibleCount').textContent = String(result.ineligible.length);
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const val = t[node.dataset.text];
    if (val !== undefined) node.textContent = val;
  }
  const guideBody = el('helpGuideBody');
  if (guideBody) {
    guideBody.replaceChildren();
    const parts = String(t.helpGuideBody || '').split('<br>');
    parts.forEach((line, idx) => {
      if (idx > 0) guideBody.append(document.createElement('br'));
      const m = /^<strong>([^<]+)<\/strong>(.*)$/.exec(line);
      if (m) {
        const strong = document.createElement('strong');
        strong.textContent = m[1];
        guideBody.append(strong, document.createTextNode(m[2]));
      } else {
        guideBody.append(document.createTextNode(line));
      }
    });
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'tw-post-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();
document.addEventListener('keydown', (e) => {
  if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    if (!dialog.open) dialog.showModal();
  }
});

// Input & preset wiring
for (const id of ['presetLetter', 'presetApparel', 'presetBook', 'presetMedium']) {
  el(id).onclick = () => {
    const key = el(id).dataset.preset;
    const p = ShippingRates.PRESETS[key];
    if (!p) return;
    state.preset = key;
    state.unit = 'g';
    state.weightVal = String(p.weightG);
    state.lengthCm = String(p.lengthCm);
    state.widthCm = String(p.widthCm);
    state.heightCm = String(p.heightCm);
    state.rigid = p.rigid;
    syncInputsFromState();
    saveState();
    render();
  };
}

function bindNumberInput(id, field) {
  el(id).addEventListener('input', () => {
    state.preset = '';
    state[field] = el(id).value;
    syncInputsFromState();
    saveState();
    render();
  });
}
bindNumberInput('weightInput', 'weightVal');
bindNumberInput('lengthInput', 'lengthCm');
bindNumberInput('widthInput', 'widthCm');
bindNumberInput('heightInput', 'heightCm');

el('unitToggle').onclick = () => {
  const num = Number(state.weightVal);
  if (state.unit === 'g') {
    state.unit = 'kg';
    if (Number.isFinite(num) && num > 0) {
      state.weightVal = String(Math.round((num / 1000) * 1000) / 1000);
    }
  } else {
    state.unit = 'g';
    if (Number.isFinite(num) && num > 0) {
      state.weightVal = String(Math.round(num * 1000 * 10) / 10);
    }
  }
  syncInputsFromState();
  saveState();
  render();
};

function bindToggle(id, field) {
  el(id).onclick = () => {
    state[field] = !state[field];
    syncInputsFromState();
    saveState();
    render();
  };
}
bindToggle('optTrack', 'requireTracking');
bindToggle('optRigid', 'rigid');
bindToggle('optIsland', 'isIsland');

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = {
    schemaVersion: 1,
    preset: '',
    unit: 'g',
    weightVal: '',
    lengthCm: '',
    widthCm: '',
    heightCm: '',
    requireTracking: false,
    rigid: false,
    isIsland: false
  };
  syncInputsFromState();
  saveState();
  render();
  const t = messages[currentLang()] || messages.en;
  showToast(t.resetToast, 4000, prev);
};

if (toastUndo) {
  toastUndo.onclick = () => {
    if (!undoSnapshot) return;
    state = { ...undoSnapshot };
    undoSnapshot = null;
    syncInputsFromState();
    saveState();
    render();
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  };
}

el('errorRecover').onclick = () => {
  try { localStorage.removeItem(stateStorageKey); } catch {}
  state = { ...DEFAULT_STATE };
  syncInputsFromState();
  el('errorBanner').hidden = true;
  render();
};

el('shareBtn').onclick = async () => {
  if (!lastEval || !lastEval.valid || lastEval.eligible.length === 0) return;
  const code = currentLang();
  const t = messages[code] || messages.en;
  const best = lastEval.eligible[0];
  const dimsText = lastEval.dimsDesc.map((n) => Math.round(n * 10) / 10).join('×') + 'cm';
  const lines = [
    `${t.appTitle} (${t.regionBadge})`,
    `${dimsText} · ${formatWeight(lastEval.weightG)}`,
    `${t.heroKicker}: ${t['svc_' + best.id]} — NT$ ${best.total}`
  ];
  if (lastEval.eligible.length > 1) {
    const next = lastEval.eligible[1];
    lines.push(`#2: ${t['svc_' + next.id]} — NT$ ${next.total}`);
  }
  if (location.protocol !== 'file:') lines.push(location.href);
  const summaryText = lines.join('\n');

  if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: t.appTitle, text: summaryText });
      return;
    } catch { /* Fall back to clipboard on cancel or desktop rejection */ }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast(t.copiedToast);
      return;
    } catch {}
  }
  showToast(summaryText, 3000);
};

loadInitialState();
syncInputsFromState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
