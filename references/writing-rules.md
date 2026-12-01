# Writing rules

Consulting slides are read by busy people who act on them. Every word has to earn its place.

## Content

- Every line states a specific fact, decision, owner, number or date. If a reader cannot act on it or check it, cut it.
- Facts must trace to the source material (minutes, transcripts, briefs, data). Do not invent people, roles, numbers or dates. Mark unknowns `TBC`, show initials instead of uncertain photos, and list every TBC for the user at the end.
- Header message lines are full-sentence conclusions ("Disputes rise because prices are not checked before invoicing"), not topics ("Dispute analysis").
- Put the source under every number (in the stat tile or with `k.source()`).
- Frame the client neutrally: the root cause is a missing standard, owner, authority or decision, never a person or team's fault.
- Mark tentative dates with `*` and say so in the speaker notes.

## Style

- Plain cause and effect. No metaphors, taglines or filler: avoid "unlock", "journey", "seamless", "leverage", "robust", "holistic", "game-changer", "drive value".
- No half-sentences that repeat the first half. Bad: "Answers are discussed at Workshop 1; open items are covered in the session." Good: "Unanswered questions are asked in person at Workshop 1."
- Say who does what. Bad: "Data will be cleansed." Good: "We flag data errors; each business unit fixes its own."
- No ambiguous scope phrases. Bad: "Data cleansing at source." Good: "Fixing data errors in source systems (we flag them; owners fix them)."
- Explain limits as limits, not features. Bad: "Built on data already in the system." Good: "Uses only data already held in the ERP, read with the agreed definitions."
- Spell out acronyms the audience may not share once, e.g. "DSO (days sales outstanding)".
- Use the client's own terms for their units, systems and roles.
- Sentence case for body text; uppercase only for slide titles, labels and chips (the kit does this for you).

## Length

- Card titles: 3–8 words. Card bodies: one sentence, ideally under 15 words.
- Stat labels: under 6 words.
- If text does not fit, shorten the text. Do not shrink fonts below 10 pt.

## Multiple languages

- Write each string once as a language map: `{ en: 'Next steps', fr: 'Prochaines étapes' }`, and build each version with `DECK_LANG=<code>`.
- Some languages run 20–40% longer than English. Render each language separately and shorten its headings rather than shrinking fonts.

## Speaker notes

Every content slide gets notes: (1) what to say in two or three sentences, and (2) what to get confirmed or decided in the room.

## Final check before delivery

Re-read every line against these rules. Then give the user a short list of everything they must confirm: TBC names and roles, tentative dates, assumed owners, and anything you added that they did not ask for.
