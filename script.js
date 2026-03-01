/* =========================================
   RelaX Portfolio — script.js
   Full animation & interaction layer
   ========================================= */

/* ── LOADER ── */
(function initLoader() {
  const loader = document.getElementById('loader');
  const fill = document.getElementById('loaderFill');
  const percent = document.getElementById('loaderPercent');
  let progress = 0;

  const interval = setInterval(() => {
    const increment = Math.random() * 18 + 4;
    progress = Math.min(progress + increment, 100);
    fill.style.width = progress + '%';
    percent.textContent = Math.round(progress) + '%';

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        initReveal();
      }, 400);
    }
  }, 120);
})();

document.body.style.overflow = 'hidden';

/* ── CUSTOM CURSOR ── */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail = document.getElementById('cursorTrail');
  let mx = -100, my = -100;
  let tx = -100, ty = -100;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
  });

  // Trail follows with lag
  function animateTrail() {
    tx += (mx - tx) * 0.12;
    ty += (my - ty) * 0.12;
    trail.style.left = tx + 'px';
    trail.style.top = ty + 'px';
    requestAnimationFrame(animateTrail);
  }
  animateTrail();

  // Interactive elements cursor expansion
  const interactables = document.querySelectorAll('a, button, .work-card, .skill-item, .nav-menu');
  interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '24px';
      cursor.style.height = '24px';
      trail.style.width = '70px';
      trail.style.height = '70px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '12px';
      cursor.style.height = '12px';
      trail.style.width = '40px';
      trail.style.height = '40px';
    });
  });
})();

/* ── SCROLL REVEAL (IntersectionObserver) ── */
function initReveal() {
  const reveals = document.querySelectorAll('.reveal-up, .reveal-card');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Stagger cards
        if (entry.target.classList.contains('reveal-card')) {
          const idx = parseInt(entry.target.dataset.index || '1');
          entry.target.style.transitionDelay = (idx * 0.12) + 's';
        }
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  reveals.forEach(el => obs.observe(el));
}

/* ── NAV SCROLL STATE ── */
(function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Smooth scroll for nav links
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        // close mobile menu
        document.getElementById('mobileMenu').classList.remove('open');
        document.getElementById('navMenu').classList.remove('open');
      }
    });
  });
})();

/* ── MOBILE MENU ── */
(function initMobileMenu() {
  const menu = document.getElementById('navMenu');
  const mobileMenu = document.getElementById('mobileMenu');
  menu.addEventListener('click', () => {
    menu.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
})();

/* ── HERO CANVAS — PARTICLE GRID ── */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -1000, y: -1000 };

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildParticles();
  }

  function buildParticles() {
    particles = [];
    const cols = Math.floor(W / 60);
    const rows = Math.floor(H / 60);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        particles.push({
          x: (i / cols) * W + 30,
          y: (j / rows) * H + 30,
          baseX: (i / cols) * W + 30,
          baseY: (j / rows) * H + 30,
          size: Math.random() * 1.5 + 0.5,
          speed: Math.random() * 0.5 + 0.2,
          angle: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.x = -1000; mouse.y = -1000;
  });

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, W, H);
    frame++;

    particles.forEach(p => {
      p.angle += 0.008;
      p.x = p.baseX + Math.sin(p.angle) * 8;
      p.y = p.baseY + Math.cos(p.angle * 0.7) * 8;

      // Mouse repel
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        p.x += (dx / dist) * force * 40;
        p.y += (dy / dist) * force * 40;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      const bright = Math.sin(p.angle) * 0.4 + 0.6;
      ctx.fillStyle = `rgba(232,255,71,${bright * 0.6})`;
      ctx.fill();
    });

    // Connect nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(232,255,71,${(1 - dist / 80) * 0.12})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
})();

