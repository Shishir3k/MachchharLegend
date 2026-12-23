// Machchhar Legend — GSAP 3 + ScrollTrigger Animated Landing Page
// 1. Live GitHub Releases API (auto-updates version, size, downloads, notes, and APK link!)
// 2. GSAP hero slam timeline, scroll-progress bar, parallax phone 3D tilt, magnetic CTAs
// 3. ScrollTrigger staggered cards + smooth animated FAQ dropdowns
// 4. Interactive full-page clickable mosquito swarm with dashed ink trails & Kills counter!

const REPO = 'Shishir3k/MachchharLegend';
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const FALLBACK_URL = `https://github.com/${REPO}/releases/latest`;

// ---------- 1. THEME MANAGER ----------
const root = document.documentElement;
const themeBtn = document.getElementById('btn-theme');
const themeIcon = document.getElementById('theme-icon');
const mediaDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function applyTheme(mode) {
  root.setAttribute('data-theme', mode);
  themeIcon.textContent = mode === 'dark' ? '☀️' : '🌙';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#1b1b1b' : '#f5f5f5');
}

const savedTheme = localStorage.getItem('ml_site_theme');
applyTheme(savedTheme || (mediaDark && mediaDark.matches ? 'dark' : 'light'));

themeBtn.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('ml_site_theme', next);
  applyTheme(next);
  if (window.gsap) {
    gsap.fromTo(themeBtn, { rotate: -35, scale: 0.8 }, { rotate: 0, scale: 1, duration: 0.45, ease: 'back.out(2)' });
  }
});

