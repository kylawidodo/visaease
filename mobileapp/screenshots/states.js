// Interactive-state screenshot verification for the three main pages.
// Complements shoot.js (which captures static route states) by driving the UI into
// states that require interaction: Explore filter-dropdown open, Explore no-results
// search, and Profile edit mode. Captures both light + dark into latest/ + archive/.
// Usage: node screenshots/states.js [baseURL]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:8082';
const OUT = __dirname;
const VIEWPORT = { width: 390, height: 844 };
const PP = '?passport=' + encodeURIComponent('United States');
const THEMES = ['light', 'dark'];

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// Each state: name + an async driver(page) that leaves the UI in the target state.
const STATES = [
  {
    name: 'explore-dropdown',
    url: '/explore' + PP,
    drive: async (page) => { await page.getByText('All', { exact: true }).first().click({ timeout: 5000 }); },
  },
  {
    name: 'explore-noresults',
    url: '/explore' + PP,
    drive: async (page) => { await page.getByPlaceholder('Search country...').fill('zzzzzz'); },
  },
  {
    name: 'profile-edit',
    url: '/profile' + PP,
    drive: async (page) => { await page.getByText('Edit', { exact: true }).first().click({ timeout: 5000 }); },
  },
];

async function main() {
  const runId = stamp() + '-' + Math.random().toString(36).slice(2, 6) + '-states';
  const runDir = path.join(OUT, 'archive', runId);
  const latestDir = path.join(OUT, 'latest');
  fs.mkdirSync(runDir, { recursive: true });
  fs.mkdirSync(latestDir, { recursive: true });

  const browser = await chromium.launch();
  const results = [];
  for (const theme of THEMES) {
    const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2, colorScheme: theme });
    await context.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch (e) {} }, theme);
    for (const st of STATES) {
      const name = `${st.name}__${theme}.png`;
      const page = await context.newPage();
      try {
        await page.goto(BASE + st.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        await page.waitForTimeout(3500);
        try { await st.drive(page); } catch (e) { results.push(`warn ${name}: drive - ${String(e.message).split('\n')[0]}`); }
        await page.waitForTimeout(1300);
        const file = path.join(runDir, name);
        await page.screenshot({ path: file });
        fs.copyFileSync(file, path.join(latestDir, name));
        results.push(`ok   ${name}`);
      } catch (e) {
        results.push(`FAIL ${name}: ${String(e.message).split('\n')[0]}`);
      }
      await page.close();
    }
    await context.close();
  }
  await browser.close();
  console.log(`[states ${runId}] ${results.filter(r => r.startsWith('ok')).length}/${results.length}`);
  console.log(results.join('\n'));
}

main().catch((e) => { console.error(e); process.exit(1); });
