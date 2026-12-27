// Assembles shell.html + sections/*.html into one self-contained index.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const groups = [
  { id: '1a', title: '10 niche design hacks', kind: 'Visual polish', short: 'Polish' },
  { id: '1b', title: '10 tips for better UX/UI, part one', kind: 'UX patterns', short: 'UX 1' },
  { id: '1d', title: '10 tips for better UX/UI, part two', kind: 'UX patterns', short: 'UX 2' },
  { id: '1e', title: '10 transitions that make it feel expensive', kind: 'Transitions', short: 'Motion 1' },
  { id: '1ff', title: '10 high-craft transitions, part one', kind: 'Transitions', short: 'Motion 2' },
  { id: '1g', title: '10 high-craft transitions, part two', kind: 'Transitions', short: 'Motion 3' },
  { id: '1c', title: '9 niche website effects', kind: 'Hero effects', short: 'Effects' },
];

let shell = fs.readFileSync(path.join(dir, 'shell.html'), 'utf8');
let body = '';
groups.forEach((g, i) => {
  const f = path.join(dir, 'sections', g.id + '.html');
  const sec = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : `<p class="todo">Section ${g.id} not built yet.</p>`;
  const n = (sec.match(/<article class="d"/g) || []).length;
  body += `
<section class="grp sh-band" id="g-${g.id}" aria-labelledby="h-${g.id}">
  <header class="grp-head">
    <span class="grp-num">${i + 1}</span>
    <div>
      <p class="grp-kind">${g.kind} · reel ${g.id} · ${n} details</p>
      <h2 class="sh-h" id="h-${g.id}">${g.title}</h2>
    </div>
  </header>
  <div class="grp-list">
${sec}
  </div>
</section>`;
});
const nav = groups.map(g => `<a href="#g-${g.id}">${g.short}</a>`).join('');
const count = re => (body.match(re) || []).length;
const N = { ALL: count(/<article class="d"/g), YES: count(/data-fit="yes"/g), MAYBE: count(/data-fit="maybe"/g), NO: count(/data-fit="no"/g) };
shell = shell.replace('<!--NAV-->', () => nav).replace('<!--SECTIONS-->', () => body).replace(/<!--N-(ALL|YES|MAYBE|NO)-->/g, (_, k) => N[k]);
console.log('fit counts', N);
fs.writeFileSync(path.join(dir, 'index.html'), shell);
console.log('index.html written,', (shell.length / 1024).toFixed(0), 'KB,', (shell.match(/<article class="d"/g) || []).length, 'details');
