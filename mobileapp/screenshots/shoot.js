// Screenshot agent for VisaEase web build. Captures every route in both light and
// dark themes at a mobile viewport. Keeps ALL timestamped runs (history) AND mirrors
// the newest run into screenshots/latest/ so implementation agents can reference the
// current state cheaply. Usage: node screenshots/shoot.js [baseURL]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

// args: [baseURL] [--only key1,key2] [--tag name] [--out dir] [--latest-only]
const args = process.argv.slice(2);
const BASE = (args.find((a) => a.startsWith('http')) ) || 'http://localhost:8082';
const onlyArg = (() => { const i = args.indexOf('--only'); return i >= 0 ? args[i + 1] : null; })();
const tagArg = (() => { const i = args.indexOf('--tag'); return i >= 0 ? args[i + 1] : null; })();
const outArg = (() => { const i = args.indexOf('--out'); return i >= 0 ? args[i + 1] : null; })();
// --latest-only: skip the timestamped archive, write straight into the latest dir
// (keeps the folder small — "only the latest screenshots"). --out <dir> redirects
// that latest dir so parallel agents can verify into their own folder w/o clobbering.
const LATEST_ONLY = args.includes('--latest-only');
const ONLY = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim())) : null;
const OUT = __dirname;
const LATEST_DIR = outArg ? path.resolve(outArg) : path.join(OUT, 'latest');
const VIEWPORT = { width: 390, height: 844 }; // iPhone 14-ish

// Route key -> URL path. (tabs) group is transparent in expo-router web URLs.
// Passport-dependent screens get a preview passport so the globe + lists render.
const PP = '?passport=' + encodeURIComponent('United States');
const ROUTES = [
  ['login', '/'],
  ['onboarding', '/onboarding'],
  ['applications', '/applications' + PP],
  ['applications-demo', '/applications' + PP + '&demo=1'],
  ['explore', '/explore' + PP],
  ['profile', '/profile' + PP],
  ['documents', '/documents'],
  ['checklist', '/checklist' + PP],
  ['checklist-demo', '/checklist' + PP + '&demo=1'],
  ['checklist-preview', '/checklist-preview' + PP],
  ['visa-selection', '/visa-selection' + PP],
  ['location', '/location'],
  ['settings', '/settings'],
  ['help-center', '/legal/help-center'],
  ['privacy-policy', '/legal/privacy-policy'],
  ['terms-of-service', '/legal/terms-of-service'],
];
const THEMES = ['light', 'dark'];

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

async function main() {
  const routes = ONLY ? ROUTES.filter(([k]) => ONLY.has(k)) : ROUTES;
  const runId = stamp() + '-' + Math.random().toString(36).slice(2, 6) + (tagArg ? '-' + tagArg : '');
  const latestDir = LATEST_DIR;
  fs.mkdirSync(latestDir, { recursive: true });
  const runDir = LATEST_ONLY ? latestDir : path.join(OUT, 'archive', runId);
  if (runDir !== latestDir) fs.mkdirSync(runDir, { recursive: true });

  const browser = await chromium.launch();
  const results = [];
  for (const theme of THEMES) {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 2,
      colorScheme: theme,
    });
    // Seed theme into storage before any app code runs.
    await context.addInitScript((t) => {
      try {
        localStorage.setItem('theme', t);
        localStorage.setItem('@RNAsyncStorage:theme', t);
      } catch (e) {}
    }, theme);

    const page = await context.newPage();
    for (const [key, route] of routes) {
      const name = `${key}__${theme}.png`;
      try {
        await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForTimeout(3500); // let RN-web mount, fonts + globe canvas settle
        const file = path.join(runDir, name);
        await page.screenshot({ path: file, fullPage: false });
        if (runDir !== latestDir) fs.copyFileSync(file, path.join(latestDir, name));
        results.push(`ok   ${name}`);
      } catch (e) {
        results.push(`FAIL ${name}: ${String(e.message).split('\n')[0]}`);
      }
    }
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(latestDir, '_index.txt'), `run ${runId}\n${results.join('\n')}\n`);
  console.log(`[shoot ${runId}] ${results.filter(r => r.startsWith('ok')).length}/${results.length} captured -> ${LATEST_ONLY ? latestDir : 'archive/' + runId + ' + ' + latestDir}`);
  console.log(results.join('\n'));
}

main().catch((e) => { console.error(e); process.exit(1); });