/* ── COUNTER ANIMATION ── */
(function initCounters() {
  function animateCounter(el, target, duration = 1800) {
    let start = null;
    function step(timestamp) {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        animateCounter(el, target);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-num').forEach(el => counterObs.observe(el));
})();

/* ── HERO TITLE MAGNETIC EFFECT ── */
(function initMagneticTitle() {
  const words = document.querySelectorAll('.hero-word');
  words.forEach(word => {
    word.addEventListener('mousemove', (e) => {
      const rect = word.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.25;
      const dy = (e.clientY - cy) * 0.15;
      word.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    word.addEventListener('mouseleave', () => {
      word.style.transform = '';
      word.style.transition = 'transform 0.6s cubic-bezier(0.76, 0, 0.24, 1)';
    });
  });
})();

/* ── WORK CARDS — TILT EFFECT ── */
(function initTilt() {
  document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.querySelector('.card-inner').style.transform =
        `perspective(600px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(10px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.querySelector('.card-inner').style.transform = '';
      card.querySelector('.card-inner').style.transition = 'transform 0.6s cubic-bezier(0.76, 0, 0.24, 1)';
    });
  });
})();

/* ── SKILL ITEMS — RIPPLE EFFECT ── */
(function initRipple() {
  document.querySelectorAll('.skill-item').forEach(item => {
    item.addEventListener('click', (e) => {
      const rect = item.getBoundingClientRect();
      const ripple = document.createElement('div');
      ripple.style.cssText = `
        position:absolute;
        left:${e.clientX - rect.left}px;
        top:${e.clientY - rect.top}px;
        width:0; height:0;
        background:rgba(232,255,71,0.2);
        border-radius:50%;
        transform:translate(-50%,-50%);
        animation:rippleAnim 0.6s ease-out forwards;
        pointer-events:none;
      `;
      item.style.position = 'relative';
      item.style.overflow = 'hidden';
      item.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject ripple keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes rippleAnim {
      to { width: 200px; height: 200px; opacity: 0; }
    }
  `;
  document.head.appendChild(style);
})();

/* ── PARALLAX ORBS ON SCROLL ── */
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = [0.3, -0.2, 0.15][i] || 0.1;
      orb.style.transform = `translateY(${sy * speed}px)`;
    });
  }, { passive: true });
})();

/* ── SECTION ACTIVE NAV HIGHLIGHT ── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--accent)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => obs.observe(s));
})();

/* ── MARQUEE PAUSE ON HOVER ── */
(function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  const marqueeEl = document.querySelector('.hero-marquee');
  marqueeEl.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  marqueeEl.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
})();

/* ── TEXT SCRAMBLE for HERO TITLE ── */
(function initScramble() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

  function scramble(el, finalText, duration = 800) {
    let startTime = null;
    const letters = finalText.split('');

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = (timestamp - startTime) / duration;
      const resolved = Math.floor(progress * letters.length);

      let result = '';
      for (let i = 0; i < letters.length; i++) {
        if (i < resolved) {
          result += letters[i];
        } else {
          result += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = result;

      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = finalText;
    }
    requestAnimationFrame(step);
  }

  // Trigger on hover for logo
  const logo = document.querySelector('.nav-logo');
  if (logo) {
    const original = 'RelaX.';
    logo.addEventListener('mouseenter', () => scramble(logo, original, 600));
  }
})();

/* ── SMOOTH SCROLL PROGRESS BAR ── */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position:fixed; top:0; left:0; height:2px;
    background:var(--accent); z-index:9999;
    width:0%; transition:width 0.1s linear;
    pointer-events:none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = ((window.scrollY / total) * 100) + '%';
  }, { passive: true });
})();

/* ── CONTACT SECTION — TEXT HOVER SPLIT ── */
(function initContactHover() {
  const big = document.querySelector('.contact-big');
  if (!big) return;

  big.addEventListener('mouseenter', () => {
    big.style.letterSpacing = '-0.01em';
    big.style.transition = 'letter-spacing 0.5s cubic-bezier(0.76, 0, 0.24, 1)';
  });
  big.addEventListener('mouseleave', () => {
    big.style.letterSpacing = '-0.02em';
  });
})();

/* ── PAGE FULLY LOADED ── */
window.addEventListener('load', () => {
  document.querySelectorAll('.work-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.1) + 's';
  });
});
