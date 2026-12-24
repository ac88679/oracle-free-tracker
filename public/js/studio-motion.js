// Studio Motion & Official transitions-ui-generation Controller
// Pinned immutable commit from https://github.com/Jakubantalik/transitions.dev (free license)

const UI_GEN_CDN =
  'https://cdn.jsdelivr.net/gh/Jakubantalik/transitions.dev@8c8f245403616eea5196c07d62f91f67522d5efd/skills/transitions-ui-generation/ui-generation.js';

let uiGenMod = null;
let activeGenRuns = [];
let hasPlayedInitial = false;

async function loadUiGen() {
  if (uiGenMod) return uiGenMod;
  try {
    uiGenMod = await import(UI_GEN_CDN);
    return uiGenMod;
  } catch {
    return null;
  }
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function cancelActive() {
  for (const run of activeGenRuns) {
    try { run?.cancel?.(); } catch {}
  }
  activeGenRuns = [];
}

function collectPageTargets() {
  const targets = [];
  const push = (el, opts) => {
    if (!el || el.hidden) return;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    targets.push({ el, opts });
  };

  let delay = 0;

  // 1. Hero copy + status pill
  push(document.getElementById('heroEyebrow'), { variant: 'small-text', delay: 0, duration: 520 });
  push(document.getElementById('heroTitle'), { variant: 'small-text', delay: 30, duration: 680 });
  push(document.getElementById('heroDesc'), { variant: 'small-text', delay: 70, duration: 680 });
  push(document.getElementById('heroRadarPill'), { variant: 'ui', mode: 'skeleton', delay: 90, duration: 650 });

  // 2. Toolbar (tabs + status)
  push(document.querySelector('.toolbar'), { variant: 'ui', mode: 'skeleton', delay: 120, duration: 680 });

  // 3. All 4 KPI cards staggered
  delay = 150;
  document.querySelectorAll('#kpiGrid .kpi-card').forEach((card) => {
    push(card, { variant: 'generation', mode: 'skeleton', delay, duration: 820 });
    delay += 55;
  });

  // 4. All visible cards/panels inside main viewContainer (recent feed, 3-col breakdowns, combos, trend chart, diagnostics, note)
  const view = document.getElementById('viewContainer');
  if (view) {
    const viewChildren = [...view.children];
    for (const child of viewChildren) {
      if (child.matches('.v2-three-col, .v2-trio-grid, .v2-two-col')) {
        [...child.children].forEach((subCard) => {
          push(subCard, { variant: 'ui', mode: 'skeleton', delay, duration: 860 });
          delay += 60;
        });
      } else {
        push(child, { variant: 'ui', mode: 'skeleton', delay, duration: 900 });
        delay += 75;
      }
    }
  }

  // 5. Curated 3-link strip & footer
  document.querySelectorAll('#resourcesSection .v2-res-link').forEach((link) => {
    push(link, { variant: 'ui', mode: 'skeleton', delay, duration: 760 });
    delay += 50;
  });
  push(document.querySelector('.footer-note'), { variant: 'small-text', delay, duration: 600 });

  return targets;
}

async function playFullPageSequence() {
  if (prefersReducedMotion()) return;
  const mod = await loadUiGen();
  if (!mod || typeof mod.generate !== 'function') return;

  cancelActive();
  try { await document.fonts.ready; } catch {}

  const targets = collectPageTargets();
  for (const { el, opts } of targets) {
    try {
      activeGenRuns.push(mod.generate(el, opts));
    } catch {}
  }
}

function triggerInitialOnce() {
  if (hasPlayedInitial) return;
  hasPlayedInitial = true;
  requestAnimationFrame(() => {
    playFullPageSequence();
  });
}

function initStudioMotion() {
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => cancelActive());
  }

  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => cancelActive());
  }

  document.querySelectorAll('.t-tab').forEach((tab) => {
    tab.addEventListener('click', () => cancelActive());
  });

  // Trigger automatically on every page refresh once app.js finishes initial render
  window.addEventListener('oft:rendered', triggerInitialOnce, { once: true });

  // If app.js already rendered before this module initialized
  if (window.__oftInitialRendered) {
    triggerInitialOnce();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStudioMotion);
} else {
  initStudioMotion();
}
