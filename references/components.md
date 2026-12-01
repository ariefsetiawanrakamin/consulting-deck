# deckkit components

`scripts/deckkit.js` wraps pptxgenjs. All positions and sizes are inches. Every text argument accepts a plain string or a language map `{ en, fr, ... }`. Every component has sensible defaults for a full-width block in the content area, so most calls need only the data and a `y`.

```js
const { createKit } = require('./deckkit');
const k = await createKit({
  theme: 'themes/forest-navy.json', // or a theme object
  assets: 'assets',                 // bg_*.jpg, logo.png, avatars
  slideNumbers: true,               // false for add-on slides imported elsewhere
  logo: 'logo.png',                 // null to hide
  title: 'Deck title', author: 'Your firm',
});
```

## Slides

| Call | Builds |
|---|---|
| `await k.cover({ tag, title, subtitle, date, parties:[{name, role}], notes })` | Cover on `bg_cover.jpg` |
| `await k.agenda({ title, items:[{title, desc}], notes })` | Numbered agenda (3–6 items) on `bg_agenda.jpg` |
| `k.divider(n, title, sub, notes)` | Section divider on `bg_divider<n>.jpg` |
| `k.content(title, msg, notes)` → slide | Content slide with header band; `msg` is the one-line conclusion |
| `await k.closing({ title, lines:[...] , notes })` | Closing slide on `bg_closing.jpg` |

## Components (call on a content slide `s`)

| Call | Use for |
|---|---|
| `statTiles(s, [{value, label, source}], {y, h, key})` | 2–5 headline numbers |
| `iconList(s, [{icon, title, body, stream}], {x, y, w, rowH, gap, key})` | Impacts, findings, questions, proof points |
| `rootCause(s, {headline, why, label, y, h})` | The one root cause or key insight |
| `streamRows(s, [{name, stream, icon, title, body}], {y, rowH})` | One row per workstream / phase / option |
| `gantt(s, {weeks:[{label,date}], lanes:[{name, stream, bars:[{start,end,label}]}], milestones:[{week,pos,label}], y, h})` | Delivery-level timeline (weeks or months as columns) |
| `scope(s, {inItems, outItems, inTitle, outTitle, h})` | In vs out, done vs slipped, option A vs B |
| `strip(s, text, {label, y, key})` | The single most important line on the slide |
| `teamPanel(s, {x, w, party, people:[{name, role, photo}], key})` | One panel per party; initials when no photo |
| `raci(s, {roles, rows:[{task, cells}], w, taskW, rowH})` | Responsibility matrix (A, R, C, I) |
| `tiers(s, [{title, body, sla}], {y, h, label, chevrons, highlight})` | Escalation path or horizons (`chevrons: true`), options or pricing (`chevrons: false`, `highlight` = recommended index) |
| `steps(s, [{date, title, body}], {y, h})` | Dated sequence with chevrons |
| `decisionCards(s, [{text, owner, date}], {x, y, w, rowH})` | Decisions needed / taken, key messages |
| `asksPanel(s, {title, items:[{text, owner}], y, h})` | What we need from whom this week |
| `chart(s, type, data, {x, y, w, h, title, ...pptxgenjs chart options})` | Native, editable bar / line / area / pie / doughnut chart |
| `source(s, text)` | Source line at the bottom left |

`stream` is 1–4 (maps to the theme's `s1`–`s4`). Card `key` is any gradient name in the theme: `deep`, `navy`, `glass`, `mint`, `accent`, `coral`, `s1`–`s4`. Text colour on each card is chosen automatically.

Icons are react-icons component names: `FiUsers`, `FiClock` (Feather, default style), or any other installed set such as `LuRocket` or `MdShield`. Browse them at react-icons.github.io/react-icons.

## Primitives (for custom layouts)

| Call | Does |
|---|---|
| `await k.card(s, x, y, w, h, key, {rx, dir:'diag'\|'h'\|'v', opacity, stroke})` | Rounded gradient rectangle |
| `k.tx(s, text, x, y, w, h, opts)` | Text box (margin 0, top-aligned, theme font and ink colour) |
| `k.label(s, text, x, y, w, h, color, opts)` | Uppercase spaced label |
| `await k.chip(s, text, x, y, w, h, key)` | Pill with uppercase text |
| `await k.iconDot(s, icon, x, y, d, key)` | Icon in a gradient circle |
| `await k.initials(s, name, x, y, d, key)` | Initials avatar |
| `await k.grad(w, h, key, opts)` | Gradient PNG data URI to place with `s.addImage` |
| `await k.icon(name, hexColor)` | Icon PNG data URI |
| `k.SH` | pptxgenjs shape types, e.g. `k.SH.DIAMOND`, `k.SH.CHEVRON` |
| `k.pres` | The underlying pptxgenjs presentation |

Finish with `await k.save('out/deck.pptx')`. It writes the file and applies the theme's `officeTheme` colours.

## pptxgenjs pitfalls (handled by the kit, but watch for them in custom code)

- No gradient fills on shapes: use `card()` / `grad()` images and keep text as real text on top, so it stays editable.
- Table `margin` is in inches (`[0.03, 0.08, 0.03, 0.08]`). Point-sized values like 6 blow tables up.
- Placeholders centre text by default: always pass `align: 'left'`.
- Body placeholders add bullets: pass `bullet: false` when filling them.
- `fit: 'shrink'` does not render in LibreOffice or Canva. Size boxes for the text instead.
- Horizontal bar charts list categories bottom-up unless `catAxisOrientation: 'maxMin'` is set (the kit sets it when `barDir: 'bar'`).
- Never reuse an options object between `addShape` / `addText` calls in custom code; pptxgenjs mutates it.
