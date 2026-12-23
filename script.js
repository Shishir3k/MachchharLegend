// Machchhar Legend — Interactive Landing Page
// 1. Live GitHub Releases API connection (always grabs the newest APK automatically!)
// 2. Interactive clickable mosquitoes flying across the whole page with dashed ink trails!
// 3. Slamming half-stuck wall wordmark matching the game
// 4. Interactive mini-preview phone canvas (track cursor & click to fire!)
// 5. Auto Dark / Light theme syncing with system preference + manual toggle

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
});

if (mediaDark && !savedTheme) {
  mediaDark.addEventListener?.('change', (e) => {
    if (!localStorage.getItem('ml_site_theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}

// ---------- 2. SLAMMING WORD LOGO ----------
function buildSlamRow(container, word, startIdx, isAccent) {
  const tilts = [-8, 6, -5, 9, -7, 5, -9, 7, -4, 8, -6, 5];
  const sinks = [4, -2, 6, 1, 5, -3, 4, 2, 6, -1, 5, 2];
  container.innerHTML = word
    .split('')
    .map((ch, i) => {
      const idx = startIdx + i;
      const delay = (idx * 0.08).toFixed(3);
      return `<span class="slam-letter ${isAccent ? 'accent' : ''}" style="--delay:${delay}s;--tilt:${tilts[idx % tilts.length]}deg;--sink:${sinks[idx % sinks.length]}px;">
        <span class="crack"></span>
        <span class="glyph">${ch}</span>
      </span>`;
    })
    .join('');
}

buildSlamRow(document.getElementById('slam-top'), 'Machchhar', 0, false);
buildSlamRow(document.getElementById('slam-bottom'), 'LEGEND', 9, true);

// ---------- 3. SCROLL REVEAL ----------
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  },
  { threshold: 0.14 }
);
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ---------- 4. LIVE GITHUB RELEASES FETCHER ----------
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
    statDownloads.textContent = totalDownloads.toLocaleString();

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

// ---------- 5. INTERACTIVE FULL-PAGE MOSQUITO SWARM ----------
const mosqImg = new Image();
mosqImg.src = './assets/logo_mosquito.png';

const swarmCanvas = document.getElementById('swarm-canvas');
const sCtx = swarmCanvas.getContext('2d');
const killCountEl = document.getElementById('kill-count');
let squashed = 0;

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
    vx: (Math.random() < 0.5 ? 1 : -1) * (90 + Math.random() * 80),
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
    if (Math.hypot(b.x - x, b.y - y) <= b.size * 0.82) {
      hitAny = true;
      squashed++;
      killCountEl.textContent = squashed;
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
  bursts.push({ kind: 'ring', x, y, r: 12, maxR: 54, life: 0.45, maxLife: 0.45, color: '#f59e0b' });
  const colors = ['#ef4444', '#facc15', '#111827', '#fb7185'];
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
    const spd = 70 + Math.random() * 130;
    bursts.push({
      kind: 'dot',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 30,
      size: 3 + Math.random() * 4,
      color: colors[i % colors.length],
      life: 0.65,
      maxLife: 0.65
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
    b.phase += dt * 44;
    b.timer -= dt;
    if (b.timer <= 0) {
      b.timer = 0.45 + Math.random() * 0.9;
      b.tx = 40 + Math.random() * Math.max(100, w - 80);
      b.ty = 80 + Math.random() * Math.max(180, h - 160);
    }
    const ang = Math.atan2(b.ty - b.y, b.tx - b.x);
    const spd = 135;
    b.vx += (Math.cos(ang) * spd - b.vx) * Math.min(1, 3.6 * dt);
    b.vy += (Math.sin(ang) * spd - b.vy) * Math.min(1, 3.6 * dt);
    b.x += b.vx * dt + Math.sin(b.phase * 0.7) * 26 * dt;
    b.y += b.vy * dt + Math.cos(b.phase * 0.55) * 32 * dt;

    b.trailAcc += dt;
    if (b.trailAcc >= 0.032) {
      b.trailAcc = 0;
      b.trail.push({ x: b.x, y: b.y, life: 1.25 });
      if (b.trail.length > 36) b.trail.shift();
    }
    for (const pt of b.trail) pt.life -= dt;
    b.trail = b.trail.filter((pt) => pt.life > 0);

    // Draw dashed trail
    if (b.trail.length > 2) {
      sCtx.save();
      sCtx.lineCap = 'round';
      for (let i = 1; i < b.trail.length; i++) {
        if (i % 3 === 0) continue;
        const a = Math.max(0, b.trail[i].life / 1.25);
        sCtx.strokeStyle = dark
          ? `rgba(243, 242, 237, ${a * 0.25})`
          : `rgba(17, 24, 39, ${a * 0.22})`;
        sCtx.lineWidth = 1.6;
        sCtx.beginPath();
        sCtx.moveTo(b.trail[i - 1].x, b.trail[i - 1].y);
        sCtx.lineTo(b.trail[i].x, b.trail[i].y);
        sCtx.stroke();
      }
      sCtx.restore();
    }

    // Draw logo mosquito
    if (mosqImg.complete && mosqImg.naturalWidth > 0) {
      sCtx.save();
      sCtx.translate(b.x, b.y);
      const facing = b.vx >= 0 ? 1 : -1;
      if (facing === 1) sCtx.scale(-1, 1);
      const tilt = Math.max(-0.35, Math.min(0.35, b.vy / 280));
      sCtx.rotate(facing === 1 ? -tilt : tilt);
      const flutter = Math.sin(b.phase) * 0.05;
      sCtx.scale(1 + flutter * 0.6, 1 - flutter);
      const aspect = mosqImg.naturalHeight / mosqImg.naturalWidth;
      sCtx.drawImage(mosqImg, -b.size / 2, -(b.size * aspect) / 2, b.size, b.size * aspect);
      sCtx.restore();
    }
  }

  // Draw bursts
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

  // Draw "+1" pops
  for (let i = pops.length - 1; i >= 0; i--) {
    const pop = pops[i];
    pop.life -= dt;
    pop.y -= 38 * dt;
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
