# Consulting Deck

**Ask Claude for a deck and get one that looks like a consulting firm made it.**

This is a skill for Claude. Give Claude your meeting notes, a brief or some data, say what kind of meeting it's for, and you get back a finished PowerPoint file: clear story, clean design, and every slide editable.

It works for any client and any brand. Swap in the colours and the logo, and the same skill produces a kick-off deck on Monday and a findings readout on Friday.

![Kick-off example](docs/preview-kickoff-1.png)

---

## Who it's for

- **Consultants** who build kick-off, status and proposal decks every week
- **Product managers** who present plans, findings and decisions to stakeholders
- **Anyone** who has spent an evening nudging boxes around in PowerPoint and would rather not

## What you get

**A story, not just slides.** The skill knows how a good kick-off, proposal or steering committee deck is structured. It opens with the real problem and its root cause, keeps the solution to a slide or two, and finishes with clear decisions and next steps.

**Words that say something.** Every line has to be a fact, a decision, an owner or a date. No "unlock value", no "seamless journey". Numbers come with their source. Anything Claude doesn't know is marked *TBC* and listed for you to confirm, never made up.

**A polished look.** Photo backgrounds with gradient overlays, rounded cards, one accent colour, and one colour per workstream used the same way on every slide. If you have no photos, it generates soft abstract backgrounds instead.

**Your brand.** Each client's colours live in one small theme file. Three are included to start from.

**Files you can keep working on.** All text stays real text, so you can edit any slide in PowerPoint, Keynote, Google Slides or Canva. Speaker notes are included on every content slide.

**More than one language.** Write each line once in each language and build one deck per language.

---

## See it in action

Three example decks are included. The clients are fictional; the structure and design are what you'll get.

| | Deck | Colours | Open it |
|---|---|---|---|
| 1 | Project kick-off | Forest & Navy | [example-1-kickoff.pptx](examples/example-1-kickoff.pptx) |
| 2 | Proposal | Indigo & Coral | [example-2-proposal.pptx](examples/example-2-proposal.pptx) |
| 3 | Findings readout | Charcoal & Lime | [example-3-findings.pptx](examples/example-3-findings.pptx) |

**Kick-off.** From the challenge and its root cause, to the plan, scope and timeline.
![Kick-off example, continued](docs/preview-kickoff-2.png)

**Proposal.** What we heard, the approach, and options with a clear recommendation.
![Proposal example](docs/preview-proposal.png)

**Findings readout.** Executive summary, findings with charts, and the decisions needed.
![Findings example](docs/preview-findings.png)

**With your own photos and logo.**
![Indigo theme with photo and logo](docs/preview-indigo-theme.png)

---

## How to use it

### 1. Install the skill

**In the Claude app (web or desktop):**

1. Download **[consulting-deck.zip](https://github.com/ariefsetiawanrakamin/consulting-deck/releases/latest/download/consulting-deck.zip)** from the [latest release](https://github.com/ariefsetiawanrakamin/consulting-deck/releases/latest).
2. In Claude, go to **Customize → Skills** and upload the ZIP as it is. There's no need to unzip it.
3. Switch the skill on.

> Use the release ZIP, not the green **Code → Download ZIP** button. That button names the folder `consulting-deck-main`, and Claude only accepts a folder named `consulting-deck`.

**In Claude Code:** clone it into your skills folder.

```bash
git clone https://github.com/ariefsetiawanrakamin/consulting-deck ~/.claude/skills/consulting-deck
```

### 2. Ask for a deck

Just say what you need, for example:

> *"Make a kick-off deck for our project with Acme. Here are the meeting notes and their logo."*

> *"Turn this analysis into a findings readout for the steering committee. Use their brand colours: navy #1B2A4A and orange #F26B21."*

> *"Build a weekly status report for week 3 from these notes."*

### 3. Give Claude the right ingredients

The more of these you give, the better the deck. Claude will ask for anything important that's missing.

- **What the meeting is**: kick-off, status update, steering committee, proposal, findings, recommendation or workshop
- **Your source material**: notes, transcripts, briefs, data, an older deck
- **Who's involved**: client and partner names, and their roles
- **Brand**: colours, or an existing deck to take them from, plus a logo
- **Photos** (optional): pictures of the client's real work; their own decks are a good source
- **Language(s)** you need

### 4. Check and confirm

Claude checks every slide visually before handing the deck over. You'll get the file and a short list of things to confirm: names marked TBC, dates marked with *, and any assumptions it made.

---

## Question and Answers

**Can I edit the deck afterwards?**
Yes. Titles, text, tables and charts are all normal and editable. The rounded gradient cards are pictures behind the text, so to change a card's colour, ask Claude to rebuild with a different theme.

**Does it work with Canva or my company's template?**
Ask for "add-on slides" and Claude builds only the new slides, without slide numbers, in colours that match your deck. Then import them.

**What if I don't have photos?**
That's fine. The skill makes abstract gradient backgrounds in your colours. They look better than an off-topic stock photo.

**Will it use my brand font?**
It uses Arial by default, so the deck looks the same on every computer. Ask for your brand font if you know it's installed wherever the deck will be opened.

**Does it invent facts?**
It's built not to. Anything not in your material is marked TBC and listed for you at the end.

---

## For developers

<details>
<summary>Requirements, scripts and folder layout</summary>

### What it runs on

- Node 18+ with `pptxgenjs`, `sharp`, `react`, `react-dom`, `react-icons` (`cd scripts && npm install`)
- Python 3.9+ with `pillow`, `numpy`, `python-pptx` (`pip install -r scripts/requirements.txt`)
- LibreOffice and poppler-utils (`pdftoppm`) for the visual checks

### Build the examples yourself

```bash
cd scripts && npm install && cd ..

# Example 1: kick-off
python3 scripts/backgrounds.py bg --theme themes/forest-navy.json --out assets
node scripts/example-build.js --theme themes/forest-navy.json --assets assets --out out/example.pptx
python3 scripts/render.py out/example.pptx        # contact sheets in out/render/

# Example 2: proposal
python3 scripts/backgrounds.py bg --theme themes/indigo-coral.json --out assets-proposal
node scripts/example-proposal.js --assets assets-proposal --out out/example-proposal.pptx

# Example 3: findings readout
python3 scripts/backgrounds.py bg --theme themes/charcoal-lime.json --out assets-findings --dividers 2
node scripts/example-findings.js --assets assets-findings --out out/example-findings.pptx
```

### What's in the folder

```
SKILL.md                    the step-by-step workflow Claude follows
references/
  storylines.md             slide order for each kind of deck
  writing-rules.md          how slides should be written
  design-system.md          layout, type, colours, and how to make a theme from a brand
  components.md             reference for the building blocks
themes/                     colour themes (forest-navy, indigo-coral, charcoal-lime)
scripts/
  deckkit.js                building blocks: cards, stat tiles, timelines, RACI, charts…
  example-*.js              the three example decks
  backgrounds.py            makes backgrounds and round avatar photos
  render.py                 turns a deck into images to check it
examples/                   the three finished example decks
docs/                       images used in this README
```

The building blocks sit on top of [PptxGenJS](https://gitbrent.github.io/PptxGenJS/).

</details>
