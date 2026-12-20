/* ═══════════════════════════════════════════════════════════════
   Navai's Portfolio — logique du site (GSAP, aucun build requis)
   Sommaire :
   1. Outils          5. Layout + orbite
   2. Fond dynamique  6. Sections (panneaux)
   3. Avatar (MOI)    7. Curseur
   4. Intro           8. Démarrage
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const D = window.PORTFOLIO || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;

  // Couleur d'accent de chaque section (palette + versions claires lisibles sur fond sombre)
  const ACCENT = { me: '#E3D473', character: '#D72E2E', enviro: '#2E9C87', print: '#8E63E0', jam: '#F08A3C' };
  const ORDER = ['me', 'character', 'enviro', 'print', 'jam'];
  const NUM = { me: '00', character: '01', enviro: '02', print: '03', jam: '04' };
  const LABEL = { me: 'Me', character: 'Character book', enviro: 'Enviro book', print: 'Print', jam: 'Jam' };

  const stage = $('#stage');
  const orbit = $('#orbit');
  const title = $('.title');
  const star = $('#star');
  const panel = $('#panel');
  const panelBody = $('#panel-body');
  const bgEl = $('#bg');
  const fx = $('#fx');
  const meEl = $('.me');

  let ready = false;       // intro terminée
  let paused = false;      // bouton « pause animations »
  let current = null;      // section ouverte

  /* ═════════ 1. EFFET « DESSIN À LA MAIN » ═════════ */
  const boilNode = $('#boil-t');
  let boilSeed = 1, boilTimer = null;
  function startBoil() {
    if (boilTimer || reduce) return;
    boilTimer = setInterval(() => {
      if (document.hidden) return;
      boilSeed = (boilSeed % 30) + 1;
      boilNode.setAttribute('seed', boilSeed);
    }, 150);
  }
  function stopBoil() { clearInterval(boilTimer); boilTimer = null; }

  /* Découpe un texte en lettres animables (les mots restent insécables : pas de coupure au milieu d'un mot) */
  function splitLetters(el) {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    const out = [];
    text.split(/(\s+)/).forEach((chunk) => {
      if (!chunk) return;
      if (/^\s+$/.test(chunk)) { el.appendChild(document.createTextNode(' ')); return; }
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      [...chunk].forEach((ch) => {
        const s = document.createElement('span');
        s.className = 'ltr';
        s.textContent = ch;
        w.appendChild(s);
        out.push(s);
      });
      el.appendChild(w);
    });
    return out;
  }

  /* ═════════ 2. FOND DYNAMIQUE (blobs + vidéos) ═════════ */
  const ambient = [];
  const accentBlob = $('.blob.accent');

  function initBackground() {
    $$('.blob:not(.accent)').forEach((b, i) => {
      const drift = () => {
        ambient[i] = gsap.to(b, {
          x: rand(-0.22, 0.22) * innerWidth,
          y: rand(-0.22, 0.22) * innerHeight,
          scale: rand(0.85, 1.25),
          duration: rand(9, 16),
          ease: 'sine.inOut',
          onComplete: drift,
        });
      };
      drift();
    });
    gsap.set(accentBlob, { x: innerWidth / 2 - accentBlob.offsetWidth / 2, y: innerHeight * 0.55 - accentBlob.offsetHeight / 2 });
  }

  function accentTo(x, y, color, opacity) {
    gsap.to(accentBlob, {
      x: x - accentBlob.offsetWidth / 2,
      y: y - accentBlob.offsetHeight / 2,
      backgroundColor: color,
      opacity,
      duration: 1.1,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }
  function accentHome() { accentTo(L.cx, L.cy, '#E3D473', 0.18); }

  /* Vidéos de fond : une par section, chargées à la demande, fondu enchaîné.
     « home » peut être une liste : les vidéos défilent toutes les ~9 s sur l'accueil.
     Une section sans vidéo (null) reprend celle de l'accueil. */
  const vids = {};                                          // indexé par chemin de fichier
  const homeList = [].concat((D.videos && D.videos.home) || []).filter(Boolean);
  let homeIdx = 0, activeVid = null, bgKey = 'home';

  function srcFor(k) {
    if (k === 'home') return homeList.length ? homeList[homeIdx % homeList.length] : null;
    return (D.videos && D.videos[k]) || srcFor('home');
  }
  function loadVideo(src) {
    if (!src) return null;
    if (src in vids) return vids[src];
    const v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.className = 'bg-video';
    v.src = src;
    v.addEventListener('canplay', () => { v.dataset.ok = '1'; if (activeVid === v) playActive(); });
    v.addEventListener('error', () => {                     // fichier absent : on l'ignore, le fond coloré reste
      vids[src] = null; v.remove();
      const i = homeList.indexOf(src); if (i > -1) homeList.splice(i, 1);
      if (activeVid === v) { activeVid = null; showVideo(bgKey); }
    });
    $('#bg-videos').appendChild(v);
    vids[src] = v;
    return v;
  }
  function playActive() {
    if (!activeVid || paused) return;
    activeVid.classList.add('on');
    activeVid.play().catch(() => {});
  }
  function showVideo(k) {
    bgKey = k;
    const v = loadVideo(srcFor(k));
    if (v === activeVid) return;
    const old = activeVid;
    activeVid = v;
    if (old) {
      old.classList.remove('on');
      setTimeout(() => { if (old !== activeVid) old.pause(); }, 1200);
    }
    if (v && v.dataset.ok) playActive();
  }
  setInterval(() => {                                       // accueil : on passe à la vidéo suivante
    if (document.hidden || paused || current || bgKey !== 'home' || homeList.length < 2) return;
    homeIdx = (homeIdx + 1) % homeList.length;
    showVideo('home');
    loadVideo(homeList[(homeIdx + 1) % homeList.length]);   // précharge la suivante
  }, 9000);

  /* Bouton pause (accessibilité) */
  function setPaused(p) {
    paused = p;
    document.documentElement.classList.toggle('paused', p);
    const btn = $('#pause');
    btn.setAttribute('aria-pressed', String(p));
    btn.textContent = p ? 'Play animations' : 'Pause animations';
    p ? stopBoil() : startBoil();
    ambient.forEach((t) => t && t.paused(p));
    if (activeVid) { p ? activeVid.pause() : playActive(); }
  }

  /* ═════════ 3. PORTRAIT « MOI » : ton illustration + « 3D » et « ARTIST » en calques animés ═════════
     Positions des calques en % du portrait (calculées à partir de tes PNG, qui partagent le même canevas). */
  const PORTRAIT = {
    '3d':     { left: 19.109, top: 6.021,  width: 16.53 },
    'artist': { left: 59.027, top: 42.265, width: 42.438 },
    'me':     { left: 23, top: 61, width: 56 },          // « ME? », visible quand on survole le portrait
  };
  function portraitHTML() {
    const layer = (k, cls) => `<span class="tl ${cls}" style="left:${PORTRAIT[k].left}%;top:${PORTRAIT[k].top}%;width:${PORTRAIT[k].width}%"><span class="tl-in"><img src="images/title-${k}.webp" alt="${k === '3d' ? '3D' : k === 'me' ? 'Me?' : 'Artist'}" draggable="false"></span></span>`;
    return `<div class="portrait">
      <img class="pt-img" src="images/portrait.webp" alt="Portrait of ${esc(D.name)}" draggable="false">
      ${layer('3d', 'tl-3d')}${layer('artist', 'tl-artist')}${layer('me', 'tl-me')}
    </div>`;
  }

  /* ═════════ 5. LAYOUT + ORBITE ═════════ */
  const L = { cx: 0, cy: 0, rx: 0, ry: 0, meH: 0, meDY: 0 };
  const orbs = $$('.orb').map((el, i, arr) => ({
    el,
    key: el.dataset.key,
    base: (i / arr.length) * Math.PI * 2 + 0.7,
    tilt: parseFloat(el.dataset.tilt) || 0,
    appear: { r: 2.5, s: 0, o: 0 },
    hover: { s: 1, r: 0 },
    z: 0,
  }));
  let titleLetters = [];
  let angle = 0, speed = 0.16, speedTarget = 0.16;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const pointer = { x: -999, y: -999 };

  function layout() {
    const w = innerWidth, h = innerHeight, mobile = w < 720;
    L.cx = w / 2;
    L.cy = h * (mobile ? 0.6 : 0.56);
    L.meH = Math.min(h * (mobile ? 0.5 : 0.66), 780);
    L.meDY = h - L.meH / 2 - L.cy;                           // le portrait « sort » du bas de l'écran
    L.rx = Math.min(w * (mobile ? 0.36 : 0.32), 560);
    L.ry = Math.min(h * 0.2, 230);
    stage.style.setProperty('--meH', L.meH + 'px');
    stage.style.setProperty('--meDY', L.meDY + 'px');
    stage.style.setProperty('--orb', Math.max(98, Math.min(w * (mobile ? 0.27 : 0.125), 180)) + 'px');
    if (ready) { measureLetters(); placeStarOnI(); }
  }

  function measureLetters() {
    titleLetters.forEach((l) => {
      const r = l.el.getBoundingClientRect();
      l.cx = r.left + r.width / 2;
      l.cy = r.top + r.height / 2;
      l.r = Math.max(24, r.height * 0.36);
    });
  }

  /* Rebond des lettres quand le curseur passe dessus */
  function proximity() {
    if (!ready || current || coarse) return;
    titleLetters.forEach((l) => {
      if (l.busy || !l.cx) return;
      if (Math.hypot(pointer.x - l.cx, pointer.y - l.cy) < l.r) {
        l.busy = true;
        gsap.timeline({ onComplete: () => { l.busy = false; } })
          .to(l.el, { y: -l.r * 0.55, rotation: rand(-14, 14), duration: 0.18, ease: 'power2.out' })
          .to(l.el, { y: 0, rotation: 0, duration: 0.8, ease: 'elastic.out(1,.32)' });
      }
    });
  }

  function tick(time, dtms) {
    const dt = Math.min(dtms / 1000, 0.05);
    const k = Math.min(1, dt * 3);
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;

    speed += ((paused || reduce ? 0 : speedTarget) - speed) * k;
    angle += speed * dt;

    orbit.style.transform = `translate3d(${L.cx - mouse.x * 10}px, ${L.cy - mouse.y * 8}px, 0)`;
    meEl.style.setProperty('--mx', mouse.x.toFixed(3));      // le CSS déplace portrait et titres à des profondeurs différentes
    meEl.style.setProperty('--my', mouse.y.toFixed(3));

    const t = time;
    orbs.forEach((o, i) => {
      const a = angle + o.base;
      const depth = Math.sin(a);                         // -1 derrière · +1 devant
      const r = o.appear.r;
      const x = Math.cos(a) * L.rx * r - mouse.x * 18 * (depth + 1);
      const y = Math.sin(a) * L.ry * r + Math.sin(t * 0.9 + i * 1.7) * 6 - mouse.y * 10 * (depth + 1);
      const sc = (0.8 + 0.22 * (depth * 0.5 + 0.5)) * o.appear.s * o.hover.s;
      const rot = o.tilt + Math.sin(t * 0.7 + i) * 4 + o.hover.r;
      o.el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`;
      o.el.style.opacity = Math.min(1, o.appear.o) * (0.7 + 0.3 * (depth * 0.5 + 0.5));
      const z = depth > 0 ? 30 : 5;                      // devant / derrière le personnage
      if (o.z !== z) { o.el.style.zIndex = z; o.z = z; }
    });

    cursorTick(dt);
  }

  /* Survol : l'orbite ralentit, l'élément grossit, le fond prend sa couleur */
  function hoverKey(key, on, el) {
    if (!ready || current) return;
    const o = orbs.find((x) => x.key === key);
    if (o) {
      gsap.to(o.hover, {
        s: on ? 1.28 : 1,
        r: on ? (Math.random() < 0.5 ? -7 : 7) : 0,
        duration: on ? 0.7 : 0.5,
        ease: on ? 'elastic.out(1,.45)' : 'power3.out',
        overwrite: true,
      });
    } else if (key === 'me') {
      gsap.to($('.me-inner'), { scale: on ? 1.05 : 1, duration: 0.6, ease: 'elastic.out(1,.5)', overwrite: 'auto' });
    }
    speedTarget = on ? 0.025 : 0.16;
    stage.classList.toggle('is-hover', on);
    if (on) {
      const r = el.getBoundingClientRect();
      accentTo(r.left + r.width / 2, r.top + r.height / 2, ACCENT[key], 0.5);
      showVideo(key);
      hideHint();
    } else {
      accentHome();
      showVideo('home');
    }
  }

  let hintHidden = false;
  function hideHint() {
    if (hintHidden) return;
    hintHidden = true;
    gsap.to('.hint', { opacity: 0, duration: 0.5 });
  }

  /* ═════════ 4. INTRO : étoile → titre → MOI → orbiteurs ═════════ */
  const APOS = 5;                                           // index de l'apostrophe dans « NAVAI'S »
  let starTarget = { x: 0, y: 0, scale: 0.5 };
  function computeStarTarget() {
    const aEl = titleLetters[APOS] && titleLetters[APOS].el;   // l'apostrophe de NAVAI'S (c'est une étoile dans Fidalga)
    if (!aEl) return;
    const r = aEl.getBoundingClientRect();
    const S = star.offsetWidth;
    starTarget = { x: r.left + r.width / 2, y: r.top + r.height * 0.3, scale: (r.height * 0.62) / S };
  }
  function placeStarOnI() {
    computeStarTarget();
    gsap.set(star, { x: starTarget.x, y: starTarget.y });
    if (ready) gsap.set(star, { scale: starTarget.scale });
  }

  /* Image de l'étoile : lueur pendant la charge, qui disparaît une fois posée */
  const GLOW = {
    base:   'drop-shadow(0px 0px 18px rgba(227,212,115,0.45))',
    charge: 'drop-shadow(0px 0px 90px rgba(227,212,115,1))',
    landed: 'drop-shadow(0px 0px 0px rgba(215,46,46,0))',   // l'ombre rouge est déjà dans star.png
  };
  const BURST_COLORS = ['#D72E2E', '#E3D473', '#2E9C87', '#8E63E0', '#F08A3C', '#F4EFDF'];
  let introSkipped = false;

  function clearBgMask() { bgEl.style.webkitMaskImage = 'none'; bgEl.style.maskImage = 'none'; }

  /* L'explosion : flash, anneaux de couleur et étincelles qui partent de l'étoile */
  function burst(x, y) {
    if (introSkipped) return;
    const mobile = innerWidth < 720;
    fx.style.setProperty('--ringD', Math.hypot(innerWidth, innerHeight) * 2 + 'px');

    const flash = document.createElement('i');
    flash.className = 'fx-flash';
    flash.style.cssText = `left:${x}px;top:${y}px`;
    fx.appendChild(flash);
    gsap.fromTo(flash, { scale: 0.1, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.8, ease: 'power2.out', onComplete: () => flash.remove() });

    ['#D72E2E', '#E3D473', '#2E9C87', '#8E63E0'].forEach((c, i) => {
      const r = document.createElement('i');
      r.className = 'fx-ring';
      r.style.cssText = `left:${x}px;top:${y}px;border-color:${c}`;
      fx.appendChild(r);
      gsap.fromTo(r, { scale: 0.04, opacity: 1 },
        { scale: 1, opacity: 0, duration: 1.6 + i * 0.12, delay: i * 0.09, ease: 'power3.out', onComplete: () => r.remove() });
    });

    const shapes = ['spark', 'dot', 'diamond'];
    for (let i = 0; i < (mobile ? 26 : 40); i++) {
      const p = document.createElement('i');
      const size = rand(8, 26) * (mobile ? 0.8 : 1);
      p.className = 'fx-p ' + shapes[i % 3];
      p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${BURST_COLORS[i % BURST_COLORS.length]}`;
      fx.appendChild(p);
      const a = rand(0, Math.PI * 2), d = rand(160, 720) * (mobile ? 0.55 : 1);
      gsap.fromTo(p,
        { x: 0, y: 0, xPercent: -50, yPercent: -50, scale: 0.2, rotation: 0, opacity: 1 },
        { x: Math.cos(a) * d, y: Math.sin(a) * d + rand(30, 150), scale: 1, rotation: rand(-420, 420), duration: rand(1.1, 1.9), ease: 'power3.out' });
      gsap.to(p, { opacity: 0, duration: 0.5, delay: rand(0.9, 1.5), ease: 'power1.in', onComplete: () => p.remove() });
    }
  }

  function buildIntro() {
    const words = $$('.word', title);
    const w1 = splitLetters(words[0]);
    const w2 = splitLetters(words[1]);
    titleLetters = [...w1, ...w2].map((el) => ({ el, cx: 0, cy: 0, r: 30, busy: false }));
    document.body.classList.add('is-split');

    const S = star.offsetWidth;
    const img = $('img', star);
    const groundY = innerHeight * 0.5;                       // sol invisible du rebond
    const cx = innerWidth / 2;
    const restY = groundY - S / 2;                           // centre de l'étoile au contact du sol
    const FLOOD = Math.hypot(innerWidth, innerHeight) * 1.1;

    gsap.set(star, { x: cx, y: -S, xPercent: -50, yPercent: -50, opacity: 1, scale: 1, rotation: 0 });
    gsap.set(img, { transformOrigin: '50% 100%', filter: GLOW.base });
    gsap.set(bgEl, { '--bx': cx + 'px', '--by': restY + 'px', '--r': '0px' });   // tout est noir : le fond est masqué
    gsap.set('.me-inner', { scale: 0, transformOrigin: '50% 100%' });
    gsap.set('.me .tl:not(.tl-me) .tl-in', { opacity: 0 });
    gsap.set('.dock', { y: 30 });

    const tl = gsap.timeline({ paused: true, onComplete: onReady });

    // 1 · Écran noir : l'étoile tombe et rebondit
    tl.to(star, { y: restY, duration: 0.7, ease: 'power2.in' })
      .to(img, { scaleX: 0.82, scaleY: 1.25, duration: 0.7, ease: 'power2.in' }, '<');
    [[0.28, 0.42], [0.14, 0.31], [0.06, 0.22]].forEach(([h, d], i) => {
      tl.to(img, { scaleX: 1.4 - i * 0.08, scaleY: 0.62 + i * 0.1, duration: 0.07, ease: 'power1.out' })
        .to(star, { y: restY - innerHeight * h, rotation: '+=140', duration: d, ease: 'power2.out' })
        .to(img, { scaleX: 0.84, scaleY: 1.22, duration: d, ease: 'power2.out' }, '<')
        .to(star, { y: restY, duration: d * 0.95, ease: 'power2.in' })
        .to(img, { scaleX: 0.9, scaleY: 1.14, duration: d * 0.95, ease: 'power2.in' }, '<');
    });
    tl.to(img, { scaleX: 1.35, scaleY: 0.68, duration: 0.08, ease: 'power1.out' })
      .to(img, { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'elastic.out(1,.4)' });

    // 2 · Charge : l'étoile gonfle, brille et vibre
    tl.addLabel('charge', '-=0.1');
    tl.to(star, { scale: 2.1, duration: 0.8, ease: 'power3.in' }, 'charge')
      .to(img, { filter: GLOW.charge, duration: 0.8, ease: 'power2.in' }, 'charge')
      .to(img, { rotation: 7, duration: 0.045, repeat: 17, yoyo: true, ease: 'none' }, 'charge');

    // 3 · EXPLOSION : toutes les couleurs partent de l'étoile
    tl.addLabel('boom', 'charge+=0.8');
    tl.call(() => burst(cx, restY), null, 'boom');
    tl.fromTo(bgEl, { '--r': '0px' }, { '--r': FLOOD + 'px', duration: 1.9, ease: 'power2.out' }, 'boom');
    tl.to(star, { scale: 2.9, duration: 0.07, ease: 'power4.out' }, 'boom')
      .to(star, { scale: 1, duration: 0.7, ease: 'elastic.out(1,.45)' }, '>')
      .to(img, { filter: GLOW.base, duration: 0.5 }, 'boom+=0.07');
    tl.call(clearBgMask, null, 'boom+=1.95');

    // 4 · Le titre apparaît lettre par lettre ; l'étoile va se poser dans l'apostrophe de « NAVAI'S »
    tl.addLabel('title', 'boom+=0.45');
    gsap.set(w1[APOS], { opacity: 0 });
    tl.fromTo(w1.filter((_, i) => i !== APOS),
      { y: '1.1em', rotation: () => rand(-28, 28), scale: 0.5, opacity: 0 },
      { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.1 }, 'title');
    tl.fromTo(w2,
      { y: '1.1em', rotation: () => rand(-28, 28), scale: 0.5, opacity: 0 },
      { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(2.4)', stagger: 0.075 }, 'title+=0.55');

    tl.call(computeStarTarget, null, 'title');
    tl.to(star, { x: () => starTarget.x, duration: 1.0, ease: 'power1.inOut' }, 'title+=0.05')
      .to(star, {
        keyframes: [
          { y: () => Math.min(starTarget.y, restY) - innerHeight * 0.12, duration: 0.45, ease: 'power2.out' },
          { y: () => starTarget.y, duration: 0.55, ease: 'power2.in' },
        ],
      }, 'title+=0.05')
      .to(star, { scale: () => starTarget.scale, rotation: '+=360', duration: 1.0, ease: 'power2.inOut' }, 'title+=0.05');
    tl.fromTo(img, { scaleX: 1.3, scaleY: 0.75 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1,.35)' }, 'title+=1.05')
      .to(img, { filter: GLOW.landed, duration: 0.5 }, 'title+=1.05');

    // 5 · Ton portrait sort du bas, puis « 3D » et « ARTIST » s'écrasent dessus
    tl.to('.me-inner', { scale: 1, rotation: 0, duration: 1.2, ease: 'elastic.out(1,.6)' }, 'title+=1.2');
    tl.fromTo('.me .tl:not(.tl-me) .tl-in',
      { scale: 1.8, opacity: 0, rotation: () => rand(-14, 14) },
      { scale: 1, opacity: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.2)', stagger: 0.2 }, 'title+=1.85');

    // 6 · Les orbiteurs arrivent de l'extérieur
    orbs.forEach((o, i) => {
      tl.to(o.appear, { r: 1, duration: 1.3, ease: 'back.out(1.5)' }, `title+=${1.5 + i * 0.15}`);
      tl.to(o.appear, { s: 1, o: 1, duration: 0.9, ease: 'elastic.out(1,.55)' }, `title+=${1.5 + i * 0.15}`);
    });

    // 7 · Barre du bas + indice
    tl.to('.dock', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 'title+=1.9');
    tl.to('.hint', { opacity: 0.9, duration: 0.8 }, 'title+=2.6');

    return tl;
  }

  function onReady() {
    if (ready) return;
    ready = true;
    clearBgMask();
    document.body.classList.add('ready');
    layout();                                    // mesure les lettres à leur position finale
    placeStarOnI();
    gsap.set($('img', star), { filter: GLOW.landed, scaleX: 1, scaleY: 1 });
    // L'étoile scintille doucement dans l'apostrophe
    gsap.to(star, { scale: starTarget.scale * 1.18, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to(star, { rotation: '+=360', duration: 14, repeat: -1, ease: 'none' });
    accentHome();
  }

  /* ═════════ 6. SECTIONS (panneaux plein écran) ═════════ */
  let lastFocus = null;
  let lbOn = false;

  function mediaHTML(it) {
    if (it.model) {
      return `<model-viewer src="${esc(it.model)}" alt="${esc(it.title)}" camera-controls auto-rotate shadow-intensity="1" exposure="1.05" environment-image="neutral" interaction-prompt="none"${it.poster ? ` poster="${esc(it.poster)}"` : ''}></model-viewer>`;
    }
    if (it.video) {
      return `<video src="${esc(it.video)}" muted loop playsinline preload="metadata"${coarse ? ' autoplay' : ''}></video>`;
    }
    if (it.image) {
      return `<img src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy" data-lightbox data-cursor="View">`;
    }
    return `<div class="ph"><span>Your work goes here<br><small>edit js/data.js</small></span></div>`;
  }

  function head(key, titleText, intro) {
    return `<header class="p-head">
      <p class="kicker reveal-item">${NUM[key]} / ${key === 'me' ? 'About' : 'Work'}</p>
      <h2 class="p-title">${esc(titleText)}</h2>
      ${intro ? `<p class="p-intro reveal-item">${esc(intro)}</p>` : ''}
    </header>`;
  }

  function nextLink(key) {
    const nk = ORDER[(ORDER.indexOf(key) + 1) % ORDER.length];
    return `<a class="next reveal-item" href="#${nk}" data-next="${nk}" data-cursor="Next"><small>Next</small>${esc(LABEL[nk])} →</a>`;
  }

  function tagBlock(label, list) {
    if (!list || !list.length) return '';
    return `<h3 class="reveal-item">${label}</h3><ul class="tags reveal-item">${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  }

  function renderMe() {
    const a = D.about || {};
    const links = [];
    if (D.email) links.push({ label: D.email, url: 'mailto:' + D.email });
    (D.socials || []).forEach((s) => links.push(s));
    return `<div class="p-wrap">
      ${head('me', 'Me')}
      <div class="me-grid">
        <div class="me-visual reveal-item">${a.photo ? `<img src="${esc(a.photo)}" alt="${esc(D.name)}">` : portraitHTML()}</div>
        <div class="me-copy">
          <p class="me-name reveal-item">${esc(D.name)} — ${esc(D.role)}</p>
          ${(a.bio || []).map((p) => `<p class="reveal-item">${esc(p)}</p>`).join('')}
          ${tagBlock('Skills', a.skills)}
          ${tagBlock('Software', a.software)}
          <div class="links reveal-item">
            ${links.map((l) => `<a href="${esc(l.url)}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''} data-cursor="Go">${esc(l.label)}${/^https?:/.test(l.url) ? ' ↗' : ''}</a>`).join('')}
            ${a.cv ? `<a class="btn" href="${esc(a.cv)}" download data-cursor="Get">Download CV</a>` : ''}
          </div>
        </div>
      </div>
      ${nextLink('me')}
    </div>`;
  }

  function renderGallery(key) {
    const s = (D.sections && D.sections[key]) || {};
    const items = s.items || [];
    return `<div class="p-wrap">
      ${head(key, s.title || LABEL[key], s.intro)}
      <div class="cards">
        ${items.map((it) => `<article class="card reveal-item${it.tall ? ' tall' : ''}">
          <div class="card-media">${mediaHTML(it)}</div>
          <div class="card-info"><h3>${esc(it.title)}</h3><p>${esc(it.meta || '')}</p></div>
        </article>`).join('')}
      </div>
      ${nextLink(key)}
    </div>`;
  }

  function renderJam() {
    const s = (D.sections && D.sections.jam) || {};
    const items = s.items || [];
    return `<div class="p-wrap">
      ${head('jam', s.title || 'Jam', s.intro)}
      <div class="jam-list">
        ${items.map((it, i) => {
          const tag = it.link ? 'a' : 'div';
          const attrs = it.link ? ` href="${esc(it.link)}" target="_blank" rel="noopener" data-cursor="Visit"` : '';
          return `<${tag} class="jam-row reveal-item"${attrs}${it.image ? ` data-img="${esc(it.image)}"` : ''}>
            <span class="n">${String(i + 1).padStart(2, '0')}</span>
            <span class="t">${esc(it.title)}</span>
            <span class="m">${esc(it.meta || '')}${it.year ? ' · ' + esc(it.year) : ''}</span>
            <span class="a" aria-hidden="true">↗</span>
          </${tag}>`;
        }).join('')}
      </div>
      ${nextLink('jam')}
    </div>`;
  }

  function renderSection(key) {
    if (key === 'me') return renderMe();
    if (key === 'jam') return renderJam();
    return renderGallery(key);
  }

  /* Remplit le panneau + anime son contenu */
  function fillPanel(key) {
    panel.style.setProperty('--accent', ACCENT[key]);
    panelBody.innerHTML = renderSection(key);
    panel.scrollTop = 0;
    panel.setAttribute('aria-label', LABEL[key]);

    const letters = splitLetters($('.p-title', panel));
    gsap.fromTo(letters,
      { y: '1.15em', rotation: () => rand(-20, 20), opacity: 0 },
      { y: 0, rotation: 0, opacity: 1, duration: 0.85, ease: 'back.out(2)', stagger: 0.05, delay: reduce ? 0 : 0.5 });
    gsap.fromTo($$('.reveal-item', panel),
      { y: 56, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: { each: 0.07, amount: 0.9 }, delay: reduce ? 0 : 0.6 });

    // Vidéos des cartes : lecture au survol
    $$('.card video', panel).forEach((v) => {
      const c = v.closest('.card');
      c.addEventListener('pointerenter', () => v.play().catch(() => {}));
      c.addEventListener('pointerleave', () => v.pause());
    });
    // Image cassée → case « à remplir »
    $$('.card img', panel).forEach((img) => {
      img.addEventListener('error', () => {
        img.outerHTML = `<div class="ph"><span>Image not found<br><small>${esc(img.getAttribute('src'))}</small></span></div>`;
      });
    });
  }

  function originFor(key) {
    const el = $(`.stage [data-key="${key}"]`) || $(`.dock [data-key="${key}"]`);
    if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function openSection(key, origin, push = true) {
    if (!ORDER.includes(key) || !ready) return;

    // Déjà ouvert : on change simplement de contenu (bouton « Next », URL…)
    if (current) {
      if (current === key) return;
      current = key;
      gsap.to(panelBody, {
        opacity: 0, duration: 0.2,
        onComplete: () => { fillPanel(key); gsap.to(panelBody, { opacity: 1, duration: 0.3 }); },
      });
      history.replaceState(history.state, '', '#' + key);
      showVideo(key);
      accentTo(innerWidth / 2, innerHeight / 2, ACCENT[key], 0.45);
      return;
    }

    current = key;
    lastFocus = document.activeElement;
    fillPanel(key);
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    stage.inert = true;
    $('.dock').inert = true;

    const { x, y } = origin || originFor(key);
    const R = Math.hypot(innerWidth, innerHeight) + 40;
    gsap.killTweensOf(panel);
    gsap.fromTo(panel,
      { clipPath: `circle(0px at ${x}px ${y}px)` },
      {
        clipPath: `circle(${R}px at ${x}px ${y}px)`,
        duration: reduce ? 0.01 : 1,
        ease: 'power3.inOut',
        onComplete: () => { panel.style.clipPath = 'none'; },
      });

    showVideo(key);
    accentTo(x, y, ACCENT[key], 0.45);
    $('.back', panel).focus({ preventScroll: true });
    if (push) history.pushState({ panel: key }, '', '#' + key);
  }

  function closeSection() {
    if (!current) return;
    const key = current;
    current = null;
    const { x, y } = originFor(key);
    const R = Math.hypot(innerWidth, innerHeight) + 40;
    gsap.killTweensOf(panel);
    gsap.fromTo(panel,
      { clipPath: `circle(${R}px at ${x}px ${y}px)` },
      {
        clipPath: `circle(0px at ${x}px ${y}px)`,
        duration: reduce ? 0.01 : 0.85,
        ease: 'power3.inOut',
        onComplete: () => {
          panel.classList.remove('open');
          panel.setAttribute('aria-hidden', 'true');
          panelBody.innerHTML = '';
        },
      });
    stage.inert = false;
    $('.dock').inert = false;
    showVideo('home');
    accentHome();
    stage.classList.remove('is-hover');
    speedTarget = 0.16;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* Fermer = revenir en arrière dans l'historique si on a ouvert depuis l'accueil */
  function requestClose() {
    if (!current) return;
    if (history.state && history.state.panel) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); closeSection(); }
  }

  function syncFromHash() {
    const k = location.hash.slice(1);
    if (ORDER.includes(k)) { if (current !== k) openSection(k, null, false); }
    else if (current) closeSection();
  }

  /* Lightbox */
  const lb = $('#lightbox');
  function openLightbox(src, alt) {
    $('img', lb).src = src; $('img', lb).alt = alt || '';
    lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); lbOn = true;
  }
  function closeLightbox() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); lbOn = false; }

  /* Aperçu image qui suit la souris sur les lignes « Jam » */
  const jamPrev = $('#jam-preview');
  const jamImg = $('img', jamPrev);

  /* ═════════ 7. CURSEUR PERSONNALISÉ ═════════ */
  const cursor = $('#cursor');
  const cursorLabel = $('span', cursor);
  let cx = -100, cy = -100, ctx = -100, cty = -100;
  function cursorTick(dt) {
    if (coarse) return;
    const k = Math.min(1, dt * 16);
    cx += (ctx - cx) * k; cy += (cty - cy) * k;
    cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`;
  }

  /* ═════════ 8. ÉVÉNEMENTS + DÉMARRAGE ═════════ */
  function bindEvents() {
    addEventListener('resize', layout);

    addEventListener('pointermove', (e) => {
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / innerHeight) * 2 - 1;
      pointer.x = e.clientX; pointer.y = e.clientY;
      ctx = e.clientX; cty = e.clientY;
      if (!cursor.classList.contains('show') && !coarse && e.pointerType === 'mouse') {
        cx = ctx; cy = cty;
        cursor.classList.add('show');
        document.documentElement.classList.add('has-cursor');
      }
      proximity();
      // aperçu Jam
      if (current === 'jam') {
        const row = e.target.closest && e.target.closest('.jam-row');
        if (row && row.dataset.img) {
          if (jamImg.getAttribute('src') !== row.dataset.img) jamImg.src = row.dataset.img;
          jamPrev.style.transform = `translate3d(${e.clientX + 30}px,${e.clientY - 100}px,0) rotate(${(e.clientX / innerWidth - 0.5) * 10}deg)`;
          jamPrev.classList.add('on');
        } else jamPrev.classList.remove('on');
      }
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('[data-cursor]');
      if (t) { cursorLabel.textContent = t.dataset.cursor; cursor.classList.add('active'); }
      else cursor.classList.remove('active');
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('show'));

    // Orbiteurs + MOI : survol / focus clavier
    $$('.orb, .me').forEach((el) => {
      const key = el.dataset.key;
      el.addEventListener('pointerenter', () => hoverKey(key, true, el));
      el.addEventListener('pointerleave', () => hoverKey(key, false, el));
      el.addEventListener('focus', () => hoverKey(key, true, el));
      el.addEventListener('blur', () => hoverKey(key, false, el));
    });

    // Clics : orbiteurs, MOI, liens de la barre du bas
    $$('[data-key]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const r = a.getBoundingClientRect();
        hideHint();
        openSection(a.dataset.key, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      });
    });

    // Dans le panneau : retour, section suivante, lightbox
    $('.back', panel).addEventListener('click', requestClose);
    panel.addEventListener('click', (e) => {
      const nx = e.target.closest('[data-next]');
      if (nx) { e.preventDefault(); openSection(nx.dataset.next); return; }
      const lbx = e.target.closest('[data-lightbox]');
      if (lbx) openLightbox(lbx.currentSrc || lbx.src, lbx.alt);
    });
    lb.addEventListener('click', closeLightbox);

    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (lbOn) closeLightbox(); else requestClose(); }
    });
    addEventListener('popstate', syncFromHash);

    $('#pause').addEventListener('click', () => setPaused(!paused));
  }

  function start() {
    // Pastille « Open to work »
    const avail = $('#avail');
    if (D.available === false) avail.style.display = 'none';
    else $('#avail-text').textContent = D.availableText || 'Open to work';

    initBackground();
    startBoil();
    $('.me-inner').innerHTML = portraitHTML();
    gsap.set('.hint', { opacity: 0 });

    layout();
    bindEvents();
    gsap.ticker.add(tick);
    showVideo('home');
    if (homeList.length > 1) loadVideo(homeList[1]);          // précharge la 2e vidéo d'accueil

    const hashKey = location.hash.slice(1);
    const deepLink = ORDER.includes(hashKey);
    const tl = buildIntro();

    if (reduce || deepLink) {
      introSkipped = true;
      tl.progress(1);                                      // pas d'intro : état final directement
      onReady();
      if (deepLink) openSection(hashKey, null, false);
    } else {
      tl.play();
      // Un clic pendant l'intro l'accélère
      addEventListener('pointerdown', () => { if (!ready) tl.timeScale(3); }, { once: true });
    }
  }

  /* Attend la police Fidalga (sinon les mesures du titre seraient fausses) */
  function boot() {
    const wait = Promise.race([
      document.fonts.load("100px Fidalga", "NAVAI'S PORTFOLIO"),
      new Promise((r) => setTimeout(r, 1800)),
    ]);
    wait.catch(() => {}).then(start);
  }

  if (window.gsap) boot();
  else addEventListener('load', () => { if (window.gsap) boot(); else document.body.classList.add('is-split'); });
})();
