// Keep the footer year current.
document.querySelector('.year').textContent = new Date().getFullYear();

// Dark / light theme switch, remembered between visits.
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('theme', theme);
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  themeMeta.setAttribute('content', theme === 'dark' ? '#1A120D' : '#FBF5EE');
}

setTheme(document.documentElement.dataset.theme);
themeToggle.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Type out the role line, cycling through a few titles.
const role = document.querySelector('.role');
const titles = ['Software Engineer', 'AI Engineer', 'Machine Learning Engineer', 'Frontend Developer'];
if (role && !reduceMotion) {
  let t = 0;
  let i = 0;
  let deleting = false;
  const tick = () => {
    const word = titles[t];
    i += deleting ? -1 : 1;
    role.textContent = word.slice(0, i);
    let wait = deleting ? 45 : 90;
    if (!deleting && i === word.length) {
      deleting = true;
      wait = 2200;
    } else if (deleting && i === 0) {
      deleting = false;
      t = (t + 1) % titles.length;
      wait = 400;
    }
    setTimeout(tick, wait);
  };
  role.textContent = '';
  setTimeout(tick, 900);
}

// Fade sections and cards in as they scroll into view.
const revealItems = document.querySelectorAll(
  '.section .label, .section h2, .about-text, .facts, .stat, .job, .project, .skill-group, .contact'
);
revealItems.forEach((el) => {
  el.classList.add('reveal');
  // Stagger cards that sit side by side.
  const siblings = [...el.parentElement.children].filter((c) => c.className === el.className);
  if (siblings.length > 1) el.style.setProperty('--delay', `${siblings.indexOf(el) * 0.08}s`);
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add('is-visible'));
}

// Light on cards follows the mouse.
document.querySelectorAll('.job, .project, .skill-group').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - r.left}px`);
    card.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
});

// Thin progress bar showing how far down the page you are.
const progress = document.querySelector('.progress');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ---------- Showcase effects ----------

// Split the name into letters so they can appear one by one.
document.querySelectorAll('.split').forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  let i = 0;
  el.textContent = '';
  words.forEach((word, w) => {
    // Keep each word together so the name wraps between words only.
    const wordSpan = document.createElement('span');
    wordSpan.className = 'word';
    wordSpan.setAttribute('aria-hidden', 'true');
    [...word].forEach((ch) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.style.setProperty('--i', i++);
      span.textContent = ch;
      wordSpan.appendChild(span);
    });
    el.appendChild(wordSpan);
    if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
});

// Repeat the skills strip once so it loops without a gap.
const track = document.querySelector('.marquee-track');
if (track) track.innerHTML += track.innerHTML;

// Count numbers up when they come into view.
const countUp = (el) => {
  const end = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / 1400, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if ('IntersectionObserver' in window && !reduceMotion) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = '0' + (el.dataset.suffix || '');
    countObserver.observe(el);
  });
}

// Traffic preview: the vehicle counters keep ticking up.
if (!reduceMotion) {
  document.querySelectorAll('[data-tick]').forEach((el, i) => {
    let n = Number(el.dataset.tick);
    setInterval(() => { el.textContent = ++n; }, i ? 3000 : 2500);
  });
}

// Project cards tilt toward the mouse.
if (!reduceMotion && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.project').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

// Underline the menu link for the section on screen.
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)');
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => navObserver.observe(s));
}

// Moving network of dots behind the hero, drawn on a canvas.
const canvas = document.querySelector('.hero-canvas');
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext('2d');
  const mouse = { x: -9999, y: -9999 };
  let dots = [];
  let w = 0;
  let h = 0;
  let running = true;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round(Math.min(70, (w * h) / 16000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
    }));
  };

  const draw = () => {
    if (!running) return;
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim();
    const accent2 = styles.getPropertyValue('--accent-2').trim();
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let k = i + 1; k < dots.length; k++) {
        const b = dots[k];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 140) {
          ctx.globalAlpha = (1 - dist / 140) * 0.35;
          ctx.strokeStyle = accent;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (md < 180) {
        ctx.globalAlpha = (1 - md / 180) * 0.7;
        ctx.strokeStyle = accent2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  };

  addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  addEventListener('resize', resize);

  // Only animate while the top of the page is on screen.
  new IntersectionObserver(([entry]) => {
    const wasRunning = running;
    running = entry.isIntersecting;
    if (running && !wasRunning) requestAnimationFrame(draw);
  }).observe(canvas);

  resize();
  requestAnimationFrame(draw);
}
