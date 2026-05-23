/* ============================================
   WANJIRU'S BIRTHDAY — main.js
   ============================================ */

/* ══════════════════════════════════════════
   ELEGANT CONFETTI SYSTEM
   Opening burst + continuous gentle stream
   ══════════════════════════════════════════ */
(function initConfetti() {
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990;';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  /* Palette: gold, hazel, cream tones only — stays on-brand */
  const PALETTE = [
    '#c9a84c','#e8cc84','#b5895c','#d4aa80',
    '#f0e6d3','#8b6340','#e2c88a','#d4af78',
    '#c8a96e','#f5deb3','#deb887','#cdaa7d'
  ];
  const SHAPES = ['rect','circle','ribbon','star','diamond'];

  class Piece {
    constructor(burst) { this.reset(burst); }

    reset(burst) {
      this.x  = burst ? Math.random() * W : Math.random() * W;
      this.y  = burst ? -10 - Math.random() * 120 : -12;
      this.vy = burst ? Math.random() * 2.5 + 1.2  : Math.random() * 1.1 + 0.4;
      this.vx = (Math.random() - .5) * (burst ? 2.2 : 0.8);
      this.w  = Math.random() * 9 + 4;
      this.h  = Math.random() * 5 + 2;
      this.r  = Math.random() * Math.PI * 2;
      this.vr = (Math.random() - .5) * 0.07;
      this.color  = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      this.shape  = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      this.alpha  = 0;
      this.fadeIn = Math.random() * 0.04 + 0.015;
      this.life   = 1;
      this.decay  = Math.random() * 0.0025 + 0.001;
      this.swing  = Math.random() * 0.018 + 0.006;
      this.swingT = Math.random() * Math.PI * 2;
      this.wobble = Math.random() * 1.8;
    }

    update() {
      this.swingT += this.swing;
      this.x  += this.vx + Math.sin(this.swingT) * this.wobble;
      this.y  += this.vy;
      this.r  += this.vr;
      this.vy += 0.008;
      if (this.alpha < 1) this.alpha = Math.min(1, this.alpha + this.fadeIn);
      if (this.y > H * 0.75) this.life -= this.decay * 3;
      else if (this.y > H * 0.5) this.life -= this.decay;
      return this.life > 0 && this.y < H + 30;
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = this.alpha * this.life;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.r);
      ctx.fillStyle = this.color;
      switch (this.shape) {
        case 'rect':
          ctx.fillRect(-this.w/2, -this.h/2, this.w, this.h); break;
        case 'circle':
          ctx.beginPath(); ctx.arc(0, 0, this.h, 0, Math.PI*2); ctx.fill(); break;
        case 'ribbon':
          ctx.beginPath();
          ctx.moveTo(-this.w, 0);
          ctx.quadraticCurveTo(0, -this.h*1.5, this.w, 0);
          ctx.quadraticCurveTo(0, this.h*1.5, -this.w, 0);
          ctx.fill(); break;
        case 'star': {
          const outer = this.w*.55, inner = this.w*.22;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const rad = i%2===0 ? outer : inner;
            const ang = (i * Math.PI) / 4;
            i===0 ? ctx.moveTo(Math.cos(ang)*rad, Math.sin(ang)*rad)
                  : ctx.lineTo(Math.cos(ang)*rad, Math.sin(ang)*rad);
          }
          ctx.closePath(); ctx.fill(); break;
        }
        case 'diamond':
          ctx.beginPath();
          ctx.moveTo(0, -this.w*.6);
          ctx.lineTo(this.h*.5, 0);
          ctx.lineTo(0, this.w*.6);
          ctx.lineTo(-this.h*.5, 0);
          ctx.closePath(); ctx.fill(); break;
      }
      ctx.restore();
    }
  }

  let pieces = [];
  let burstDone = false, burstSpawned = 0, burstStart = null;
  const BURST_TOTAL = 280, BURST_DURATION = 2500;
  let lastStream = 0;

  (function loop(ts) {
    ctx.clearRect(0, 0, W, H);

    /* Opening burst */
    if (!burstDone) {
      if (!burstStart) burstStart = ts;
      const target = Math.floor(((ts - burstStart) / BURST_DURATION) * BURST_TOTAL);
      const toSpawn = Math.min(target - burstSpawned, 18);
      for (let i = 0; i < toSpawn; i++) { pieces.push(new Piece(true)); burstSpawned++; }
      if (burstSpawned >= BURST_TOTAL) burstDone = true;
    }

    /* Continuous gentle stream */
    if (ts - lastStream > 120) {
      pieces.push(new Piece(false));
      pieces.push(new Piece(false));
      lastStream = ts;
    }

    pieces = pieces.filter(p => { const a = p.update(); if (a) p.draw(ctx); return a; });
    requestAnimationFrame(loop);
  })();
})();

/* ── CUSTOM CURSOR ── */
const dot  = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top  = my + 'px';
});
(function animRing() {
  rx += (mx - rx) * .12;
  ry += (my - ry) * .12;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(animRing);
})();

