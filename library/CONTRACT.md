# Design Details Library: builder contract

You are building one section of a single-page "Design Details Library". Seven builders work in parallel, one per source reel. A build script later pastes every section file into `shell.html` (read it: it holds the page CSS and the shared `DD` helpers you may use). Your output is ONE file: `sections/<group>.html`. Touch no other file.

## What each detail is
For every detail in your reel, build a small live demo twice, side by side:
- **Before** = what AI ships by default: a clean, competent, *believable* screen that simply lacks the detail. Not a strawman. No deliberately ugly styling.
- **After** = the identical screen plus only that detail.
Before and after must share markup, size, colours and content; the only difference is the detail. Best practice: one render function with an `after` flag.

## Exact markup per detail (follow it to the letter)
```html
<article class="d" id="d-1a-10" data-fit="yes">
  <div class="d-side">
    <span class="d-num">10</span>
    <h3>Tactile buttons</h3>
    <p class="d-what">Buttons shrink a little while pressed, so a tap feels physical.</p>
    <p class="d-fit"><b>Yes</b> Every option in the Ice Cave number picker and every key on the Last Light keypad.</p>
  </div>
  <div class="d-main">
    <div class="d-pair">
      <div class="pane before"><span class="tag">Before</span><div class="stage ice"> … </div></div>
      <div class="pane after"><span class="tag">After</span><div class="stage ice"> … </div></div>
    </div>
    <div class="d-tools">
      <p class="d-try">Press and hold both buttons.</p>
      <!-- only for one-shot animations: --> <button type="button" class="d-play">Play both</button>
    </div>
    <pre class="d-code"><code>.btn:active { transform: scale(.96); }</code></pre>
  </div>
</article>
```
- `id` = `d-<group>-<two-digit index>` (d-1a-01 … d-1a-10), in the reel's order. `d-num` = plain index without leading zero.
- `h3`: the detail name as in the reel, sentence case.
- `d-what`: one plain sentence: what the detail does and why it feels better. ≤ 22 words.
- `data-fit` + `d-fit`: does it fit our kids' games / skill missions, and where exactly (see "Our games" below). `<b>` text must be exactly `Yes` (data-fit="yes"), `With care` (data-fit="maybe") or `Skip` (data-fit="no"), followed by ONE sentence naming the concrete screen(s) where you'd use it, or why not. Be honest: plenty of these are for shops and dashboards, not 8–12 year olds.
- `d-try`: one short instruction, e.g. "Hover, then click Options on both sides." Always present.
- `d-play`: include ONLY if the effect plays by itself (entrances, counters, staggers, loaders). Wire it with `DD.play(id, fn)`; fn must restart both panes from scratch every call (cancel running animations/timeouts first). Interactive demos (press, hover, drag, type, toggle) have no play button.
- `d-code`: the key code for the AFTER version, 1–5 lines, as the reel shows it where visible. HTML-escape it (`&lt;` `&gt;` `&amp;`). No copy button: the shell adds one.

## File layout
```html
<style>
  /* every selector starts with the article id, e.g. #d-1a-10 .btn:active { … } */
</style>
<article …>…</article>   (one per detail, in order)
<script>
{
  /* all JS for the section, wrapped in ONE block so nothing leaks */
}
</script>
```
Exactly one `<style>` at the top and one `<script>` at the bottom. `node check.mjs sections/<group>.html` (run from the `library` folder) enforces this and must print OK before you finish.