if (mediaDark && !savedTheme) {
  mediaDark.addEventListener?.('change', (e) => {
    if (!localStorage.getItem('ml_site_theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}

// ---------- 2. BUILD SLAMMING WORD LOGO ----------
function buildSlamRow(container, word, startIdx, isAccent) {
  const tilts = [-8, 6, -5, 9, -7, 5, -9, 7, -4, 8, -6, 5];
  const sinks = [4, -2, 6, 1, 5, -3, 4, 2, 6, -1, 5, 2];
  container.innerHTML = word
    .split('')
    .map((ch, i) => {
      const idx = startIdx + i;
      return `<span class="slam-letter ${isAccent ? 'accent' : ''}" data-tilt="${tilts[idx % tilts.length]}" data-sink="${sinks[idx % sinks.length]}" style="--tilt:${tilts[idx % tilts.length]}deg;--sink:${sinks[idx % sinks.length]}px;">
        <span class="crack"></span>
        <span class="glyph">${ch}</span>
      </span>`;
    })
    .join('');
}

buildSlamRow(document.getElementById('slam-top'), 'Machchhar', 0, false);
buildSlamRow(document.getElementById('slam-bottom'), 'LEGEND', 9, true);

// ---------- 3. GSAP + SCROLLTRIGGER ANIMATIONS ----------
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Scroll progress bar & frosted topbar
  const progressBar = document.getElementById('scroll-progress');
  const topbar = document.getElementById('topbar');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    progressBar.style.width = pct + '%';
    topbar.classList.toggle('scrolled', window.scrollY > 36);
  }, { passive: true });

  // Topbar intro
  gsap.from('.topbar > *', {
    y: -36,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'back.out(1.7)',
    clearProps: 'transform'
  });

  // Hero elastic slamming letters timeline!
  const letters = gsap.utils.toArray('.slam-letter');
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  heroTl.from('.hero-anim', {
    y: 28,
    opacity: 0,
    duration: 0.65,
    stagger: 0.08,
    clearProps: 'transform'
  }, 0.15);

  letters.forEach((el, i) => {
    const tilt = Number(el.dataset.tilt || 0);
    const sink = Number(el.dataset.sink || 0);
    const crack = el.querySelector('.crack');
    heroTl.fromTo(
      el,
      { opacity: 0, scale: 2.9, y: -55, rotation: tilt * 3 },
      { opacity: 1, scale: 1, y: sink, rotation: tilt, duration: 0.5, ease: 'back.out(1.9)' },
      0.08 + i * 0.055
    );
    if (crack) {
      heroTl.fromTo(
        crack,
        { opacity: 0, scaleX: 0.1 },
        { opacity: 0.92, scaleX: 1, duration: 0.25, ease: 'power2.out' },
        0.26 + i * 0.055
      );
    }
  });

  // Phone hero entrance + continuous subtle float
  heroTl.from('#phone-tilt', {
    y: 64,
    opacity: 0,
    scale: 0.9,
    rotation: 6,
    duration: 0.9,
    ease: 'back.out(1.4)'
  }, 0.25);

  heroTl.from('.sticker', {
    scale: 0,
    rotation: -25,
    duration: 0.55,
    stagger: 0.14,
    ease: 'back.out(2.2)'
  }, 0.72);

  // Continuous gentle phone float
  gsap.to('#phone-frame', {
    y: -10,
    rotation: 1,
    duration: 2.8,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });

  // Sticker wobble
  gsap.to('.sticker-1', { rotation: -4, y: -5, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.sticker-2', { rotation: 11, y: 5, duration: 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 0.4 });

  // Interactive 3D Phone Mouse Tilt + Glare Sweep!
  const heroPreview = document.getElementById('hero-preview');
  const phoneTilt = document.getElementById('phone-tilt');
  const glare = document.getElementById('phone-glare');
  const quickRX = gsap.quickTo(phoneTilt, 'rotationX', { duration: 0.35, ease: 'power3.out' });
  const quickRY = gsap.quickTo(phoneTilt, 'rotationY', { duration: 0.35, ease: 'power3.out' });

  heroPreview.addEventListener('pointermove', (e) => {
    const r = heroPreview.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    quickRY(nx * 18);
    quickRX(-ny * 14);
    glare.style.background = `radial-gradient(circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, rgba(255,255,255,0.28), transparent 55%)`;
  });
  heroPreview.addEventListener('pointerleave', () => {
    quickRX(0);
    quickRY(0);
    glare.style.background = '';
  });

  // Scroll-linked parallax on the phone mockup
  gsap.to('#hero-preview', {
    y: -48,
    ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6 }
  });

  // Section titles
  gsap.utils.toArray('.gs-title').forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.7,
      ease: 'back.out(1.4)',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  // Features staggered card rise
  gsap.from('.gs-feature', {
    y: 44,
    opacity: 0,
    scale: 0.94,
    rotation: -2,
    duration: 0.65,
    stagger: 0.09,
    ease: 'back.out(1.5)',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.features-grid', start: 'top 82%', once: true }
  });

  // Icon wiggle on feature hover
  document.querySelectorAll('.feature-card').forEach((card) => {
    const icon = card.querySelector('.f-icon');
    card.addEventListener('pointerenter', () => {
      gsap.fromTo(icon, { scale: 1, rotate: -14 }, { scale: 1.24, rotate: 0, duration: 0.45, ease: 'elastic.out(1, 0.4)' });
    });
    card.addEventListener('pointerleave', () => {
      gsap.to(icon, { scale: 1, duration: 0.25 });
    });
  });

  // Release notes card reveal
  gsap.from('.gs-release', {
    y: 46,
    opacity: 0,
    scale: 0.95,
    duration: 0.75,
    ease: 'back.out(1.3)',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.gs-release', start: 'top 84%', once: true }
  });

  // 3-step install cards sequential pop
  gsap.from('.gs-step', {
    x: -28,
    opacity: 0,
    duration: 0.65,
    stagger: 0.14,
    ease: 'back.out(1.5)',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.steps-grid', start: 'top 84%', once: true }
  });

  gsap.from('.step-num', {
    scale: 0,
    rotation: -140,
    duration: 0.55,
    stagger: 0.14,
    ease: 'back.out(2)',
    scrollTrigger: { trigger: '.steps-grid', start: 'top 84%', once: true }
  });

  // FAQ stagger reveal
  gsap.from('.gs-faq', {
    y: 28,
    opacity: 0,
    duration: 0.55,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.faq-list', start: 'top 86%', once: true }
  });

  // Footer fade-up
  gsap.from('.gs-footer', {
    y: 24,
    opacity: 0,
    duration: 0.65,
    scrollTrigger: { trigger: '.gs-footer', start: 'top 95%', once: true }
  });

  // Magnetic pull on Download CTAs
  document.querySelectorAll('.magnetic').forEach((btn) => {
    const qx = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power3.out' });
    const qy = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power3.out' });
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.22);
      qy((e.clientY - r.top - r.height / 2) * 0.22);
    });
    btn.addEventListener('pointerleave', () => {
      qx(0);
      qy(0);
    });
  });
}

