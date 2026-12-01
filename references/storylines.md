# Storylines by deck purpose

Pick the pattern that matches the meeting, then cut every slide the audience does not need. Each line gives the slide and the deckkit component(s) that build it.

General rules for all patterns:
- Lead with the answer. The header message line (the `msg` in `k.content(title, msg)`) states the conclusion the slide proves, not the topic.
- Find the root cause; do not stop at symptoms. Frame it neutrally: a missing standard, owner or decision, not anyone's fault.
- One slide per idea. If two slides make the same point, merge them.
- Dividers only when the deck has 3+ sections and 10+ slides.
- Speaker notes on every content slide: what to say, and what to get confirmed in the room.

## Kick-off (new engagement or project)

1. Cover: program name, one-line promise, meeting-type tag, date, parties with roles. `cover`
2. Agenda: 4 sections. `agenda`
3. Divider 01 Context & challenge. `divider`
4. Client's own strategy or goal this project serves (phases with a "now" chip, pillars, one bold line linking it to this project). `streamRows` or `steps` + `chip` + `strip`
5. The challenge: 3–4 numbers, 3 impacts, then the root cause. `statTiles` + `iconList` + `rootCause`
6. Divider 02 Solution, scope & timeline.
7. Solution on one slide: per workstream what it delivers, plus a delivery-level timeline with 3–4 milestones. Mark tentative dates with `*`. `streamRows` + `gantt`
8. Scope: in this phase vs not in this phase, plus the one boundary that matters most. `scope` + `strip`
9. Divider 03 Team & governance.
10. Team: one panel per party. `teamPanel`
11. Governance: RACI and escalation tiers with response times. `raci` + `tiers`
12. Divider 04 Next steps.
13. Road to the next milestone: 4–5 dated steps, then "What we need this week" with owners. `steps` + `asksPanel`
14. Closing. `closing`

Leave out unless asked: risk registers, detailed work plans, fees, internal remarks, future-phase org charts.

## Weekly / bi-weekly status report

1. Cover (tag: "Weekly report · Week N").
2. Status at a glance: overall RAG per workstream and 3–4 progress numbers. `statTiles` + `streamRows` (put RAG in the title, e.g. "Billing check · On track")
3. Done this week vs planned this week. `scope` with titles "Done" / "Slipped", or `iconList` ×2
4. Timeline with a "today" milestone and any moved dates marked. `gantt`
5. Issues and risks that need help, each with owner and date. `iconList` or `decisionCards`
6. Questions & decision log: questions raised (asker, answer or due date) on the left, decisions on the right with owner and date. `iconList` + `decisionCards`. Keep this slide at the end of every weekly so the log carries forward.
7. Next week and asks. `steps` + `asksPanel`

## Steering committee

1. Cover.
2. The decisions we need today, up front. `decisionCards`
3. Progress vs plan in one slide. `statTiles` + `gantt`
4. One slide per decision: the options, the recommendation, cost/impact of each. `chart`, `scope` (as option A vs B), `strip` for the recommendation
5. Risks that need steering action only. `iconList`
6. Decisions recap with owners and dates. `decisionCards`

## Proposal / pitch

1. Cover (tag: "Proposal").
2. What we heard: the client's goal and situation in their words. `iconList` or `statTiles`
3. The real problem: root cause and why it matters now. `rootCause` + `statTiles`
4. Our approach: phases or workstreams and what each produces. `streamRows` or `steps`
5. Timeline. `gantt`
6. What you get: deliverables, in and out of scope. `scope`
7. Team: who will do the work. `teamPanel`
8. Why us: 3 proof points with specifics (similar client, result, number). `iconList`
9. Commercials, only if asked: options as cards with what is included. `scope` / `tiers`
10. Next steps to start. `steps` + `asksPanel`

## Diagnostic / findings readout

1. Cover.
2. Executive summary: the 3–5 findings as full sentences. `iconList` or `decisionCards`
3. Method: what was looked at (interviews, data, systems) with counts. `statTiles`
4. One slide per finding: the claim in the header message, the evidence (chart or numbers) and the "so what". `chart` + `iconList` + `strip`
5. Root cause across findings. `rootCause`
6. Recommendations, prioritised (impact vs effort or by phase). `streamRows` / `tiers`
7. Next steps. `steps`

## Final recommendation / close-out

1. Cover.
2. The answer in one slide: recommendation, expected result, what it takes. `statTiles` + `strip`
3. What changed during the engagement (before vs after numbers). `chart` / `statTiles`
4. What was delivered vs what was planned. `scope`
5. Roadmap after handover with owners. `gantt` + `raci`
6. Open items and who owns them. `asksPanel`

## Workshop

1. Cover (tag: "Workshop N").
2. Objectives and the decisions we will leave with. `decisionCards`
3. Agenda with timings. `agenda` (put times in `desc`)
4. Pre-read recap: what we already know. `statTiles` + `iconList`
5. One slide per exercise or question: the question, the options or the template to fill. `scope`, `streamRows`, `steps`
6. Questionnaire / assessment brief if used: the questions as cards with tags, the key principle, how it works in 3–4 steps. `iconList` + `strip` + `steps`
7. Wrap-up: decisions taken and actions with owners. `decisionCards` + `asksPanel`

## Add-on slides for an existing deck (e.g. Canva or a client template)

Build only the new slides as their own .pptx, create the kit with `slideNumbers: false`, and match the host deck's colours by writing a theme for it (see design-system.md). Text stays editable after import.
