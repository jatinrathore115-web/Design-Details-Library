// Usage: node check.mjs sections/1a.html
// Checks a section file against the library contract: syntax of every <script>, article ids, scoped CSS, required parts.
import fs from 'node:fs';
import vm from 'node:vm';

const file = process.argv[2];
const src = fs.readFileSync(file, 'utf8');
const group = file.match(/([0-9a-z]+)\.html$/)[1];
const problems = [];

// 1. Scripts parse
const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((code, i) => {
  try { new vm.Script(code, { filename: `${file}#script${i}` }); }
  catch (e) { problems.push(`script ${i}: ${e.message}`); }
  if (!/^\s*\{/.test(code) || !/\}\s*$/.test(code)) problems.push(`script ${i}: must be wrapped in { ... } block`);
});
if (scripts.length !== 1) problems.push(`expected exactly 1 <script>, found ${scripts.length}`);

// 2. Articles
const arts = [...src.matchAll(/<article class="d" id="(d-[^"]+)" data-fit="(yes|maybe|no)">/g)];
if (!arts.length) problems.push('no <article class="d" id="d-..." data-fit="yes|maybe|no"> found');
const ids = arts.map(a => a[1]);
ids.forEach(id => { if (!id.startsWith(`d-${group}-`)) problems.push(`article id ${id} should start with d-${group}-`); });
const blocks = src.split(/<article class="d"/).slice(1);
blocks.forEach((b, i) => {
  const id = ids[i] || `#${i}`;
  for (const need of ['class="d-num"', '<h3>', 'class="d-what"', 'class="pane before"', 'class="pane after"', 'class="stage', 'class="d-code"', 'class="d-fit"', 'class="d-try"', 'class="d-tools"']) {
    if (!b.includes(need)) problems.push(`${id}: missing ${need}`);
  }
});

// 3. CSS scoping: every selector inside <style> must start with #d-<group>- or be inside @keyframes / @media wrappers
const styles = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const noComments = styles.replace(/\/\*[\s\S]*?\*\//g, '');
let depth = 0, buf = '', inKeyframes = false, kfDepth = 0;
for (const ch of noComments) {
  if (ch === '{') {
    const sel = buf.trim();
    if (sel.startsWith('@keyframes')) { inKeyframes = true; kfDepth = depth; if (!new RegExp(`@keyframes\\s+k${group}-`).test(sel)) problems.push(`keyframes must be named k${group}-...: ${sel}`); }
    else if (!sel.startsWith('@') && !inKeyframes) {
      const parts = []; let lvl = 0, cur = '';
      for (const c of sel) { if (c === '(') lvl++; if (c === ')') lvl--; if (c === ',' && !lvl) { parts.push(cur); cur = ''; } else cur += c; }
      parts.push(cur);
      parts.forEach(s => { if (!s.trim().startsWith(`#d-${group}-`)) problems.push(`unscoped selector: ${s.trim().slice(0, 80)}`); });
    }
    depth++; buf = '';
  } else if (ch === '}') {
    depth--; buf = '';
    if (inKeyframes && depth === kfDepth) inKeyframes = false;
  } else if (ch === ';' && depth > 0) { buf = ''; }
  else buf += ch;
}

// 4. No external resources
if (/(src|href)="https?:/.test(src)) problems.push('external src/href found; everything must be inline');

console.log(`${file}: ${ids.length} articles`);
if (problems.length) { console.log(problems.map(p => ' - ' + p).join('\n')); process.exit(1); }
console.log(' OK');
