// Scoped adaptation of the supplied timer.js. Each preview has its own lifecycle.
export function mountTimer(root) {
  const host = root.host;
  const frames = new Set(), timeouts = new Set(), intervals = new Set(), observers = new Set();
  const requestAnimationFrame = fn => {
    const id = window.requestAnimationFrame(t => { frames.delete(id); fn(t); });
    frames.add(id); return id;
  };
  const setTimeout = (fn, ms) => { const id = window.setTimeout(() => { timeouts.delete(id); fn(); }, ms); timeouts.add(id); return id; };
  const setInterval = (fn, ms) => { const id = window.setInterval(fn, ms); intervals.add(id); return id; };
  const clearInterval = id => { window.clearInterval(id); intervals.delete(id); };
  class TimerResizeObserver extends ResizeObserver {
    constructor(fn) { super(fn); observers.add(this); }
  }
  const document = {
    getElementById: id => root.getElementById(id),
    createElement: tag => window.document.createElement(tag),
    get activeElement() { return root.activeElement; },
    set title(value) {},
    addEventListener: (...args) => root.addEventListener(...args)
  };
  const localStorage = { getItem: () => null, setItem: () => {} };
const timer = (() => {
  'use strict';

  /* ===================== config ===================== */
  const LABEL   = 'Timer';      // text on the right of the island
  const MIN     = 1;            // seconds
  const MAX     = 3599;         // 59:59
  const DEFAULT = 15;
  const S  = 1.06;              // tick spacing (em)
  const TW = 0.70, TH = 2.3;    // tick size (em)
  const CW = 25,   CH = 5.6;    // canvas size (em)
  const ORANGE = [255, 106, 10], GRAY = [92, 92, 98], LGRAY = [142, 142, 147];
  const FONT = '-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,"Segoe UI",Roboto,system-ui,sans-serif';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===================== dom ===================== */
  const $ = id => document.getElementById(id);
  const shell = $('shell'), shadow = $('shadow'), island = $('island'), content = $('content');
  const ruler = $('ruler'), cv = $('cv'), cvb = $('cvb');
  const numEl = $('num'), numwrap = $('numwrap'), input = $('edit'), btn = $('btn'), labelEl = $('label');
  const hintbox = $('hintbox'), h1El = $('h1'), h2El = $('h2');
  const compactEl = $('compact'), ctimeEl = $('ctime'), carc = $('carc');
  const ctx = cv.getContext('2d'), ctxb = cvb.getContext('2d');
  labelEl.textContent = LABEL;

  /* ===================== helpers ===================== */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, t) => `rgb(${(a[0] + (b[0] - a[0]) * t) | 0},${(a[1] + (b[1] - a[1]) * t) | 0},${(a[2] + (b[2] - a[2]) * t) | 0})`;
  const fmt = s => s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const fmtLabel = s => s < 60 ? `${s}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  const SUPPORTS_LINEAR = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0,1)'));
  function makeSpring(k, c) {            // damped spring -> CSS linear() easing
    const w0 = Math.sqrt(k), z = c / (2 * w0), wd = w0 * Math.sqrt(Math.max(1 - z * z, 1e-4));
    const f = t => 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
    const T = Math.min(4.6 / (z * w0), 2.2), N = 48, pts = [];
    for (let i = 0; i <= N; i++) pts.push(+f(T * i / N).toFixed(4));
    pts[N] = 1;
    return {
      duration: Math.round(T * 1000),
      easing: SUPPORTS_LINEAR ? `linear(${pts.join(',')})` : 'cubic-bezier(.3,1.35,.5,1)'
    };
  }

  /* ===================== audio ===================== */
  let ac;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function click() {
    const a = audio(); if (!a) return;
    const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(2400, t);
    o.frequency.exponentialRampToValueAtTime(900, t + .025);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.05, t + .002);
    g.gain.exponentialRampToValueAtTime(.0001, t + .03);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + .04);
  }
  function chime() {
    const a = audio(); if (!a) return;
    const t0 = a.currentTime + .02;
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
      const t = t0 + i * .13, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.11, t + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t + 1.3);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.4);
    });
  }

  /* ===================== state ===================== */
  let duration = DEFAULT;
  try { const s = +localStorage.getItem('island-timer'); if (s >= MIN && s <= MAX) duration = Math.round(s); } catch (e) {}
  const save = () => { try { localStorage.setItem('island-timer', String(duration)); } catch (e) {} };

  let pos = duration;        // seconds shown on the ruler (float)
  let vel = 0;               // ticks / second
  let phys = 'none';         // 'none' | 'fling' | 'spring'
  let target = duration;
  let mode = 'idle';         // 'idle' | 'running' | 'done'
  let end = 0;
  let dragging = false, editing = false, collapsed = false;
  let lastManual = -1e9, lastClick = 0, doneT = 0, wheelAcc = 0;

  function glideTo(t) {
    const d = t - pos;
    if (Math.abs(d) > 40) pos = t - Math.sign(d) * 40;   // don't zip across thousands of ticks
    target = t; phys = 'spring'; vel = 0;
  }

  /* ===================== canvas ruler ===================== */
  let u = 16, dpr = 1;
  let mainRoller = null, compactRoller = null;
  function resize() {
    u = parseFloat(getComputedStyle(shell).fontSize) || 16;
    if (mainRoller) { mainRoller.measure(); compactRoller.measure(); }
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    for (const c of [cv, cvb]) { c.width = Math.round(CW * u * dpr); c.height = Math.round(CH * u * dpr); }
  }
  new TimerResizeObserver(resize).observe(shell);
  resize();

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    const s = dpr * u, w = cv.width, h = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cx = CW / 2, cy = 2.3 + TH / 2, ly = 1.15;
    const first = Math.max(MIN, Math.floor(pos - 14));
    const last  = Math.min(MAX, Math.ceil(pos + 14));
    const glowI = mode === 'running' ? Math.ceil(pos) : -1;

    ctx.setTransform(s, 0, 0, s, 0, 0);
    for (let i = first; i <= last; i++) {
      const x = cx + (i - pos) * S;
      const f = clamp(pos - i + 1, 0, 1);
      const d = i - pos;
      const hh = TH * (1 + .07 * Math.exp(-d * d * .9));
      ctx.fillStyle = mix(GRAY, ORANGE, f);
      if (i === glowI) { ctx.shadowColor = 'rgba(255,106,10,.75)'; ctx.shadowBlur = .9 * s; }
      rr(x - TW / 2, cy - hh / 2, TW, hh, TW / 2);
      ctx.fill();
      if (i === glowI) ctx.shadowBlur = 0;
    }

    // labels every 10 seconds (pixel space so the font stays crisp)
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${1.02 * s}px ${FONT}`;
    for (let i = Math.ceil(first / 10) * 10; i <= last; i += 10) {
      if (i < MIN) continue;
      const x = cx + (i - pos) * S;
      ctx.fillStyle = mix(LGRAY, ORANGE, clamp(pos - i + 1, 0, 1));
      ctx.fillText(fmtLabel(i), x * s, ly * s);
    }

    ctxb.clearRect(0, 0, w, h);
    ctxb.drawImage(cv, 0, 0);
  }

  /* ===================== rolling number (iOS numericText style) =====================
     Built from how the iOS effect and its open-source recreations (NumberFlow's "iOS" preset,
     rolling-digit CALayer implementations) behave:
       - every character is a vertical wheel and ONLY the characters that change roll
       - a spring drives the wheel (mass 1, stiffness ~170-190, damping ~20: a touch of overshoot)
       - motion blur follows the wheel's speed and clears as it settles; moving digits squish a little
       - the roll is short; digits cross-fade through the wheel window instead of travelling far
       - entering digits roll in, leaving digits roll out, and the row re-flows on a spring
       - when several digits change at once the higher digit starts first (small stagger)
       - direction follows the value: counting down rolls one way, counting up the other
     Each Roller owns its own wheels, font size (fontPx) and width cache, so the big number and the
     compact-pill time can both use it.                                                          */
  const ROLL = {
    spacing: .62,        // distance between wheel slots, in digit heights (short travel)
    stiffness: 190, damping: 20,       // wheel spring
    wStiffness: 260, wDamping: 28,     // horizontal re-flow spring
    blur: .06,           // blur sigma at full speed, in digit heights
    blurSpeed: 6,        // wheel speed (slots/sec) where blur and squish peak
    squish: .26,         // horizontal squish of a moving digit
    stagger: .04         // seconds between changing digits, higher digits first
  };
  const COUNTDOWN_ROLLS_DOWN = true;   // set false if you want a countdown to roll upward instead

  class Slot {
    constructor(owner) {
      this.o = owner;                     // the Roller this wheel belongs to
      this.el = document.createElement('span'); this.el.className = 'slot';
      this.items = new Map();             // wheel index -> glyph element
      this.target = 0; this.y = 0; this.v = 0;
      this.want = ''; this.pending = null; this.delay = 0;
      this.w = 0; this.wv = 0; this.wt = 0; this.active = false;
    }
    addItem(i, ch) {
      const e = document.createElement('span'); e.className = 'it'; e.textContent = ch;
      this.el.appendChild(e); this.items.set(i, e);
    }
    removeItem(i) { const e = this.items.get(i); if (e) { e.remove(); this.items.delete(i); } }
    snap(ch) {                            // jump to a character with no animation
      for (const e of this.items.values()) e.remove();
      this.items.clear();
      this.want = ch; this.pending = null; this.target = 0; this.y = 0; this.v = 0;
      if (ch) this.addItem(0, ch);
      this.wt = this.w = this.o.charW(ch); this.wv = 0; this.active = false;
      this.layout();
    }
    request(ch, s, delay) {               // roll to a new character (s = +1 up, -1 down)
      if (ch === this.want) return;
      this.want = ch; this.pending = { ch, s }; this.delay = delay; this.active = true;
    }
    apply() {
      const { ch, s } = this.pending; this.pending = null;
      this.target += s;
      this.removeItem(this.target);
      if (ch) this.addItem(this.target, ch);
      this.wt = this.o.charW(ch);
    }
    step(dt) {
      if (this.pending) { this.delay -= dt; if (this.delay <= 0) this.apply(); }
      this.v += (-ROLL.stiffness * (this.y - this.target) - ROLL.damping * this.v) * dt;
      this.y += this.v * dt;
      this.wv += (-ROLL.wStiffness * (this.w - this.wt) - ROLL.wDamping * this.wv) * dt;
      this.w += this.wv * dt;
      if (!this.pending && Math.abs(this.y - this.target) < .0015 && Math.abs(this.v) < .01 &&
          Math.abs(this.w - this.wt) < .0005 && Math.abs(this.wv) < .01) {
        this.y = this.target; this.v = 0; this.w = this.wt; this.wv = 0; this.active = false;
        for (const [i, e] of this.items) if (i !== this.target) { e.remove(); this.items.delete(i); }
      }
      this.layout();
    }
    layout() {
      this.el.style.width = Math.max(0, this.w) + 'em';
      const k = Math.min(Math.abs(this.v) / ROLL.blurSpeed, 1);
      const blur = ROLL.blur * this.o.fontPx * k, sq = 1 - ROLL.squish * k;
      for (const [i, e] of this.items) {
        const d = i - this.y;
        if (Math.abs(d) > 1.6 && i !== this.target) { e.remove(); this.items.delete(i); continue; }
        e.style.opacity = clamp(1 - Math.abs(d) * 1.25, 0, 1);
        e.style.transform = `translateY(${d * ROLL.spacing}em) scaleX(${sq})`;
        e.style.filter = blur > .15 ? `blur(${blur.toFixed(2)}px)` : 'none';
      }
    }
  }

  class Roller {
    constructor(host, onText, opts) {
      this.onText = onText || null;
      this.track = (opts && opts.track) || 0;     // extra breathing room added to every character (em)
      this.colon = (opts && opts.colon) || 0;     // extra room around ":" (em)
      this.rollEl = document.createElement('span');
      this.rollEl.className = 'roll';
      host.appendChild(this.rollEl);
      this.slots = [];                    // slots[0] is the right-most character
      this.curText = '';
      this.cache = new Map();
      this.fontPx = 70;
      this.measure();
    }
    measure() {                           // re-read the font size and re-fit every wheel
      const fs = parseFloat(getComputedStyle(this.rollEl).fontSize);
      this.fontPx = fs > 0 ? fs : 70;
      this.cache.clear();
      for (const s of this.slots) {
        if (s.pending) continue;
        s.wt = this.charW(s.want);
        if (!s.active) { s.w = s.wt; s.layout(); }
      }
    }
    charW(ch) {                           // width of a character in digit-heights (em of the number)
      if (!ch) return 0;
      let w = this.cache.get(ch);
      if (w == null) {
        const m = document.createElement('span');
        m.className = 'it measure'; m.textContent = ch; this.rollEl.appendChild(m);
        w = m.offsetWidth / (this.fontPx || 70);
        m.remove(); this.cache.set(ch, w);
      }
      return w + this.track + (ch === ':' ? this.colon : 0);
    }
    set(text, dir) {
      if (text === this.curText) return;
      const slots = this.slots, chars = [...text].reverse();
      while (slots.length < chars.length) {
        const s = new Slot(this); s.snap(''); slots.push(s); this.rollEl.appendChild(s.el);
      }
      if (!this.curText || reduce) {
        slots.forEach((s, i) => s.snap(chars[i] || ''));
      } else {
        const sign = (dir > 0 ? 1 : -1) * (COUNTDOWN_ROLLS_DOWN ? 1 : -1);
        const changed = [];
        slots.forEach((s, i) => { if ((chars[i] || '') !== s.want) changed.push(i); });
        changed.sort((a, b) => b - a);    // higher digits first
        changed.forEach((i, rank) => slots[i].request(chars[i] || '', sign, changed.length > 1 ? rank * ROLL.stagger : 0));
      }
      this.curText = text;
      if (this.onText) this.onText(text);
    }
    step(dt) {
      const slots = this.slots;
      for (const s of slots) if (s.active) s.step(dt);
      while (slots.length && !slots[slots.length - 1].active && slots[slots.length - 1].want === '') {
        slots.pop().el.remove();          // fully collapsed leading slot
      }
    }
  }

  mainRoller = new Roller(numEl, t => numEl.setAttribute('aria-label', 'Set time, ' + t));
  compactRoller = new Roller(ctimeEl, null, { track: .06, colon: .08 });

  /* ===================== motion effects ===================== */
  function ring() {
    if (reduce) return;
    const c = collapsed;
    for (let k = 0; k < 2; k++) {
      const r = document.createElement('div'); r.className = 'ring';
      if (c) Object.assign(r.style, { inset: 'auto', left: '8.95em', top: '.7em', width: '9.6em', height: '3.3em', borderRadius: '1.65em' });
      shell.appendChild(r);
      r.animate([{ transform: 'scale(1)', opacity: .85 }, { transform: c ? 'scale(1.35,1.9)' : 'scale(1.14,1.22)', opacity: 0 }],
        { duration: 1000, delay: k * 220, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' }).onfinish = () => r.remove();
    }
  }
  function intro() {
    if (reduce) return;
    const sp = makeSpring(120, 12);
    island.animate([
      { clipPath: 'inset(.7em 8.95em 9em 8.95em round 1.65em)' },
      { clipPath: 'inset(-1em -1em -1em -1em round 3.6em)' }
    ], { duration: sp.duration + 100, easing: sp.easing, fill: 'backwards' });
    shadow.animate([
      { transform: 'translateY(1.2em) scale(.28,.17)', opacity: .3 },
      { transform: 'translateY(1.2em) scale(1)', opacity: 1 }
    ], { duration: sp.duration + 100, easing: sp.easing, fill: 'backwards' });
    content.animate([
      { opacity: 0, transform: 'scale(.86)', filter: 'blur(.6em)' },
      { opacity: 1, transform: 'none', filter: 'blur(0)' }
    ], { duration: 520, delay: 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }

  /* ===================== expand <-> compact ===================== */
  /* Width and height each run on their own spring (width a touch snappier), so the shape
     squashes and settles like the real thing, and the morph can be interrupted mid-flight.
     Everything else (content, pill, shadow) is derived from the same two springs, so it
     stays locked to the shape and to the same centre point. */
  const PILL_X = 8.95, PILL_T = .7, PILL_H = 3.3, BOX_H = 13, PILL_R = 1.65, FULL_R = 3.6;
  const PILL_B = BOX_H - PILL_T - PILL_H;                  // inset of the pill's bottom edge inside the island box
  /* Each edge runs on its own spring [stiffness, damping]: the top follows quickly, the bottom trails a
     little (a soft stretch), the sides sit in between. Opening keeps a touch of bounce; closing is close
     to critically damped so it just glides in and settles, with no wobble. */
  const SPR_OPEN  = { w: [190, 17], t: [240, 23], h: [150, 15] };
  const SPR_CLOSE = { w: [210, 29], t: [280, 33], h: [180, 27] };
  let SPR = SPR_OPEN;
  const M = { w: 1, wv: 0, h: 1, hv: 0, top: 1, topv: 0, t: 1, on: false };   // 1 = expanded, 0 = compact
  function applyMorph() {
    const pw = M.w, ph = M.h, pt = M.top;
    const q = clamp((pw + ph + pt) / 3, 0, 1);
    const ix = Math.min((1 - pw) * PILL_X, 13);
    const it = Math.min((1 - pt) * PILL_T, 6);
    const ib = Math.min((1 - ph) * PILL_B, 12);
    const r = clamp(PILL_R + (FULL_R - PILL_R) * ph, 1.2, 4.2);
    island.style.clipPath = `inset(${it.toFixed(3)}em ${ix.toFixed(3)}em ${ib.toFixed(3)}em ${ix.toFixed(3)}em round ${r.toFixed(3)}em)`;

    const ca = clamp((q - .45) / .4, 0, 1);                // full view fades out while the shape is still shrinking
    content.style.opacity = ca.toFixed(3);
    content.style.transform = `scale(${(.88 + .12 * q).toFixed(3)})`;
    content.style.filter = ca >= .999 ? 'none' : `blur(${((1 - ca) * .22).toFixed(3)}em)`;
    content.style.visibility = ca < .01 ? 'hidden' : 'visible';

    const pa = clamp((.6 - q) / .4, 0, 1);                 // pill fades in underneath, overlapping a little
    compactEl.style.opacity = pa.toFixed(3);
    compactEl.style.transform = `scale(${(.88 + .12 * pa).toFixed(3)})`;
    compactEl.style.filter = pa >= .999 ? 'none' : `blur(${((1 - pa) * .16).toFixed(3)}em)`;
    compactEl.style.visibility = pa < .01 ? 'hidden' : 'visible';
  }
  function morphStep(dt) {
    if (!M.on) return;
    const n = 4, h = dt / n, s = SPR;
    for (let i = 0; i < n; i++) {
      M.wv += (-s.w[0] * (M.w - M.t) - s.w[1] * M.wv) * h; M.w += M.wv * h;
      M.hv += (-s.h[0] * (M.h - M.t) - s.h[1] * M.hv) * h; M.h += M.hv * h;
      M.topv += (-s.t[0] * (M.top - M.t) - s.t[1] * M.topv) * h; M.top += M.topv * h;
    }
    const near = (x, v) => Math.abs(x - M.t) < .0008 && Math.abs(v) < .01;
    if (near(M.w, M.wv) && near(M.h, M.hv) && near(M.top, M.topv)) {
      M.w = M.h = M.top = M.t; M.wv = M.hv = M.topv = 0; M.on = false;
    }
    applyMorph();
  }

  const setInert = (el, v) => { if ('inert' in el) el.inert = v; };
  setInert(compactEl, true);
  function setCollapsed(v) {
    if (collapsed === v) return;
    if (v && editing) endEdit(true);
    collapsed = v;
    shell.classList.toggle('collapsed', v);
    setInert(content, v);
    setInert(compactEl, !v);
    if (v) { try { const a = document.activeElement; if (a && content.contains(a)) a.blur(); } catch (e) {} }
    M.t = v ? 0 : 1;
    SPR = v ? SPR_CLOSE : SPR_OPEN;
    if (reduce) { M.w = M.h = M.top = M.t; M.wv = M.hv = M.topv = 0; M.on = false; applyMorph(); }
    else M.on = true;
    buzz(6);
  }

  /* ===================== timer logic ===================== */
  function setBtn(state) {
    btn.dataset.s = state;
    btn.setAttribute('aria-label', state === 'stop' ? 'Stop timer' : 'Start timer');
  }
  function start() {
    audio();
    const v = Math.round(clamp(pos, MIN, MAX));
    duration = v; save();
    pos = v; vel = 0; phys = 'none';
    mode = 'running'; end = performance.now() + v * 1000;
    setBtn('stop'); buzz(12);
  }
  function stop() {
    if (mode !== 'running') return;
    mode = 'idle'; glideTo(duration);
    setBtn('play'); buzz(8);
    document.title = LABEL;
  }
  function finish() {
    if (mode !== 'running') return;
    mode = 'done'; pos = 0; vel = 0; phys = 'none';
    setBtn('play');
    chime(); buzz([60, 50, 60, 50, 120]); ring();
    if (!reduce) {
      const flash = [{ opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }];
      numEl.animate(flash, { duration: 900 });
      ctimeEl.animate(flash, { duration: 900 });
      compactEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }],
        { duration: 560, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    }
    document.title = LABEL;
    clearTimeout(doneT);
    doneT = setTimeout(() => { if (mode === 'done') { mode = 'idle'; glideTo(duration); } }, 2000);
  }
  function resetFromDone() {
    clearTimeout(doneT); mode = 'idle'; glideTo(duration);
  }
  function adjust(n) {
    if (mode !== 'idle') return;
    const base = phys === 'spring' ? target : Math.round(pos);
    lastManual = performance.now();
    target = clamp(base + n, MIN, MAX); phys = 'spring';
  }

  // physics + countdown
  function step(now, dt) {
    if (dragging) return;
    if (mode === 'running') {
      pos = Math.max(0, (end - now) / 1000);
      if (pos <= 0) finish();
      return;
    }
    if (phys === 'fling') {
      vel *= Math.exp(-2.6 * dt); pos += vel * dt;
      if (pos < MIN || pos > MAX) { phys = 'spring'; target = clamp(pos, MIN, MAX); vel *= .4; }
      else if (Math.abs(vel) < 5) { phys = 'spring'; target = clamp(Math.round(pos), MIN, MAX); }
    }
    if (phys === 'spring') {
      const k = 220, c = 2 * Math.sqrt(k) * .85;
      vel += (-k * (pos - target) - c * vel) * dt;
      pos += vel * dt;
      if (Math.abs(pos - target) < .0008 && Math.abs(vel) < .02) { pos = target; vel = 0; phys = 'none'; }
    }
  }

  // compact pill progress ring (full while idle, drains while running, smooth between states)
  const RING_C = 50.265;
  let ringFrac = 1;
  function updateRing(dt) {
    const t = mode === 'running' ? clamp(pos / duration, 0, 1) : mode === 'done' ? 0 : 1;
    ringFrac = mode === 'running' ? t : ringFrac + (t - ringFrac) * (1 - Math.exp(-dt * 10));
    carc.style.strokeDashoffset = (RING_C * (1 - ringFrac)).toFixed(3);
    carc.style.opacity = ringFrac < .004 ? 0 : 1;
  }

  let lastT = performance.now(), lastNum = null, prevRi = Math.round(pos);
  function frame(now) {
    const dt = Math.min((now - lastT) / 1000, .05); lastT = now;
    step(now, dt);
    morphStep(dt);
    updateHints();
    draw();
    mainRoller.step(dt);
    compactRoller.step(dt);
    updateRing(dt);

    const ri = Math.round(pos);
    if (ri !== prevRi) {
      prevRi = ri;
      if (mode === 'idle' && now - lastManual < 900 && now - lastClick > 30) { click(); lastClick = now; }
    }

    const n = mode === 'running' ? Math.ceil(pos - 1e-6) : ri;
    if (n !== lastNum) {
      const dir = lastNum == null ? 0 : (n < lastNum ? -1 : 1);
      mainRoller.set(fmt(n), dir);
      compactRoller.set(clock(n), dir);
      lastNum = n;
      ruler.setAttribute('aria-valuenow', n);
      ruler.setAttribute('aria-valuetext', fmt(n));
      compactEl.setAttribute('aria-label', 'Expand timer, ' + clock(n));
    }
    requestAnimationFrame(frame);
  }

  // keeps time + title honest when the tab is in the background
  setInterval(() => {
    if (mode !== 'running' || dragging) return;
    const n = performance.now();
    if (n >= end) { pos = 0; finish(); return; }
    document.title = fmt(Math.ceil((end - n) / 1000)) + ' · ' + LABEL;
  }, 250);

  /* ===================== ruler dragging ===================== */
  const RB = 3;
  const rub = (x, lo, hi) =>
    x < lo ? lo - RB * (1 - Math.exp((x - lo) / RB)) :
    x > hi ? hi + RB * (1 - Math.exp((hi - x) / RB)) : x;

  let dragX = 0, dragPos = 0, samples = [];
  ruler.addEventListener('pointerdown', e => {
    if (editing || e.button > 0 || mode === 'done') return;
    audio();
    try { ruler.setPointerCapture(e.pointerId); } catch (err) {}
    dragging = true;
    dragX = e.clientX; dragPos = pos; phys = 'none'; vel = 0;
    samples = [{ t: performance.now(), x: e.clientX }];
    lastManual = performance.now();
  });
  ruler.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now();
    pos = rub(dragPos - (e.clientX - dragX) / (S * u), MIN, MAX);
    lastManual = now;
    samples.push({ t: now, x: e.clientX });
    while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    if (mode === 'running') {
      pos = clamp(pos, MIN, MAX); end = performance.now() + pos * 1000; return;
    }
    let v = 0;
    if (samples.length > 1) {
      const a = samples[0], b = samples[samples.length - 1], dt = (b.t - a.t) / 1000;
      if (dt > .005 && performance.now() - b.t < 80) v = -((b.x - a.x) / dt) / (S * u);
    }
    v = clamp(v, -500, 500);
    if (Math.abs(v) > 8) { phys = 'fling'; vel = v; }
    else glideTo(clamp(Math.round(pos), MIN, MAX));
  }
  ruler.addEventListener('pointerup', endDrag);
  ruler.addEventListener('pointercancel', endDrag);
  ruler.addEventListener('lostpointercapture', endDrag);

  ruler.addEventListener('wheel', e => {
    if (mode !== 'idle' || editing) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAcc += d / 25;
    const n = Math.trunc(wheelAcc);
    if (n) { wheelAcc -= n; adjust(n); }
  }, { passive: false });

  /* ===================== typing a time ===================== */
  function parseTime(t) {
    t = t.trim().toLowerCase(); if (!t) return null;
    let m;
    if ((m = t.match(/^(\d+):(\d{1,2})$/))) return +m[1] * 60 + +m[2];
    if ((m = t.match(/^(?:(\d+)\s*m(?:in)?\s*)?(?:(\d+)\s*s?(?:ec)?)?$/)) && (m[1] || m[2]))
      return (+m[1] || 0) * 60 + (+m[2] || 0);
    return null;
  }
  function startEdit(seed) {
    if (mode !== 'idle' || editing || collapsed) return;
    editing = true; numwrap.classList.add('editing');
    input.value = seed == null ? String(Math.round(pos)) : '';
    input.focus();
    if (seed == null) input.select();
  }
  function endEdit(commit) {
    if (!editing) return;
    editing = false; numwrap.classList.remove('editing');
    if (commit) {
      const v = parseTime(input.value);
      if (v != null) { lastManual = performance.now(); glideTo(clamp(v, MIN, MAX)); }
    }
    input.blur();
  }
  numEl.addEventListener('click', () => startEdit());
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); endEdit(true); }
    else if (e.key === 'Escape') { e.preventDefault(); endEdit(false); }
    e.stopPropagation();
  });
  input.addEventListener('blur', () => endEdit(true));

  /* ===================== button + keyboard ===================== */
  btn.addEventListener('pointerdown', audio);
  btn.addEventListener('click', () => {
    if (mode === 'running') stop();
    else if (mode === 'done') resetFromDone();
    else start();
  });

  // clicking outside (or Esc) collapses the island into the compact pill; tapping the pill expands it
  compactEl.addEventListener('click', e => { e.stopPropagation(); setCollapsed(false); });
  document.addEventListener('pointerdown', e => {
    if (!collapsed && !island.contains(e.target)) setCollapsed(true);
  });

  root.addEventListener('keydown', e => {
    if (editing || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter') {
      if (e.target === btn || e.target === numEl || e.target === compactEl) return;
      e.preventDefault(); btn.click();
    } else if (k === 'Escape') {
      if (mode === 'running') stop(); else if (!collapsed) setCollapsed(true);
    } else if (k === 'ArrowLeft' || k === 'ArrowDown') {
      e.preventDefault(); adjust(e.shiftKey ? -10 : -1);
    } else if (k === 'ArrowRight' || k === 'ArrowUp') {
      e.preventDefault(); adjust(e.shiftKey ? 10 : 1);
    } else if (/^[0-9]$/.test(k)) {
      if (!collapsed) startEdit('');   // the typed digit lands in the focused input
    }
  });

  /* ===================== hint text ===================== */
  function setHint(el, text) {
    if (el.dataset.t === text) return;
    const first = el.dataset.t == null;
    el.dataset.t = text;
    if (first || reduce) { el.textContent = text; return; }
    if (el._a) el._a.cancel();
    const out = el._a = el.animate(
      [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(.4em)', filter: 'blur(.3em)' }],
      { duration: 150, easing: 'ease-in', fill: 'forwards' });
    out.onfinish = () => {
      el.textContent = el.dataset.t;           // always the latest text, even if it changed mid-fade
      out.cancel();
      el._a = el.animate(
        [{ opacity: 0, transform: 'translateY(-.4em)', filter: 'blur(.3em)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
  }
  let hintKey = '';
  function updateHints() {
    const key = (collapsed ? 'c' : 'e') + mode;
    if (key === hintKey) return;
    hintKey = key;
    setHint(h1El, collapsed ? 'Click the island to expand it' : 'Click outside to make it compact');
    setHint(h2El,
      mode === 'running' ? 'Press Space to stop the timer' :
      mode === 'done'    ? 'Time’s up — press Space to reset' :
                           'Press Space to start the timer');
  }

  /* ===================== go ===================== */
  setBtn('play');
  document.title = LABEL;
  requestAnimationFrame(t => { lastT = t; frame(t); });
  intro();

  // tiny API in case you embed it as a component
  return {
    start, stop,
    collapse() { setCollapsed(true); },
    expand() { setCollapsed(false); },
    set(sec) { if (mode === 'idle') { lastManual = performance.now(); glideTo(clamp(Math.round(sec), MIN, MAX)); } },
    get remaining() { return mode === 'running' ? Math.max(0, (end - performance.now()) / 1000) : pos; }
  };
})();

  let engaged = false;
  const engage = () => { engaged = true; };
  const outside = event => {
    if (engaged && !event.composedPath().includes(host)) timer.collapse();
  };
  root.addEventListener("pointerdown", engage);
  window.document.addEventListener("pointerdown", outside);
  return () => {
    root.removeEventListener("pointerdown", engage);
    window.document.removeEventListener("pointerdown", outside);
    frames.forEach(id => window.cancelAnimationFrame(id));
    timeouts.forEach(id => window.clearTimeout(id));
    intervals.forEach(id => window.clearInterval(id));
    observers.forEach(o => o.disconnect());
  };
}