// ---------- 4. SMOOTH ANIMATED FAQ DROPDOWNS ----------
document.querySelectorAll('.faq-item').forEach((item) => {
  const trigger = item.querySelector('.faq-trigger');
  const panel = item.querySelector('.faq-panel');
  const inner = item.querySelector('.faq-panel-inner');

  trigger.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');

    // Close other open items smoothly
    document.querySelectorAll('.faq-item.open').forEach((other) => {
      if (other !== item) {
        other.classList.remove('open');
        other.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
        const op = other.querySelector('.faq-panel');
        if (window.gsap) {
          gsap.to(op, { height: 0, opacity: 0, duration: 0.32, ease: 'power2.inOut' });
        } else {
          op.style.height = '0px';
          op.style.opacity = '0';
        }
      }
    });

    if (isOpen) {
      item.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      if (window.gsap) {
        gsap.to(panel, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.inOut' });
      } else {
        panel.style.height = '0px';
        panel.style.opacity = '0';
      }
    } else {
      item.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      const targetH = inner.scrollHeight;
      if (window.gsap) {
        gsap.fromTo(
          panel,
          { height: 0, opacity: 0 },
          { height: targetH, opacity: 1, duration: 0.42, ease: 'back.out(1.2)', onComplete: () => (panel.style.height = 'auto') }
        );
      } else {
        panel.style.height = 'auto';
        panel.style.opacity = '1';
      }
    }
  });
});

