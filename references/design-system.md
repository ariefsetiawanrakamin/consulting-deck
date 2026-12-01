# Design system

## The look

- Cover, agenda, dividers and closing: a full-bleed photo under a dark gradient overlay that is strongest on the left, where the text sits. Without photos, a soft abstract gradient is used instead.
- Content slides: a blurred photo (or soft abstract shapes) under a pale wash, a dark gradient header band with the title and a one-line message, and an optional logo at the top right.
- Rounded gradient cards, chips and icon dots instead of plain white boxes and thin lines.
- One accent colour for numbers, milestones, chevrons and emphasis.
- One colour per workstream (`s1`–`s4`), used the same way on every slide: label cards, Gantt bars, icon dots.

Never: plain white slide backgrounds, plain white boxes, thin divider lines, more than one accent colour, decorative clip-art.

## Canvas and grid

- `LAYOUT_WIDE` 13.333 × 7.5 in. Margins 0.5 in.
- Header band 0 to 1.28 in. Content area y 1.5 to 7.0 in. Source line and slide number at y 7.08 in.
- Gaps: 0.25 in between columns, 0.08–0.2 in between stacked cards.
- Corner radius 0.12 in on cards. Pills and chips are fully rounded (radius = height / 2).

## Type

- One font everywhere (theme `font`, Arial by default: safe on any presenter machine and in Canva). A brand font only works if it is installed wherever the deck is opened, so keep Arial unless the user confirms otherwise.
- Scale: cover title 46 pt, divider number 80 pt, divider title 44 pt, slide title 24 pt bold uppercase, header message 13.5 pt, stat numbers 36 pt, card titles 12.5–14 pt bold, body 10.5–12 pt, labels and chips 9.5–11.5 pt bold uppercase with letter spacing.
- Minimum 10 pt for anything the audience must read (8.5–9 pt only for sources and dates).

## Theme file

A theme is a JSON file. Two examples are in `themes/`. Fields:

| Field | Meaning |
|---|---|
| `font` | Font for all text |
| `text.ink` / `text.muted` | Main and secondary text on light cards and backgrounds |
| `text.onDark` / `onDarkSoft` / `onDarkAlt` | Text on dark cards and backgrounds: main, secondary, tertiary |
| `text.accent` | Accent colour for big numbers and highlights on dark surfaces |
| `text.onAccent` | Text on accent-coloured cards and chips |
| `overlay.dark` | Two colours for the dark photo overlay (left → right) |
| `overlay.wash` | Two pale colours for the content-slide wash |
| `gradients.band` | Header band |
| `gradients.deep`, `navy` | Dark cards and panels |
| `gradients.s1`–`s4` | Workstream colours (one per workstream) |
| `gradients.accent` | Accent cards, chips, strips |
| `gradients.glass`, `mint` | Light cards |
| `gradients.coral` | "Not in scope" / negative cards |
| `strokes.glass`, `strokes.coral` | Hairline outline for light cards |
| `status.good` / `bad` | Check and cross icons, R cells in RACI |
| `status.neutralFill` / `quietFill` | C and I cells in RACI |
| `officeTheme` | The PowerPoint theme colours written into the file, so recoloured shapes and charts match |

## Making a theme from a client's brand

1. Get the brand's primary, secondary and accent colours (brand guide, website, or the client's own deck: `unzip -p deck.pptx ppt/theme/theme1.xml`).
2. Dark surfaces (`band`, `deep`, `navy`, `overlay.dark`): use the darkest brand colour, darkened to roughly 15–25% lightness, so white text has at least 7:1 contrast.
3. Accent: the brand's warmest or brightest colour. Check it against the dark surfaces (contrast ≥ 4.5:1 for 36 pt numbers) and pick `onAccent` (usually the darkest ink) for text on it.
4. Workstreams `s1`–`s4`: brand colours at mid lightness, each fading to a darker version of itself. Make sure they can be told apart in greyscale.
5. Light surfaces (`glass`, `mint`, `overlay.wash`): white to a 3–6% tint of the primary colour.
6. Keep `coral` and `status` close to the defaults unless the brand's red or green clashes.
7. Build the example deck with the new theme and look at the contact sheet before using it for real content.

## Photos

- Take photos from the client's own material first (`unzip -o client.pptx 'ppt/media/*' -d client_media`), then the user's library. Pick 5–7 that show the client's actual work: people at work, sites, products, operations.
- Never use photos of public figures from the web, and never use stock photos with visible brand logos.
- Use a different photo for each divider. To get a second look from the same photo, crop a different region (`photo.jpg@0.2,0,1,0.8`).
- No photos available: skip them and the kit uses abstract gradient backgrounds. That is better than an off-topic stock photo.
- Avatars: `python3 scripts/backgrounds.py avatar face.jpg assets/avatar_name.png`, only with photos the user provides. Otherwise, initials circles.

## Logo

Put `logo.png` (transparent background) in the assets folder. A combined "Client × Partner" lock-up on a white pill reads best on the dark band. It is scaled to fit 2.1 × 0.68 in on content slides and placed on the cover and closing slides.
