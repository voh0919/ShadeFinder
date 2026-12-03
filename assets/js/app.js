/* ShadeFinder app: photo in, colour picked, products ranked by CIEDE2000. */
(() => {
  const $ = id => document.getElementById(id);
  const { rgbToLab, deltaE00, hexToRgb, rgbToHex, nameOf, palette } = window.Color;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CATS = ['All', 'Lips', 'Cheeks', 'Eyes', 'Nails', 'Base'];
  const FINISHES = ['Matte', 'Satin', 'Sheer', 'Gloss', 'Dewy', 'Shimmer', 'Natural'];
  const PRICES = [['$', 'Under $20'], ['$$', '$20–40'], ['$$$', '$40+']];
  const PAGE = 18;

  let products = [];
  const state = { rgb: null, cat: 'All', finishes: new Set(), prices: new Set(), sort: 'match', shown: PAGE, ranked: [] };
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem('sf-bag') || '[]').map(x => typeof x === 'string' ? { k: x, hex: null } : x); } catch (e) { bag = []; }
  const inBag = k => bag.some(b => b.k === k);
  const saveBag = () => { try { localStorage.setItem('sf-bag', JSON.stringify(bag)); } catch (e) {} $('bagCount').textContent = bag.length; };
  const keyOf = p => p.brand + '|' + p.product + '|' + p.shade;

  fetch('assets/js/products.json').then(r => r.json()).then(d => {
    products = d.map(p => ({ ...p, lab: rgbToLab(hexToRgb(p.hex)) })); buildFilters();
    saveBag();
    const q = new URLSearchParams(location.search).get('hex');
    if (q && /^#?[0-9a-f]{6}$/i.test(q)) startWithColour(hexToRgb(q));
  });

  /* ---------- swatch rendering: the swipe ---------- */
  function swipe(hex, finish, cls = '') {
    const sheen = finish === 'Gloss' || finish === 'Dewy' ? 'gloss' : finish === 'Shimmer' ? 'shim' : finish === 'Sheer' ? 'sheer' : finish === 'Satin' || finish === 'Natural' ? 'satin' : 'matte';
    return `<span class="sw ${sheen} ${cls}" style="--c:${hex}"></span>`;
  }

  /* ---------- start screen ---------- */
  const drop = $('drop'), fileIn = $('fileIn');
  drop.addEventListener('click', () => fileIn.click());
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } });
  fileIn.addEventListener('change', () => { if (fileIn.files[0]) loadFile(fileIn.files[0]); fileIn.value = ''; });
  ['dragenter', 'dragover'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => document.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || e.target === document.documentElement) drop.classList.remove('over'); }));
  document.addEventListener('drop', e => { const f = [...(e.dataTransfer?.files || [])].find(f => f.type.startsWith('image/')); if (f) loadFile(f); });
  document.addEventListener('paste', e => { const it = [...(e.clipboardData?.items || [])].find(i => i.type.startsWith('image/')); if (it) loadFile(it.getAsFile()); });
  document.querySelectorAll('.sampgrid button').forEach(b => b.addEventListener('click', () => loadSrc(b.dataset.src)));

  const hexIn = $('hexIn'), hexDot = $('hexDot');
  const normHex = v => { v = v.trim().replace(/^#?/, '#'); return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : null; };
  hexIn.addEventListener('input', () => { const h = normHex(hexIn.value); hexDot.style.background = h || ''; hexDot.classList.toggle('on', !!h); $('hexErr').textContent = ''; });
  $('hexForm').addEventListener('submit', e => {
    e.preventDefault(); const h = normHex(hexIn.value);
    if (!h) { $('hexErr').textContent = 'Enter a colour code like #C8857D.'; hexIn.focus(); return; }
    startWithColour(hexToRgb(h));
  });

  function startWithColour(rgb) {
    img = null; $('work').hidden = false; $('start').hidden = true; $('work').classList.add('noimg');
    pick(rgb); window.scrollTo({ top: 0 });
  }
  $('miniHex').addEventListener('submit', e => { e.preventDefault(); const h = normHex($('miniHexIn').value); if (!h) { $('miniHexIn').setAttribute('aria-invalid', 'true'); $('miniHexIn').value = ''; $('miniHexIn').placeholder = 'Use a code like #C8857D'; $('miniHexIn').focus(); return; } $('miniHexIn').removeAttribute('aria-invalid'); $('miniHexIn').value = ''; $('miniHexIn').placeholder = 'Try another code'; pick(hexToRgb(h)); });
  $('usePhoto').addEventListener('click', () => { $('work').hidden = true; $('start').hidden = false; window.scrollTo({ top: 0 }); fileIn.click(); });

  /* ---------- photo ---------- */
  const cv = $('cv'), ctx = cv.getContext('2d'), frame = $('frame'), loupe = $('loupe'), lctx = $('lc').getContext('2d'), pin = $('pin');
  const src = document.createElement('canvas'), sctx = src.getContext('2d', { willReadFrequently: true });
  let img = null, cursor = { x: .5, y: .5 };

  function loadFile(f) { const r = new FileReader(); r.onload = () => loadSrc(r.result); r.readAsDataURL(f); }
  function loadSrc(url) {
    const im = new Image();
    im.onload = () => {
      img = im;
      const s = Math.min(1, 1600 / Math.max(im.width, im.height));
      src.width = Math.round(im.width * s); src.height = Math.round(im.height * s);
      sctx.drawImage(im, 0, 0, src.width, src.height);
      $('start').hidden = true; $('work').hidden = false; $('work').classList.remove('noimg');
      drawPhoto(); buildPalette(); hideLoupe();
      const wearable = paletteRgbs.map(c => { const [L, a, b] = rgbToLab(c); return { c, s: L > 28 && L < 88 ? Math.hypot(a, b) : -1 }; }).sort((x, y) => y.s - x.s)[0];
      if (wearable) { pick(wearable.c, findPos(wearable.c), false); autoNote = true; hideLoupe(); }
      window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
      cv.focus({ preventScroll: true });
    };
    im.onerror = () => { $('hexErr').textContent = 'That file couldn\'t be opened as an image. Try a JPG or PNG.'; };
    im.src = url;
  }
  function drawPhoto() {
    if (!img) return;
    const maxW = frame.clientWidth, maxH = innerWidth <= 600 ? innerHeight * 0.3 : Math.min(innerHeight * 0.72, 760);
    const s = Math.min(maxW / src.width, maxH / src.height);
    const w = Math.round(src.width * s), h = Math.round(src.height * s), dpr = devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr;
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(src, 0, 0, cv.width, cv.height);
  }
  addEventListener('resize', () => { drawPhoto(); placePin(); });

  const sampleAt = (fx, fy) => {
    const x = Math.round(fx * (src.width - 1)), y = Math.round(fy * (src.height - 1));
    const x0 = Math.max(0, x - 1), y0 = Math.max(0, y - 1), d = sctx.getImageData(x0, y0, 3, 3).data;
    let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    return [r / n, g / n, b / n].map(Math.round);
  };
  function showLoupe(fx, fy) {
    const x = Math.round(fx * src.width), y = Math.round(fy * src.height), n = 11, z = 132 / n;
    lctx.imageSmoothingEnabled = false; lctx.clearRect(0, 0, 132, 132);
    lctx.drawImage(src, x - (n >> 1), y - (n >> 1), n, n, 0, 0, 132, 132);
    lctx.strokeStyle = 'rgba(255,255,255,.95)'; lctx.lineWidth = 2; lctx.strokeRect(66 - z / 2, 66 - z / 2, z, z);
    const c = sampleAt(fx, fy); loupe.style.setProperty('--c', rgbToHex(c));
    const r = cv.getBoundingClientRect(), fr = frame.getBoundingClientRect();
    let lx = fx * r.width + (r.left - fr.left), ly = fy * r.height + (r.top - fr.top);
    loupe.style.transform = `translate(${lx - 66}px, ${ly - 66 - 96}px)`;
    loupe.classList.add('on');
    $('hint').innerHTML = `${swipe(rgbToHex(c), 'Matte', 'xs')} <span>${nameOf(c)} · ${rgbToHex(c)}</span>`;
  }
  const TOUCH = matchMedia('(hover: none)').matches, HINT = TOUCH ? 'Touch and slide to aim, lift to pick.' : 'Hover to preview, click to pick.';
  const hideLoupe = () => { loupe.classList.remove('on'); $('hint').innerHTML = autoNote ? '<b>Picked for you.</b>&nbsp;' + (TOUCH ? 'Tap' : 'Click') + ' anywhere to choose your own.' : HINT; };
  const posFrom = e => { const r = cv.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  cv.addEventListener('pointermove', e => { if (!img || (e.pointerType !== 'mouse' && !e.buttons && !e.pressure)) return; cursor = posFrom(e); showLoupe(cursor.x, cursor.y); });
  cv.addEventListener('pointerdown', e => { if (!img) return; cursor = posFrom(e); if (e.pointerType !== 'mouse') { cv.setPointerCapture(e.pointerId); showLoupe(cursor.x, cursor.y); } });
  cv.addEventListener('pointerup', e => { if (!img) return; cursor = posFrom(e); pick(sampleAt(cursor.x, cursor.y), cursor); if (e.pointerType !== 'mouse') hideLoupe(); });
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideLoupe(); });
  cv.addEventListener('keydown', e => {
    if (!img) return;
    const step = e.shiftKey ? .05 : .01, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (m) { e.preventDefault(); cursor = { x: Math.min(1, Math.max(0, cursor.x + m[0])), y: Math.min(1, Math.max(0, cursor.y + m[1])) }; showLoupe(cursor.x, cursor.y); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(sampleAt(cursor.x, cursor.y), cursor); }
    else if (e.key === 'Escape') hideLoupe();
  });
  cv.addEventListener('blur', hideLoupe);

  let pinPos = null;
  function placePin() {
    if (!pinPos || !img) { pin.classList.remove('on'); return; }
    const r = cv.getBoundingClientRect(), fr = frame.getBoundingClientRect();
    pin.style.transform = `translate(${pinPos.x * r.width + r.left - fr.left - 11}px, ${pinPos.y * r.height + r.top - fr.top - 11}px)`;
    pin.classList.add('on');
  }

  let paletteRgbs = [], small = null, autoNote = false;
  function findPos(rgb) {
    if (!small) return null; const t = rgbToLab(rgb), d = small.data; let best = 1e9, bi = 0;
    for (let i = 0; i < d.length; i += 4) { const l = rgbToLab([d[i], d[i + 1], d[i + 2]]), dd = (l[0] - t[0]) ** 2 + (l[1] - t[1]) ** 2 + (l[2] - t[2]) ** 2; if (dd < best) { best = dd; bi = i / 4; } }
    return { x: ((bi % small.width) + .5) / small.width, y: (Math.floor(bi / small.width) + .5) / small.height };
  }
  function buildPalette() {
    const t = document.createElement('canvas'), s = 72 / Math.max(src.width, src.height);
    t.width = Math.max(1, Math.round(src.width * s)); t.height = Math.max(1, Math.round(src.height * s));
    const tc = t.getContext('2d'); tc.drawImage(src, 0, 0, t.width, t.height);
    small = tc.getImageData(0, 0, t.width, t.height); paletteRgbs = palette(small, 7).slice(0, 6);
    $('chips').innerHTML = paletteRgbs.map((c, i) => `<button type="button" role="listitem" class="chip" data-i="${i}" style="--c:${rgbToHex(c)}" aria-label="Pick ${nameOf(c)}, ${rgbToHex(c)}"></button>`).join('');
    $('chips').querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => pick(paletteRgbs[+b.dataset.i], findPos(paletteRgbs[+b.dataset.i]))));
  }

  if (window.EyeDropper && !matchMedia('(hover: none)').matches) { $('eyeBtn').hidden = false; $('eyeBtn').addEventListener('click', async () => { try { const r = await new EyeDropper().open(); pick(hexToRgb(r.sRGBHex), null); } catch (e) {} }); }
  $('newBtn').addEventListener('click', () => { $('work').hidden = true; $('start').hidden = false; pinPos = null; drop.focus(); });

  /* ---------- picking + ranking ---------- */
  function pick(rgb, pos = null, announce = true) {
    state.rgb = rgb; state.shown = PAGE;
    const hex = rgbToHex(rgb), lab = rgbToLab(rgb);
    document.documentElement.style.setProperty('--pick', hex);
    document.documentElement.style.setProperty('--pick-ink', lab[0] > 62 ? '#241C20' : '#FFFFFF');
    $('bigSwipe').innerHTML = swipe(hex, 'Satin', 'big');
    $('pickName').textContent = nameOf(rgb); $('pickHexT').textContent = hex; if (announce) autoNote = false;
    pinPos = pos; placePin();
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.style.getPropertyValue('--c').toUpperCase() === hex));
    state.ranked = products.map(p => ({ p, d: deltaE00(lab, p.lab) })).sort((a, b) => a.d - b.d);
    try { history.replaceState(null, '', '?hex=' + hex.slice(1)); } catch (e) {}
    render();
  }

  const label = d => d < 2.5 ? 'Exact match' : d < 5 ? 'Very close' : d < 9 ? 'Good match' : d < 15 ? 'Similar' : 'Not close';
  const PRICE_RANK = { '$': 1, '$$': 2, '$$$': 3 };
  const shopUrl = p => 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(`${p.brand} ${p.product} ${p.shade}`);

  function row(p, d, savedHex) {
    const saved = inBag(keyOf(p));
    const m = savedHex ? `<span class="savedw"><i style="background:${savedHex}"></i>Saved for ${savedHex}</span>` : d == null ? '' : `<span class="match m${d < 2.5 ? 1 : d < 5 ? 2 : d < 9 ? 3 : 4}" title="Colour difference ${d.toFixed(1)}, lower is closer">${label(d)}</span>`;
    return `<li class="item">
      ${swipe(p.hex, p.finish)}
      <div class="itx">
        <p class="brand">${p.brand}</p>
        <p class="pname">${p.shade} <span>${p.product}</span></p>
        <p class="pmeta">${p.type} · ${p.finish} · <span aria-label="Price ${p.price.length} of 3">${p.price}</span></p>
      </div>
      <div class="iact">
        ${m}
        <div class="ibtn">
          <a class="shop" href="${shopUrl(p)}" target="_blank" rel="noopener">Shop</a>
          <button type="button" class="heart${saved ? ' on' : ''}" data-k="${encodeURIComponent(keyOf(p))}" aria-pressed="${saved}" aria-label="${saved ? 'Remove from' : 'Save to'} shade bag: ${p.brand} ${p.shade}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>
          </button>
        </div>
      </div>
    </li>`;
  }

  const passes = p => (!state.finishes.size || state.finishes.has(p.finish)) && (!state.prices.size || state.prices.has(p.price));
  function filtered() {
    let l = state.ranked.filter(({ p }) => (state.cat === 'All' || p.category === state.cat) && passes(p));
    if (state.sort !== 'match') {
      const close = l.filter(r => r.d < 9), rest = l.filter(r => r.d >= 9), dir = state.sort === 'low' ? 1 : -1;
      close.sort((a, b) => dir * (PRICE_RANK[a.p.price] - PRICE_RANK[b.p.price]) || a.d - b.d);
      l = close.concat(rest);
    }
    return l;
  }

  function render() {
    // tabs with counts of close-enough shades
    const close = state.ranked.filter(r => r.d < 15 && passes(r.p));
    $('tabs').innerHTML = CATS.map(c => {
      const n = c === 'All' ? close.length : close.filter(r => r.p.category === c).length;
      return `<button type="button" role="tab" aria-selected="${state.cat === c}" data-c="${c}">${c}<span>${n}</span></button>`;
    }).join('');
    $('tabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { state.cat = b.dataset.c; state.shown = PAGE; render(); }));

    // closest shade in each category, shown on the All tab
    const best = state.cat !== 'All' ? [] : CATS.slice(1).map(c => state.ranked.find(r => r.p.category === c && passes(r.p))).filter(r => r && r.d < 15);
    $('best').innerHTML = best.length ? `<p>Closest in each</p><div class="bestrow">${best.map(r => `<button type="button" data-c="${r.p.category}">${swipe(r.p.hex, r.p.finish, 'sm')}<span><b>${r.p.category}</b>${r.p.shade}</span></button>`).join('')}</div>` : '';
    $('best').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { state.cat = b.dataset.c; state.shown = PAGE; render(); $('bar').scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }));
    const nf = state.finishes.size, np = state.prices.size;
    document.querySelector('[data-dd=finish] .ddn').textContent = nf ? nf : '';
    document.querySelector('[data-dd=price] .ddn').textContent = np ? np : '';
    $('clearAll').hidden = !(nf || np);
    const list = filtered(), vis = list.slice(0, state.shown);
    const good = list.filter(r => r.d < 9).length;
    $('count').textContent = !list.length ? '' : good ? `${good} close ${good === 1 ? 'match' : 'matches'}${state.cat === 'All' ? '' : ' in ' + state.cat.toLowerCase()}, closest first.` : `Nothing very close${state.cat === 'All' ? '' : ' in ' + state.cat.toLowerCase()}. Here are the nearest shades.`;
    $('results').innerHTML = vis.length ? vis.map(r => row(r.p, r.d)).join('') :
      `<li class="empty"><p>No shades match these filters.</p><button type="button" class="ghost sm" id="clearF">Clear filters</button></li>`;
    $('moreBtn').hidden = list.length <= state.shown;
    $('clearF')?.addEventListener('click', clearFilters);
  }

  function clearFilters() { state.finishes.clear(); state.prices.clear(); buildFilters(); state.shown = PAGE; render(); }
  function buildFilters() {
    const used = new Set(products.map(p => p.finish));
    $('ddFinish').innerHTML = FINISHES.filter(f => !products.length || used.has(f)).map(f => `<label><input type="checkbox" value="${f}" ${state.finishes.has(f) ? 'checked' : ''}><span>${f}</span></label>`).join('');
    $('ddPrice').innerHTML = PRICES.map(([v, t]) => `<label><input type="checkbox" value="${v}" ${state.prices.has(v) ? 'checked' : ''}><span>${v}</span><em>${t}</em></label>`).join('');
    $('ddFinish').querySelectorAll('input').forEach(i => i.addEventListener('change', () => { i.checked ? state.finishes.add(i.value) : state.finishes.delete(i.value); state.shown = PAGE; render(); }));
    $('ddPrice').querySelectorAll('input').forEach(i => i.addEventListener('change', () => { i.checked ? state.prices.add(i.value) : state.prices.delete(i.value); state.shown = PAGE; render(); }));
  }
  const closeDDs = except => document.querySelectorAll('.dd').forEach(d => { if (d === except) return; d.querySelector('.ddbtn').setAttribute('aria-expanded', 'false'); d.querySelector('.ddmenu').hidden = true; });
  document.querySelectorAll('.dd').forEach(d => {
    const btn = d.querySelector('.ddbtn'), menu = d.querySelector('.ddmenu');
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') === 'true'; closeDDs(d); btn.setAttribute('aria-expanded', String(!open)); menu.hidden = open; if (!open) menu.querySelector('input')?.focus(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.stopPropagation(); closeDDs(); btn.focus(); } });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeDDs(); });
  $('sortSel').addEventListener('change', e => { state.sort = e.target.value; state.shown = PAGE; render(); });
  $('clearAll').addEventListener('click', clearFilters);
  buildFilters();
  $('moreBtn').addEventListener('click', () => { state.shown += PAGE; render(); });

  // copy hex
  $('pickHex').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('pickHexT').textContent); $('copied').textContent = 'Copied'; } catch (e) { $('copied').textContent = 'Copy failed'; }
    setTimeout(() => { $('copied').textContent = ''; }, 1600);
  });

  /* ---------- shade bag ---------- */
  document.addEventListener('click', e => {
    const h = e.target.closest('.heart'); if (!h) return;
    const k = decodeURIComponent(h.dataset.k), i = bag.findIndex(b => b.k === k);
    if (i >= 0) bag.splice(i, 1); else bag.unshift({ k, hex: state.rgb ? rgbToHex(state.rgb) : null });
    saveBag();
    document.querySelectorAll(`.heart[data-k="${h.dataset.k}"]`).forEach(x => { const on = inBag(k); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    if (!$('bag').hidden) renderBag();
  });
  let bagReturn = null;
  function renderBag() {
    const items = bag.map(b => ({ b, p: products.find(p => keyOf(p) === b.k) })).filter(x => x.p);
    $('bagList').innerHTML = items.map(({ b, p }) => row(p, null, b.hex)).join('');
    $('bagEmpty').hidden = items.length > 0;
  }
  $('bagBtn').addEventListener('click', () => { bagReturn = document.activeElement; renderBag(); $('bag').hidden = false; requestAnimationFrame(() => $('bag').classList.add('open')); $('bag').querySelector('[data-close].ghost').focus(); });
  const closeBag = () => { $('bag').classList.remove('open'); setTimeout(() => { $('bag').hidden = true; }, RM ? 0 : 300); bagReturn?.focus(); };
  $('bag').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeBag(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('bag').hidden) closeBag(); });
})();
