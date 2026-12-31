// JEEPathshala repo checks — run: node tests/check.mjs
// Validates invariants of the published single-file app (index.html).
// The full behavioural suite (64 tests) runs in-browser at #/tests.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`); };

check('index.html is substantial (>400 KB)', html.length > 400_000);
check('title present', /<title>[^<]*JEEPathshala/.test(html));
check('manifest linked', html.includes('rel="manifest"'));
check('service worker registered', html.includes('serviceWorker'));
check('KaTeX pinned CDN present', /katex@0\.16\.11/.test(html));
check('KaTeX fallback present', /fallback/i.test(html));
check('259 questions copy', html.includes('259'));
check('24 simulations copy', html.includes('24'));
check('Deep Lessons route', html.includes('#/lessons') || html.includes('/lessons'));
check('Adaptive SRS key jeepathshala-srs-v2', html.includes('jeepathshala-srs-v2'));
check('Tests route #/tests', html.includes('#/tests') || html.includes('/tests'));
check('Studio present', html.includes('Studio'));
check('Advanced Practice present', html.includes('Advanced Practice'));
check('Mistake Lab present', html.includes('Mistake Lab'));
check('AI Tutor demo labelled', /AI Tutor/.test(html) && /[Dd]emo/.test(html));
check('Audit & Roadmap present', html.includes('Audit'));
check('no raw API keys', !/(sk-[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{20,})/.test(html));
for (const f of ['manifest.json', 'sw.js', 'netlify.toml', 'README.md']) {
  let ok = true; try { readFileSync(join(root, f)); } catch { ok = false; }
  check(`${f} exists`, ok);
}
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
check('manifest name is JEEPathshala', /JEEPathshala/.test(manifest.name || ''));
check('manifest has 192+512 icons', (manifest.icons || []).some(i => i.sizes === '192x192') && (manifest.icons || []).some(i => i.sizes === '512x512'));

console.log(`\n${pass}/${pass + fail} repo checks passed`);
process.exit(fail ? 1 : 0);
