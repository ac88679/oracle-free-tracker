// Studio Motion & Official transitions-ui-generation Controller
// Pinned immutable commit from https://github.com/Jakubantalik/transitions.dev (free license)

const UI_GEN_CDN =
  'https://cdn.jsdelivr.net/gh/Jakubantalik/transitions.dev@8c8f245403616eea5196c07d62f91f67522d5efd/skills/transitions-ui-generation/ui-generation.js';

let uiGenMod = null;
let activeGenRuns = [];
let activeScanRun = null;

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
  if (activeScanRun) {
    try { activeScanRun.cancel(); } catch {}
    activeScanRun = null;
  }
  const scanBtn = document.getElementById('matrixScanBtn');
  if (scanBtn) {
    scanBtn.classList.remove('is-scanning');
    scanBtn.textContent = 'SCAN';
  }
}

async function playSequence({ includeHero = true } = {}) {
  if (prefersReducedMotion()) return;
  const mod = await loadUiGen();
  if (!mod || typeof mod.generate !== 'function') return;

  cancelActive();
  try { await document.fonts.ready; } catch {}

  const title = document.getElementById('heroTitle');
  const kpiGrid = document.getElementById('kpiGrid');
  const primaryPanel = document.querySelector('#viewContainer .panel');

  if (includeHero && title) {
    activeGenRuns.push(mod.generate(title, { variant: 'small-text', duration: 900 }));
  }
  if (kpiGrid && !kpiGrid.hidden) {
    activeGenRuns.push(
      mod.generate(kpiGrid, { variant: 'generation', mode: 'skeleton', delay: 120, duration: 1100 })
    );
  }
  if (primaryPanel) {
    activeGenRuns.push(
      mod.generate(primaryPanel, { variant: 'ui', mode: 'skeleton', delay: 220, duration: 1300 })
    );
  }
}

function enhanceMatrixPanel() {
  const matrixWrap = document.querySelector('#viewContainer .matrix-wrap');
  if (!matrixWrap) return;
  const panel = matrixWrap.closest('.panel');
  const header = panel?.querySelector('.panel-header');
  if (!panel || !header || header.querySelector('#matrixScanBtn')) return;

  const btn = document.createElement('button');
  btn.id = 'matrixScanBtn';
  btn.type = 'button';
  btn.className = 'btn-scan t-press';
  btn.title = '使用 transitions-ui-generation 扫描当前矩阵';
  btn.textContent = 'SCAN';
  header.appendChild(btn);

  btn.addEventListener('click', async () => {
    if (activeScanRun) {
      try { activeScanRun.cancel(); } catch {}
      activeScanRun = null;
      btn.classList.remove('is-scanning');
      btn.textContent = 'SCAN';
      return;
    }
    const mod = await loadUiGen();
    if (!mod || typeof mod.scan !== 'function') return;
    cancelActive();
    btn.classList.add('is-scanning');
    btn.textContent = 'STOP SCAN';
    activeScanRun = mod.scan(panel);
  });
}

function initStudioMotion() {
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      cancelActive();
    });
  }

  const replayBtn = document.getElementById('replayGenBtn');
  if (replayBtn) {
    replayBtn.addEventListener('click', () => playSequence({ includeHero: true }));
  }

  const viewContainer = document.getElementById('viewContainer');
  if (viewContainer) {
    const observer = new MutationObserver(() => {
      cancelActive();
      enhanceMatrixPanel();
    });
    observer.observe(viewContainer, { childList: true });
    enhanceMatrixPanel();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStudioMotion);
} else {
  initStudioMotion();
}
