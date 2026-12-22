(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader = $('#preloader');
  if (!reduceMotion) window.addEventListener('load', () => setTimeout(() => preloader?.classList.add('done'), 1350), { once:true });
  else preloader?.classList.add('done');

  const progress = $('#progress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
  };
  addEventListener('scroll', updateProgress, { passive:true }); updateProgress();

  const revealEls = [...document.querySelectorAll('.reveal-up')];
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold:.12 });
    revealEls.forEach(el => observer.observe(el));
  } else revealEls.forEach(el => el.classList.add('visible'));

  // Editorial image movement: images drift gently with the pointer, staying part of the page rather than card-like widgets.
  const motionImages = document.querySelectorAll('.portrait-wrap, .blend-art, .growth-art');
  motionImages.forEach((frame) => {
    const image = frame.querySelector('img');
    if (!image || reduceMotion) return;
    let frameId = 0;
    frame.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = frame.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        image.style.translate = `${x * -12}px ${y * -10}px`;
      });
    }, { passive:true });
    frame.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frameId); image.style.translate = '';
    });
  });

  // A small magnetic pull on the primary call-to-action.
  document.querySelectorAll('.pill-link, .contact-link').forEach((link) => {
    if (reduceMotion) return;
    link.addEventListener('pointermove', (event) => {
      const rect = link.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      link.style.translate = `${dx * .08}px ${dy * .12}px`;
    });
    link.addEventListener('pointerleave', () => { link.style.translate = ''; });
  });

  // Poster response: pointer position tilts the artwork; touch drag is supported by pointer events.
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const image = $('.poster-image', card);
    const stage = $('.poster-stage', card);
    if (!image || !stage || reduceMotion) return;
    let raf = 0, latest = null;
    const move = event => {
      const rect = stage.getBoundingClientRect();
      latest = { x:(event.clientX - rect.left) / rect.width, y:(event.clientY - rect.top) / rect.height };
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0; if (!latest) return;
        const rx = (latest.y - .5) * -9, ry = (latest.x - .5) * 11;
        image.style.transform = `translate3d(${(latest.x-.5)*-18}px, ${(latest.y-.5)*-16}px, 35px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.025)`;
      });
    };
    const reset = () => { latest = null; image.style.transform = ''; };
    stage.addEventListener('pointermove', move, { passive:true });
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('pointerup', reset);
  });

  // Kinetic type: individual glyphs lean toward the pointer and remix into a fresh arrangement.
  const heading = $('#kineticText');
  const original = 'KEEP BECOMING.';
  const remix = $('#remix');
  function buildType(text) {
    if (!heading) return;
    heading.replaceChildren();
    text.split('\n').forEach((line, lineIndex) => {
      if (lineIndex) heading.append(document.createElement('br'));
      [...line].forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00a0' : char;
        span.className = char === ' ' ? 'space-char' : 'glyph';
        span.style.display = 'inline-block';
        span.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1), color .25s';
        if (lineIndex === 1) span.style.fontFamily = 'var(--serif)';
        span.addEventListener('pointerenter', () => { if (!reduceMotion) { span.style.transform = `translateY(-${8 + Math.random()*16}px) rotate(${Math.random()*12-6}deg)`; span.style.color = '#ed694f'; } });
        span.addEventListener('pointerleave', () => { span.style.transform = ''; span.style.color = ''; });
        heading.append(span);
      });
    });
  }
  buildType('KEEP\nBECOMING.');
  remix?.addEventListener('click', () => {
    const variants = ['KEEP\nBECOMING.', 'MAKE\nIT MOVE.', 'STAY\nCURIOUS.', 'START\nAGAIN.'];
    const current = heading?.innerText.replace(/\n/g,' ').trim();
    const next = variants.find(value => value.replace(/\n/g,' ') !== current) || variants[0];
    heading?.animate([{ opacity:1, transform:'translateY(0) skewY(0)' },{ opacity:0, transform:'translateY(24px) skewY(5deg)' }], { duration:180, easing:'ease-in' }).finished.then(() => {
      buildType(next);
      heading.animate([{ opacity:0, transform:'translateY(-22px) skewY(-4deg)' },{ opacity:1, transform:'translateY(0) skewY(0)' }], { duration:520, easing:'cubic-bezier(.16,1,.3,1)' });
    });
  });
  // Small expressive emoji/symbol sparks on pointer movement, limited to the hero.
  const hero = $('.hero');
  const sparkGlyphs = ['✦', '✳', '⚡', '💡', '⚽', '🎮'];
  let lastSpark = 0;
  hero?.addEventListener('pointermove', (event) => {
    if (reduceMotion || event.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastSpark < 150) return;
    lastSpark = now;
    const spark = document.createElement('span');
    spark.className = 'pointer-spark';
    spark.textContent = sparkGlyphs[Math.floor(Math.random() * sparkGlyphs.length)];
    const bounds = hero.getBoundingClientRect();
    spark.style.left = `${event.clientX - bounds.left}px`;
    spark.style.top = `${event.clientY - bounds.top}px`;
    hero.append(spark);
    spark.addEventListener('animationend', () => spark.remove(), { once:true });
  }, { passive:true });

  $('#year').textContent = new Date().getFullYear();
})();
