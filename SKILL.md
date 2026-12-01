---
name: consulting-deck
description: Build consulting-grade, editable .pptx decks in a photo-background, gradient-card style for any client or brand. Covers kick-offs, status reports, proposals, findings readouts and workshops.
---

# Consulting Deck

Builds client-ready .pptx decks with a consistent design system: photo (or abstract) backgrounds under gradient overlays, a dark gradient header band, rounded gradient cards, chips and icon dots, one accent colour and one colour per workstream. All text stays editable in PowerPoint, Keynote, Google Slides and Canva.

The skill has three parts:
- **Story**: a storyline pattern for each deck purpose (`references/storylines.md`) and strict writing rules (`references/writing-rules.md`).
- **Look**: a theme file per client or brand (`themes/*.json`, explained in `references/design-system.md`).
- **Build**: `scripts/deckkit.js` (slide and component helpers on pptxgenjs), `scripts/backgrounds.py` (baked backgrounds and avatars) and `scripts/render.py` (visual QA). API in `references/components.md`. Three complete examples show different purposes and themes: `scripts/example-build.js` (kick-off), `scripts/example-proposal.js` (proposal) and `scripts/example-findings.js` (findings readout). The finished decks they produce are in `examples/`; to see what good looks like before building, render one with `python3 scripts/render.py examples/<file>.pptx --outdir /tmp/ref` and view the contact sheets.

## Workflow

### 1. Collect inputs

Ask only for what is missing:
1. **Purpose and audience**: kick-off, status report, steering committee, proposal, findings, recommendation, workshop, or add-on slides for an existing deck.
2. **Source material**: minutes, transcripts, briefs, data, previous decks. Read them fully; every fact on a slide must trace to them.
3. **Parties**: client and partner names and roles, and a logo (`logo.png`, transparent; a "Client × Partner" lock-up works best).
4. **Brand**: colours or an existing deck to take them from. With no brand given, use `themes/forest-navy.json`.
5. **Photos**: 5–7 images of the client's actual work, from the client's own decks first (`unzip -o client.pptx 'ppt/media/*' -d media`). With none, skip them: the kit generates abstract backgrounds.
6. **Language(s)**: one or more. Write strings as `{ en: '...', fr: '...' }` and build once per `DECK_LANG`.
7. **Destination**: presented as-is, or imported into Canva or a client template (then build only the new slides, with `slideNumbers: false`).

### 2. Write the storyline first

Pick the pattern for the purpose from `references/storylines.md` and draft each slide as a title plus a one-sentence conclusion (the header message) before building anything. Find the root cause rather than listing symptoms, and keep the solution compact. Check the draft against `references/writing-rules.md`.

### 3. Set up the theme

Copy the closest file in `themes/` and swap in the client's colours, following "Making a theme from a client's brand" in `references/design-system.md`. Keep Arial unless the user confirms a brand font is installed wherever the deck will be opened.

### 4. Bake backgrounds

```bash
python3 scripts/backgrounds.py bg --theme themes/<client>.json --out assets \
  --cover photo1.jpg --agenda photo2.jpg --content photo3.jpg --closing photo1.jpg@0,0.3,0.7,1 \
  --divider photo4.jpg photo5.jpg photo6.jpg photo2.jpg@0.4,0,1,1
```
Every role is optional: omitted ones get photo-free abstract backgrounds. Use a different photo (or crop) for every divider. Avatars: `python3 scripts/backgrounds.py avatar face.jpg assets/avatar_xx.png`, only from photos the user provides.

### 5. Build

Check the dependencies first (`node -e "require('pptxgenjs');require('sharp');require('react-icons/fi')"`, and `pip`/`npm install` from `scripts/package.json` and `scripts/requirements.txt` if needed and the network allows). Copy the closest example script to your working folder as `build.js`, point `require` at `scripts/deckkit.js`, and replace the content slide by slide with the components listed in `references/components.md`. Give every content slide speaker notes: what to say, and what to get confirmed.

```bash
node build.js --theme themes/<client>.json --assets assets --out out/deck.pptx
DECK_LANG=fr node build.js ... --out out/deck-fr.pptx
```

### 6. QA loop (always)

1. `python3 scripts/render.py out/deck.pptx`. It opens the file, flags likely text overflow, and renders PNGs plus 2×2 contact sheets to `out/render/`.
2. Look at every contact sheet. Check for text overflowing or touching card edges, overlaps, wrapped chips, big empty areas, repeated photos, low contrast, and anything misaligned with the 0.5 in margins.
3. Fix by shortening text or adjusting `y`/`h`, never by dropping fonts below 10 pt. Rebuild, then re-check only the changed slides at higher resolution: `python3 scripts/render.py out/deck.pptx --slides 4 7`.
4. Render and check each language version separately; longer languages need shorter headings.
5. Re-read every line against `references/writing-rules.md`.

### 7. Deliver

- Write each version to a fresh output folder and use a new filename for each revision. Never overwrite a file the user may have open.
- In the final message, say what the deck contains and what changed since the last version. Then list everything the user must confirm: TBC names and roles, tentative dates (marked `*`), assumed owners, and anything added that they did not ask for.
