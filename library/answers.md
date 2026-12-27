# Week 6: Design Details Library, tracker answers

## 1. Hosted link to the library

https://claude.ai/artifact/MFc69T3greqUFmyR7kNhNP

One page, 69 details from the seven reels. Each detail has a live Before (AI default) and After (with the detail) you can press, drag or replay, the key code with a Copy button, and one line on whether it fits our kids' games and where. A filter at the top shows only Fits / With care / Skip.

## 2. The 3 details that would make the biggest difference, and where

1. **Tactile buttons + strong ease-out.** A child taps answers dozens of times per mission. When the button gives way under the finger, they know the tap landed and stop double-tapping. Screens: the Ice Cave number picker and tap-cubes, the Last Light keypad, and the Check, Next and Fire buttons.
2. **Origin-aware popovers.** When the number picker grows out of the ice cube that was tapped, the child can see which blank they are filling. A popup that fades in from the middle breaks that link. Screens: the Ice Cave socket picker, and the Last Light hint and side cards.
3. **Number odometer + badge pop.** Rewards should feel earned. Digits that roll up to the new total, and a badge that pops in, turn a crystal or a star into a moment instead of a number that quietly changes. Screens: the Ice Cave crystal tray, Last Light success stars, and the end-of-mission recap totals.

## 3. The prompt for the "after" version, and did AI add details by itself?

I used the same short prompt for every detail:

```
Build two versions of this [component] for a kids' maths game screen.
BEFORE: what you would ship by default.
AFTER: identical, plus one detail: [detail name].
It should feel like [one sentence, e.g. "the button gives way under the finger"].
Key code: [e.g. .btn:active { transform: scale(.96) }].
Change nothing else. Use real buttons with 44px targets, pointer events so it works with touch, and respect prefers-reduced-motion.
```

Did it add any details by itself? No. The AI's default version never had any of these 69 details. Buttons had no press feedback, motion used plain `ease`, popups grew from their centre, and numbers wobbled as they changed. Every After only appeared once I named the detail, described how it should feel and gave the key line of code. The AI did add good basics when the prompt asked (focus rings, 44px tap targets, reduced-motion support), but not the polish itself. Naming the feeling ("gives way under the finger") worked better than naming the property alone.

## 4. The code behind tactile buttons and strong ease-out

```css
.btn        { transition: transform .4s cubic-bezier(.22, 1, .36, 1); }
.btn:active { transform: scale(.96); transition-duration: .1s; }
```

**Tactile buttons.** Two properties changed:

- **`transform: scale(.96)` while pressed (`:active`).** I used `transform` rather than width, height or padding because it doesn't change the layout. Nothing around the button moves, and the browser can animate it smoothly on the GPU. 4% smaller is felt more than seen. At .90 it looks like a glitch.
- **`transition-duration: .1s` on `:active`, `.4s` on the base rule.** The duration on the pressed state controls the press, so the button follows the finger almost instantly. The base duration controls the release, so the button springs back more slowly. On phones I also added `touch-action: manipulation` (no double-tap-zoom delay) and `-webkit-tap-highlight-color: transparent` (no grey flash), so the scale is the only feedback.

**Strong ease-out.** One property changed: the timing function, from the default `ease` (or `linear`) to `cubic-bezier(.22, 1, .36, 1)`.

- The first control point `(.22, 1)` makes the curve shoot up straight away, and the second `(.36, 1)` makes it settle slowly into place.
- In a 400ms move, after 40ms it is already 40% of the way (default `ease`: 9%). After 100ms it is 76% there (`ease`: 41%).
- The total time is the same, but the thing reacts the moment you tap, so it feels faster.
- The "Why strong ease-out feels faster" race at the bottom of the page shows the three curves side by side.

## 5. Hardest detail to get right with AI, and the fix

**Tabular numbers** (every digit the same width, so a ticking timer doesn't wobble).

- **What went wrong.** The AI wrote the right CSS, `font-variant-numeric: tabular-nums`, but the After timer still wobbled exactly like the Before. It looked correct in the code and the AI reported it as done. There were two hidden causes:
  1. The font (DM Sans from Google Fonts) ignores the tabular-digit feature, so the property silently did nothing.
  2. A later `font:` shorthand on the same element reset `font-variant-numeric` back to normal.
- **The fix.** I stopped trusting the code and measured it in the browser:
  1. I measured the width of the timer on every tick. The Before had 17 different widths, and the "fixed" After kept changing width too.
  2. I tested which of our fonts actually support tabular digits: Barlow Condensed, Inter, Manrope and Figtree do; DM Sans does not; Nunito's digits are always the same width anyway.
  3. I switched the digits to Barlow Condensed and set the property on the digit elements after the shorthand. The After now stays at exactly 150.4px on every tick.
- **Lesson.** AI checks that the code is right, not that the pixels are. For any detail you can measure, ask the AI to measure it in the browser.

Runner-up: **velocity tilt** (the value bubble on a slider leans as you drag).

- **What went wrong.** The bubble is centred with a transform, so writing the tilt into `transform` as well wiped out the centring, and it swung around the wrong point.
- **The fix.** Keep the centring in the separate `translate` property, put the tilt in `rotate`, and set `transform-origin` to the bubble's bottom tip. Now it pivots on the slider knob.