// ---------- 5. LIVE GITHUB RELEASES FETCHER ----------
function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '~5.6 MB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function cleanMarkdown(text) {
  return String(text || '')
    .replace(/\[REQUIRED\]/gi, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function animateCounter(el, target) {
  if (!window.gsap) {
    el.textContent = target.toLocaleString();
    return;
  }
  const obj = { val: 0 };
  gsap.to(obj, {
    val: target,
    duration: 1.1,
    ease: 'power2.out',
    onUpdate: () => {
      el.textContent = Math.round(obj.val).toLocaleString();
    }
  });
}

async function loadLatestRelease() {
  const badgeText = document.getElementById('badge-text');
  const dl1 = document.getElementById('btn-download');
  const dl2 = document.getElementById('btn-download-2');
  const dlMeta = document.getElementById('dl-meta');
  const statVersion = document.getElementById('stat-version');
  const statSize = document.getElementById('stat-size');
  const statDownloads = document.getElementById('stat-downloads');
  const relTag = document.getElementById('release-tag');
  const relTitle = document.getElementById('release-title');
  const relDate = document.getElementById('release-date');
  const relNotes = document.getElementById('release-notes');

  try {
    const res = await fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();

    const tag = data.tag_name || 'v1.0.0';
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const apk = assets.find((a) => String(a.name || '').toLowerCase().endsWith('.apk')) || assets[0];
    const url = apk?.browser_download_url || data.html_url || FALLBACK_URL;
    const totalDownloads = assets.reduce((sum, a) => sum + (Number(a.download_count) || 0), 0);

    dl1.href = url;
    dl2.href = url;
    dlMeta.textContent = apk ? `${apk.name} • ${formatBytes(apk.size)}` : `${tag} • Android APK`;
    badgeText.textContent = `Live Release ${tag} Ready`;
    statVersion.textContent = tag;
    statSize.textContent = apk ? formatBytes(apk.size) : '~5.6 MB';
    animateCounter(statDownloads, totalDownloads);

    relTag.textContent = `LATEST • ${tag}`;
    relTitle.textContent = data.name || `Machchhar Legend ${tag}`;
    if (data.published_at) {
      relDate.textContent = new Date(data.published_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
    relNotes.textContent = cleanMarkdown(data.body) || 'Bug fixes, speed tweaks, and smoother swatting!';
  } catch {
    badgeText.textContent = 'Direct Download Ready';
    dlMeta.textContent = 'Tap to open GitHub Releases';
    relNotes.textContent =
      'Tap "Download Latest APK" above to grab the newest version straight from GitHub Releases.';
  }
}

loadLatestRelease();

// ---------- 6. INTERACTIVE FULL-PAGE MOSQUITO SWARM ----------
const mosqImg = new Image();
mosqImg.src = './assets/logo_mosquito.png';

const swarmCanvas = document.getElementById('swarm-canvas');
const sCtx = swarmCanvas.getContext('2d');
const killCountEl = document.getElementById('kill-count');
const killChip = document.getElementById('kill-chip');
let kills = 0;

function resizeSwarm() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  swarmCanvas.width = Math.floor(window.innerWidth * dpr);
  swarmCanvas.height = Math.floor(window.innerHeight * dpr);
  sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeSwarm();
window.addEventListener('resize', resizeSwarm);

function makeBug(startEdge = false) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return {
    x: startEdge ? (Math.random() < 0.5 ? -30 : w + 30) : Math.random() * w,
    y: 90 + Math.random() * Math.max(200, h - 180),
    vx: (Math.random() < 0.5 ? 1 : -1) * (95 + Math.random() * 85),
    vy: (Math.random() - 0.5) * 90,
    tx: Math.random() * w,
    ty: 90 + Math.random() * Math.max(200, h - 180),
    timer: 0.4 + Math.random() * 0.8,
    phase: Math.random() * Math.PI * 2,
    size: 46 + Math.random() * 14,
    trail: [],
    trailAcc: 0
  };
}

const BUG_COUNT = window.innerWidth < 600 ? 3 : 5;
const bugs = Array.from({ length: BUG_COUNT }, () => makeBug(false));
const bursts = [];
const pops = [];

swarmCanvas.addEventListener('pointerdown', (e) => {
  const x = e.clientX;
  const y = e.clientY;
  let hitAny = false;
  for (let i = bugs.length - 1; i >= 0; i--) {
    const b = bugs[i];
    if (Math.hypot(b.x - x, b.y - y) <= b.size * 0.84) {
      hitAny = true;
      kills++;
      killCountEl.textContent = kills;
      if (window.gsap) {
        gsap.fromTo(killChip, { scale: 1.28, rotation: -6 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
      }
      spawnBurst(b.x, b.y);
      pops.push({ x: b.x, y: b.y - 10, text: '+1', life: 0.9, maxLife: 0.9 });
      bugs[i] = makeBug(true);
      break;
    }
  }
  if (!hitAny) {
    bursts.push({ kind: 'ring', x, y, r: 8, maxR: 28, life: 0.25, maxLife: 0.25, color: '#9ca3af' });
  }
});

function spawnBurst(x, y) {
  bursts.push({ kind: 'ring', x, y, r: 12, maxR: 56, life: 0.45, maxLife: 0.45, color: '#f59e0b' });
  const colors = ['#ef4444', '#facc15', '#111827', '#fb7185'];
  for (let i = 0; i < 16; i++) {
    const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
    const spd = 75 + Math.random() * 140;
    bursts.push({
      kind: 'dot',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 35,
      size: 3 + Math.random() * 4.5,
      color: colors[i % colors.length],
      life: 0.68,
      maxLife: 0.68
    });
  }
}

let lastSwarm = performance.now();
function loopSwarm(ts) {
  const dt = Math.min((ts - lastSwarm) / 1000, 0.05);
  lastSwarm = ts;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dark = root.getAttribute('data-theme') === 'dark';

  sCtx.clearRect(0, 0, w, h);

  for (const b of bugs) {
    b.phase += dt * 46;
    b.timer -= dt;
    if (b.timer <= 0) {
      b.timer = 0.42 + Math.random() * 0.85;
      b.tx = 40 + Math.random() * Math.max(100, w - 80);
      b.ty = 80 + Math.random() * Math.max(180, h - 160);
    }
    const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
    const spd = 140;
    b.vx += (Math.cos(ang) * spd - b.vx) * Math.min(1, 3.8 * dt);
    b.vy += (Math.sin(ang) * spd - b.vy) * Math.min(1, 3.8 * dt);
    b.x += b.vx * dt + Math.sin(b.phase * 0.7) * 26 * dt;
    b.y += b.vy * dt + Math.cos(b.phase * 0.55) * 32 * dt;

    b.trailAcc += dt;
    if (b.trailAcc >= 0.03) {
      b.trailAcc = 0;
      b.trail.push({ x: b.x, y: b.y, life: 1.25 });
      if (b.trail.length > 36) b.trail.shift();
    }
    for (const pt of b.trail) pt.life -= dt;
    b.trail = b.trail.filter((pt) => pt.life > 0);

    if (b.trail.length > 2) {
      sCtx.save();
      sCtx.lineCap = 'round';
      for (let i = 1; i < b.trail.length; i++) {
        if (i % 3 === 0) continue;
        const a = Math.max(0, b.trail[i].life / 1.25);
        sCtx.strokeStyle = dark
          ? `rgba(243, 242, 237, ${a * 0.28})`
          : `rgba(17, 24, 39, ${a * 0.24})`;
        sCtx.lineWidth = 1.6;
        sCtx.beginPath();
        sCtx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
        sCtx.lineTo(b.trail[i].x, b.trail[i].y);
        sCtx.stroke();
      }
      sCtx.restore();
    }

    if (mosqImg.complete && mosqImg.naturalWidth > 0) {
      sCtx.save();
      sCtx.translate(b.x, b.y);
      const facing = b.vx >= 0 ? 1 : -1;
      if (facing === 1) sCtx.scale(-1, 1);
      const tilt = Math.max(-0.35, Math.min(0.35, b.vy / 280));
      sCtx.rotate(facing === 1 ? -tilt : tilt);
      const flutter = Math.sin(b.phase) * 0.055;
      sCtx.scale(1 + flutter * 0.6, 1 - flutter);
      const aspect = mosqImg.naturalHeight / mosqImg.naturalWidth;
      sCtx.drawImage(mosqImg, -b.size / 2, -(b.size * aspect) / 2, b.size, b.size * aspect);
      sCtx.restore();
    }
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const p = bursts[i];
    p.life -= dt;
    if (p.life <= 0) {
      bursts.splice(i, 1);
      continue;
    }
    const a = p.life / p.maxLife;
    sCtx.save();
    sCtx.globalAlpha = a;
    if (p.kind === 'ring') {
      const r = p.r + (1 - a) * p.maxR;
      sCtx.strokeStyle = p.color;
      sCtx.lineWidth = 3 * a + 1;
      sCtx.beginPath();
      sCtx.arc(p.x, p.y, r, 0, Math.PI * 2);
      sCtx.stroke();
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 200 * dt;
      sCtx.fillStyle = p.color;
      sCtx.beginPath();
      sCtx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      sCtx.fill();
    }
    sCtx.restore();
  }

  for (let i = pops.length - 1; i >= 0; i--) {
    const pop = pops[i];
    pop.life -= dt;
    pop.y -= 40 * dt;
    if (pop.life <= 0) {
      pops.splice(i, 1);
      continue;
    }
    sCtx.save();
    sCtx.globalAlpha = pop.life / pop.maxLife;
    sCtx.font = "900 24px 'Comic Sans MS', 'Segoe Print', system-ui";
    sCtx.textAlign = 'center';
    sCtx.fillStyle = dark ? '#facc15' : '#111827';
    sCtx.fillText(pop.text, pop.x, pop.y);
    sCtx.restore();
  }

  requestAnimationFrame(loopSwarm);
}
requestAnimationFrame(loopSwarm);