## Rules
- **Scoping:** every CSS selector starts with `#d-<group>-NN`. Keyframes are named `k<group>-…` (e.g. `@keyframes k1a-pop`). Custom properties you register with `@property` are named `--k<group>-…`. Never style `body`, `html`, `.stage`, `.pane` etc. without the article-id prefix.
- **JS:** no globals; everything inside the block. Query inside your article: `document.querySelector('#d-1a-10 .after .stage')`. Helpers in `window.DD`: `DD.both(id, (stage, isAfter, pane) => …)`, `DD.play(id, fn)`, `DD.inView(el, visible => …)`, `DD.onceInView(el, fn)`, `DD.reduced`.
- **Loops:** any `requestAnimationFrame` loop or interval must run only while its article is on screen: start/stop it with `DD.inView(article, v => …)`.
- **Canvas:** size it to `clientWidth × devicePixelRatio` and redraw from a named `ResizeObserver`. For colours read nothing from CSS vars; use literals.
- **No external anything:** no libraries, images, fetch or fonts beyond what the shell loads. Draw with HTML/CSS/SVG/canvas. Available fonts: `Nunito` (Ice Cave), `DM Sans` and `Barlow Condensed` (Last Light), `Archivo`, `JetBrains Mono`.
- **Stage:** `.stage` is 260px tall, light (#fafaf9) by default, padding-top 44px leaves room for the Before/After tag. Panes are between **270px and 460px wide** (side by side on desktop, stacked on phones). Your demo must fit and work across that whole range with no horizontal overflow. You may change the stage height for your article only (e.g. `#d-1e-03 .stage{height:320px}`), max 340px. Two optional game skins: `class="stage ice"` (Ice Cave: frost gradient, ink #092849, Nunito) and `class="stage rescue"` (Last Light: navy, white ink, DM Sans).
- **Touch + keyboard:** use pointer events so hover-ish effects also work while dragging a finger; real `<button>`s with `type="button"`; demo controls ≥ 40px tall where practical. Inputs ≥ 16px font.
- **Reduced motion:** autoplay-on-view is already skipped by the helpers under reduced motion. Effects the viewer triggers by hand may still animate (this is a motion library).
- **Content:** dress demos in our games' worlds when it's natural: ice cubes with numbers, factor pairs (24 → 1×24, 2×12, 3×8, 4×6), crystals, the guide bird, missions "Palm Ridge", "Kite Point", "Twin Steps", rope, lighthouse, crew avatars, stars, hints. When a detail is about shop/form UX with no kid analogue, translate it to the nearest kid/teacher screen (e.g. "Find your school" autocomplete, class results table, "Recently played missions"); if that would be forced, keep a neutral app screen. Short text: stages are small.
- **Quality bar:** a reviewer compares before/after side by side and should feel the difference within 2 seconds. Match the reel's behaviour and easing values where its code is visible.

## Our games (for the fit lines and content)
**Ice Cave Maths** (factors & multiples). Numbers are 3D ice cubes; a guide bird narrates with word-by-word captions; the child earns crystals; no timers, lives or penalties. Flow: title (round play button) → narration → question (ice-cube "sockets" that open a picker popover of ≤3 number options; tap-select cubes; drag labels) → Check → explanation → Try again or success (crystal pops and flies to the tray) → Next; summary, recap and finish screens; paused veil; rotate-your-phone screen. Colours: ink #092849, frost #E8FCFF, cyan #76DDFF, rim #BFF8FF, bevel #287ACA, warm gold #FFDA69, success #56E6A4, error #FF987B. Font Nunito 850/900. Today: picker options snap on press with no transition, tap-cubes and icon buttons have no press state, several fades use linear/default easing.

**Last Light Rescue** (perimeter). 3D rescue crew on coral islands at sunset; fire a rope launcher post to post, slide home to the lighthouse before the tide. Screens: boot progress bar, title, intro cutscene with Skip, mission brief card, practice, plan (chart + 3×3 keypad to type side lengths + "Load rope"), target/flight/slide HUD, fail card, tide fail, retry hint card, success stars, finale, recap cards, pause/settings dialog with switches, toasts, map. Colours: navy #09283a, #1d4b5f, white #f7fbf7, amber #ffbf47, mint #72e1cf, coral #ff755e. Fonts DM Sans + Barlow Condensed 800. Today: keypad keys already scale(.96) on press; icon buttons, switches, minimap and recap cards have no press state.

## Source material
Frames from your reel are in `D:/claude-tmp-design-details/frames/`:
- `s_<group>_*.jpg`: overview contact sheets, one frame every 3 s (the list of 10 is on screen).
- `c_<group>_*.jpg`: close-up crops of the demo card every 1.5 s, with the code chip legible. Read these to copy the exact code and to see how each before/after behaves.

## When you finish
Run the checker until OK. Reply with: the list of details built (id, name, fit), anything you could not match from the reel, and which 1–2 details were hardest to get right and what you changed to fix them (be concrete; this goes into a write-up).
