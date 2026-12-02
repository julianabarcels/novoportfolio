(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* ---------- Entrada em wireframe ---------- */
  const wireColors = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
  const wires = [...document.querySelectorAll('.wire')];
  wires.forEach((el, i) => el.style.setProperty('--wc', wireColors[i % wireColors.length]));

  const show = (el, delay = 0) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    if (reduce) { el.classList.add('is-shown'); return; }
    setTimeout(() => {
      el.classList.add('is-drawing');
      setTimeout(() => el.classList.add('is-shown'), 180);
    }, delay);
  };

  if ('IntersectionObserver' in window) {
    let batch = 0;
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting);
      visible.forEach((e, i) => { show(e.target, (batch ? 0 : 0) + i * 70); io.unobserve(e.target); });
      batch++;
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    wires.forEach(el => io.observe(el));
  } else {
    wires.forEach(el => show(el));
  }

  /* ---------- Frase que muda sozinha ---------- */
  const word = document.querySelector('[data-rotator]');
  const phrases = (root.lang.startsWith('en'))
    ? ['make complex things simple', 'hold up under real-world pressure', 'scale without turning into a mess', 'work for everyone', 'turn data into decisions', 'give a brand its best first impression', 'people actually enjoy using']
    : ['simplificam o complexo', 'aguentam a correria do dia a dia', 'crescem sem virar bagunça', 'funcionam para todo mundo', 'transformam dados em decisões', 'apresentam bem uma marca', 'dão gosto de usar'];
  const colors = ['var(--c2)', 'var(--c1)', 'var(--c3)', 'var(--c4)', 'var(--c2)', 'var(--c5)', 'var(--c1)'];
  // dica: a cor fica no sublinhado; o texto usa a tinta principal para manter contraste
  let idx = 0, timer = null, locked = false;

  const setPhrase = (text, color) => {
    if (!word || word.firstElementChild.textContent === text) return;
    if (reduce) { word.firstElementChild.textContent = text; word.style.setProperty('--rot-c', color); return; }
    word.classList.remove('is-in');
    word.classList.add('is-out');
    setTimeout(() => {
      word.firstElementChild.textContent = text;
      word.style.setProperty('--rot-c', color);
      word.classList.remove('is-out');
      void word.offsetWidth;
      word.classList.add('is-in');
    }, 320);
  };
  let paused = false;
  const tick = () => { if (locked || paused) return; idx = (idx + 1) % phrases.length; setPhrase(phrases[idx], colors[idx]); };
  if (word) {
    if (reduce) { setPhrase(phrases[phrases.length - 1], colors[colors.length - 1]); }
    else { word.style.setProperty('--rot-c', colors[0]); timer = setInterval(tick, 3800); }
  }

  // Ao passar o mouse num case, a frase mostra a promessa que aquele case prova
  document.querySelectorAll('.case[data-phrase]').forEach(card => {
    const enter = () => {
      locked = true;
      setPhrase(card.dataset.phrase, getComputedStyle(card).getPropertyValue('--accent').trim() || 'var(--c2)');
    };
    const leave = () => { locked = false; };
    card.addEventListener('mouseenter', enter);
    card.addEventListener('focus', enter);
    card.addEventListener('mouseleave', leave);
    card.addEventListener('blur', leave);
  });

  /* ---------- Menu fixo ---------- */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 10);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Réguas ---------- */
  const rx = document.querySelector('.ruler--x');
  const ry = document.querySelector('.ruler--y');
  const label = document.querySelector('.ruler__label');
  if (rx && ry && matchMedia('(hover: hover)').matches) {
    let raf = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = parseFloat(getComputedStyle(root).getPropertyValue('--ruler')) || 20;
        rx.style.setProperty('--mx', (mx - r) + 'px');
        ry.style.setProperty('--my', (my - r) + 'px');
        if (label) label.textContent = Math.round(mx) + ' × ' + Math.round(my + scrollY);
      });
    }, { passive: true });
  }

  /* ---------- Gatinha do topo ---------- */
  // Começa dormindo no canto. Acorda quando o mouse passa por ela, segue o mouse devagar
  // e, depois de um tempo parada, volta a dormir onde estiver.
  const cat = document.querySelector('.cat');
  const hero = document.querySelector('.hero');
  if (cat && hero) {
    const W = 96, H = 74;
    let x = 0, y = 0, tx = 0, ty = 0, face = 1, raf2 = 0, idle = 0, awake = false, audio = null;
    const place = () => { cat.style.transform = `translate(${x}px, ${y}px)`; cat.classList.toggle('flip', face < 0); };
    const corner = () => { const r = hero.getBoundingClientRect(); return { x: r.width - W - 48, y: r.height - H - 36 }; };
    ({ x, y } = corner()); tx = x; ty = y; place();
    addEventListener('resize', () => { if (!awake) { ({ x, y } = corner()); tx = x; ty = y; place(); } });

    const sleep = () => { awake = false; cat.classList.remove('is-running'); cat.classList.add('is-sleeping'); };
    const sleepSoon = () => { clearTimeout(idle); idle = setTimeout(sleep, 5000); };
    const wake = () => { if (awake) return; awake = true; cat.classList.remove('is-sleeping'); sleepSoon(); };

    const step = () => {
      const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy);
      if (d > 4) {
        const sp = Math.min(2.6, 0.5 + d * 0.02);
        x += dx / d * sp; y += dy / d * sp;
        if (Math.abs(dx) > 6) face = dx > 0 ? 1 : -1;
        cat.classList.add('is-running');
        raf2 = requestAnimationFrame(step);
      } else { cat.classList.remove('is-running'); raf2 = 0; sleepSoon(); }
      place();
    };
    const go = (cx, cy) => {
      if (!awake) return;
      const r = hero.getBoundingClientRect();
      // fica ao lado do cursor, sem cobrir o ponteiro
      tx = Math.max(0, Math.min(r.width - W, cx - r.left - (face > 0 ? W + 10 : -10)));
      ty = Math.max(0, Math.min(r.height - H, cy - r.top - H * 0.5));
      clearTimeout(idle);
      if (reduce) { x = tx; y = ty; place(); sleepSoon(); return; }
      if (!raf2) raf2 = requestAnimationFrame(step);
    };
    cat.addEventListener('pointerenter', wake);
    if (matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', (e) => go(e.clientX, e.clientY));
    hero.addEventListener('click', (e) => { if (!cat.contains(e.target) && !e.target.closest('a,button')) go(e.clientX, e.clientY); });

    // Miado sintetizado (sem arquivo de áudio)
    const meowSound = () => {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter();
        o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3;
        o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(880, t + .18); o.frequency.exponentialRampToValueAtTime(430, t + .65);
        f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + .2); f.frequency.linearRampToValueAtTime(1000, t + .65);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + .06); g.gain.exponentialRampToValueAtTime(0.0001, t + .7);
        o.connect(f).connect(g).connect(audio.destination); o.start(t); o.stop(t + .72);
      } catch (_) {}
    };
    const meow = (e) => {
      if (e) e.stopPropagation();
      wake(); meowSound();
      cat.classList.add('is-meowing');
      setTimeout(() => cat.classList.remove('is-meowing'), 1200);
      sleepSoon();
    };
    cat.addEventListener('click', meow);
    cat.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); meow(); } });
  }

  /* ---------- Antes e depois ---------- */
  document.querySelectorAll('.ba').forEach(ba => {
    const r = ba.querySelector('.ba__range');
    if (r) r.addEventListener('input', () => ba.style.setProperty('--pos', r.value + '%'));
  });

  /* ---------- Jogo escondido ---------- */
  const corner = document.querySelector('.ruler__corner');
  const dlg = document.querySelector('.game');
  if (corner && dlg && dlg.showModal) {
    const board = dlg.querySelector('.game__board');
    const target = dlg.querySelector('.game__target');
    const piece = dlg.querySelector('.game__piece');
    const score = dlg.querySelector('.game__score');
    const G = 8;
    let tx = 0, ty = 0, px = 0, py = 0, drag = null;

    const place = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
    const rnd = (max) => Math.round(Math.random() * max / G) * G;

    const reset = () => {
      const w = board.clientWidth - 64, h = board.clientHeight - 64;
      tx = rnd(w); ty = rnd(h);
      do { px = Math.round(Math.random() * w); py = Math.round(Math.random() * h); }
      while (Math.hypot(px - tx, py - ty) < 90);
      place(target, tx, ty); place(piece, px, py);
      score.textContent = '';
    };
    const judge = () => {
      const d = Math.hypot(px - tx, py - ty);
      const pct = Math.max(0, Math.round(100 - d * 4));
      const en = root.lang.startsWith('en');
      score.textContent = d === 0 ? (en ? 'Pixel perfect. Hire her. ✦' : 'Pixel perfect. Contrata ela. ✦')
        : d < 3 ? (en ? `Almost perfect: ${pct}% precision (${d.toFixed(1)}px off)` : `Quase perfeito: ${pct}% de precisão (${d.toFixed(1)}px fora)`)
        : (en ? `${pct}% precision. ${d.toFixed(1)}px off the grid.` : `${pct}% de precisão. ${d.toFixed(1)}px fora do grid.`);
    };

    piece.addEventListener('pointerdown', (e) => {
      drag = { sx: e.clientX, sy: e.clientY, ox: px, oy: py };
      piece.setPointerCapture(e.pointerId);
    });
    piece.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const w = board.clientWidth - 64, h = board.clientHeight - 64;
      px = Math.min(w, Math.max(0, drag.ox + e.clientX - drag.sx));
      py = Math.min(h, Math.max(0, drag.oy + e.clientY - drag.sy));
      place(piece, px, py);
    });
    piece.addEventListener('pointerup', () => { if (drag) { drag = null; judge(); } });
    piece.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? G : 1;
      const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (!map[e.key]) return;
      e.preventDefault();
      px += map[e.key][0]; py += map[e.key][1];
      place(piece, px, py); judge();
    });

    corner.addEventListener('click', () => { dlg.showModal(); reset(); piece.focus(); });
    dlg.querySelector('.game__close').addEventListener('click', () => dlg.close());
    dlg.querySelector('.game__again').addEventListener('click', reset);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- Copiar e-mail ---------- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); }
      catch (_) { const r = document.createRange(); r.selectNodeContents(btn.previousElementSibling); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); }
      btn.textContent = btn.dataset.done; btn.classList.add('is-done');
      setTimeout(() => { btn.textContent = label; btn.classList.remove('is-done'); }, 2000);
    });
  });
  /* ---------- Quadriculado do topo reage ao mouse ---------- */
  const heroGrid = document.querySelector('.hero');
  if (heroGrid && matchMedia('(hover: hover)').matches && !reduce) {
    heroGrid.addEventListener('pointermove', (e) => {
      const r = heroGrid.getBoundingClientRect();
      heroGrid.style.setProperty('--hx', (e.clientX - r.left) + 'px');
      heroGrid.style.setProperty('--hy', (e.clientY - r.top) + 'px');
      heroGrid.classList.add('is-hover');
    });
    heroGrid.addEventListener('pointerleave', () => heroGrid.classList.remove('is-hover'));
  }
  /* ---------- Galeria: imagens clicáveis nos cases ---------- */
  const zoomImgs = [...document.querySelectorAll('.cs .cs__cover img, .cs .cs__shots img, .cs .cs__states img, .cs .cs__flow img, .cs .cs__wide img, .cs .ba-notes img')];
  if (zoomImgs.length) {
    const en = root.lang.startsWith('en');
    const lb = document.createElement('dialog');
    lb.className = 'lightbox';
    lb.setAttribute('aria-label', en ? 'Image gallery' : 'Galeria de imagens');
    lb.innerHTML = `<div class="lightbox__stage"><img class="lightbox__img" alt=""></div>
      <button class="lightbox__btn lightbox__close" type="button" aria-label="${en ? 'Close' : 'Fechar'}">×</button>
      <button class="lightbox__btn lightbox__prev" type="button" aria-label="${en ? 'Previous image' : 'Imagem anterior'}">‹</button>
      <button class="lightbox__btn lightbox__next" type="button" aria-label="${en ? 'Next image' : 'Próxima imagem'}">›</button>
      <div class="lightbox__thumbs" role="tablist" aria-label="${en ? 'All images' : 'Todas as imagens'}"></div>`;
    document.body.appendChild(lb);
    const big = lb.querySelector('.lightbox__img'), thumbs = lb.querySelector('.lightbox__thumbs');
    zoomImgs.forEach((im, i) => {
      const t = document.createElement('button');
      t.type = 'button'; t.className = 'lightbox__thumb'; t.setAttribute('role', 'tab');
      t.setAttribute('aria-label', (en ? 'Image ' : 'Imagem ') + (i + 1) + (im.alt ? ': ' + im.alt : ''));
      t.innerHTML = `<img src="${im.currentSrc || im.src}" alt="" loading="lazy">`;
      t.addEventListener('click', () => showImg(i));
      thumbs.appendChild(t);
    });
    let cur = 0;
    const showImg = (i) => {
      cur = (i + zoomImgs.length) % zoomImgs.length;
      const im = zoomImgs[cur];
      big.src = im.currentSrc || im.src; big.alt = im.alt || '';
      big.classList.toggle('is-tall', (im.naturalHeight / im.naturalWidth) > 2);
      [...thumbs.children].forEach((t, k) => { t.classList.toggle('is-active', k === cur); t.setAttribute('aria-selected', k === cur); });
      thumbs.children[cur].scrollIntoView({ block: 'nearest', inline: 'center' });
      lb.querySelector('.lightbox__stage').scrollTop = 0;
    };
    const openAt = (i) => { if (!lb.open) lb.showModal(); showImg(i); };
    // Capa que alterna telas: abre na tela que está aparecendo agora
    const reel = document.querySelector('.cs .reel');
    const reelImgs = reel ? [...reel.querySelectorAll('img')] : [];
    const visibleReel = () => {
      let best = 0, bestOp = -1;
      reelImgs.forEach((im, k) => { const o = parseFloat(getComputedStyle(im).opacity); if (o > bestOp) { bestOp = o; best = k; } });
      return zoomImgs.indexOf(reelImgs[best]);
    };
    if (reel) {
      const fig = reel.closest('figure');
      fig.classList.add('zoomable'); fig.tabIndex = 0; fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', en ? 'Open the gallery' : 'Abrir a galeria');
      fig.addEventListener('click', () => openAt(visibleReel()));
      fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(visibleReel()); } });
    }
    zoomImgs.forEach((im, i) => {
      if (reelImgs.includes(im)) return;
      im.classList.add('zoomable'); im.tabIndex = 0; im.setAttribute('role', 'button');
      if (!im.getAttribute('aria-label')) im.setAttribute('aria-label', (en ? 'Enlarge image' : 'Ampliar imagem') + (im.alt ? ': ' + im.alt : ''));
      im.addEventListener('click', () => openAt(i));
      im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(i); } });
    });
    lb.querySelector('.lightbox__close').addEventListener('click', () => lb.close());
    lb.querySelector('.lightbox__prev').addEventListener('click', () => showImg(cur - 1));
    lb.querySelector('.lightbox__next').addEventListener('click', () => showImg(cur + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lightbox__stage')) lb.close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') showImg(cur - 1); if (e.key === 'ArrowRight') showImg(cur + 1); });
  }
  /* ---------- Pausar animações (WCAG 2.2.2) ---------- */
  const togglePause = (btn, onPause) => {
    btn.addEventListener('keydown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on);
      btn.querySelector('.anim-pause__txt').textContent = on ? btn.dataset.off : btn.dataset.on;
      btn.querySelector('[aria-hidden]').textContent = on ? '▶' : '❚❚';
      onPause(on);
    });
  };
  const rp = document.getElementById('rot-pause');
  if (rp) togglePause(rp, (on) => { paused = on; });
  const reelBtn = document.getElementById('reel-pause');
  if (reelBtn) togglePause(reelBtn, (on) => reelBtn.closest('figure').classList.toggle('is-paused', on));
})();