document.addEventListener('mouseover', e => {
  if (e.target.closest('a, button, .thumb-item')) ring.classList.add('hovered');
  else ring.classList.remove('hovered');
});

/* ── PARTICLES ── */
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx    = canvas.getContext('2d');
  let W, H;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['rgba(139,99,64,','rgba(201,168,76,','rgba(212,170,128,'];
  const pts = Array.from({ length: 90 }, () => ({
    x: Math.random() * 2000, y: Math.random() * 1200,
    r: Math.random() * 1.5 + .3,
    vx: (Math.random() - .5) * .22,
    vy: -(Math.random() * .4 + .08),
    alpha: Math.random() * .55 + .1,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  }));

  (function draw() {
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x % W, p.y % H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.y < 0) p.y = H;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
    });
    requestAnimationFrame(draw);
  })();
})();

/* ── SCROLL REVEAL ── */
function initScrollReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: .12 });
  document.querySelectorAll('.scroll-reveal').forEach(el => obs.observe(el));
}

/* ── PHOTO CAROUSEL WITH REAL IMAGES ── */
const SLIDES = [
  { img: 'assets/images/photo1.jpg', label: 'The Radiance'       },
  { img: 'assets/images/photo2.jpg', label: 'Simply Her'         },
  { img: 'assets/images/photo3.jpg', label: 'Queen Mode: On'     },
  { img: 'assets/images/photo4.jpg', label: 'Effortless Grace'   },
  { img: 'assets/images/photo5.jpg', label: 'That Glow Though'   },
  { img: 'assets/images/photo6.jpg', label: 'The Main Character' },
];

function buildCarousel() {
  const inner      = document.getElementById('carouselInner');
  const indicators = document.getElementById('carouselIndicators');
  const thumbStrip = document.getElementById('thumbStrip');
  if (!inner) return;

  const total = SLIDES.length;

  SLIDES.forEach((s, i) => {
    /* ─ Indicator button ─ */
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-bs-target', '#photoCarousel');
    btn.setAttribute('data-bs-slide-to', i);
    btn.setAttribute('aria-label', `Slide ${i + 1}`);
    if (i === 0) { btn.classList.add('active'); btn.setAttribute('aria-current', 'true'); }
    indicators.appendChild(btn);

    /* ─ Slide ─ */
    const item = document.createElement('div');
    item.className = 'carousel-item' + (i === 0 ? ' active' : '');
    item.innerHTML = `
      <div class="photo-slide">
        <img src="${s.img}" alt="${s.label}" loading="${i === 0 ? 'eager' : 'lazy'}">
        <div class="frame-corner tl"></div>
        <div class="frame-corner tr"></div>
        <div class="frame-corner bl"></div>
        <div class="frame-corner br"></div>
        <div class="carousel-caption-custom">
          <div class="slide-number">0${i + 1} &nbsp;/&nbsp; 0${total}</div>
          <div class="slide-name">${s.label}</div>
        </div>
      </div>`;
    inner.appendChild(item);

    /* ─ Thumbnail ─ */
    const thumb = document.createElement('div');
    thumb.className = 'thumb-item' + (i === 0 ? ' active-thumb' : '');
    thumb.id = 'thumb-' + i;
    thumb.setAttribute('data-index', i);
    thumb.innerHTML = `<img src="${s.img}" alt="thumb ${i + 1}" loading="lazy">`;
    thumb.addEventListener('click', () => {
      bootstrap.Carousel.getInstance(document.getElementById('photoCarousel')).to(i);
    });
    thumbStrip.appendChild(thumb);
  });

  /* ─ Sync thumbnails ─ */
  document.getElementById('photoCarousel').addEventListener('slid.bs.carousel', e => {
    document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active-thumb'));
    const active = document.getElementById('thumb-' + e.to);
    if (active) active.classList.add('active-thumb');
  });
}

/* ── CANDLE WISH ── */
function initCandle() {
  const btn    = document.getElementById('blowBtn');
  const result = document.getElementById('wishResult');
  if (!btn) return;

  const wishes = [
    '🌟 The universe just heard you, Wanjiru...',
    '✨ May every dream you carry find its way to you!',
    '👑 The stars just aligned — this is YOUR year!',
    '💫 18 and unstoppable. The best is coming!',
    '🎂 Dix-huit bougie soufflée. La magie commence!',
  ];

  btn.addEventListener('click', function handler() {
    const flame = document.querySelector('.flame');
    if (!flame) return;
    flame.classList.add('out');
    result.textContent = wishes[Math.floor(Math.random() * wishes.length)];
    result.classList.add('show');
    btn.textContent = '🕯️ Relight';
    btn.removeEventListener('click', handler);
    btn.addEventListener('click', function relight() {
      flame.classList.remove('out');
      result.classList.remove('show');
      btn.textContent = '🌬️ Blow!';
      btn.removeEventListener('click', relight);
      initCandle();
    }, { once: true });
  }, { once: true });
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  buildCarousel();
  initCandle();
  initScrollReveal();
});
