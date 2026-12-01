'use strict';
/**
 * Example 2: a proposal / pitch deck for a FICTIONAL client (Indigo & Coral theme).
 *
 *   python3 scripts/backgrounds.py bg --theme themes/indigo-coral.json --out assets-proposal
 *   node scripts/example-proposal.js --theme themes/indigo-coral.json --assets assets-proposal --out out/example-proposal.pptx
 */
const path = require('path');
const { createKit } = require('./deckkit');

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const root = path.join(__dirname, '..');

(async () => {
  const k = await createKit({
    theme: arg('theme', path.join(root, 'themes/indigo-coral.json')),
    assets: arg('assets', 'assets'),
    title: 'Same-Week Care — Proposal',
  });
  const { M, W } = k;

  await k.cover({
    tag: 'Proposal',
    title: 'Same-Week Care',
    subtitle: 'Cut the wait for a first appointment from 19 to 7 days',
    date: '8 February 2027',
    parties: [
      { name: 'Northstar Clinics', role: 'Client · Operations' },
      { name: 'Atlas & Co.', role: 'Proposed partner' },
    ],
    notes: 'State the promise and the 12-week timeframe. Confirm who decides on the proposal and by when.',
  });

  await k.agenda({ items: [
    { title: 'What we heard', desc: 'Your goals, the numbers, and the real cause of the wait' },
    { title: 'Our approach', desc: 'Four phases, piloted in two clinics before scaling' },
    { title: 'Plan, scope & team', desc: 'Timeline, what you get, and who does the work' },
    { title: 'Options & next steps', desc: 'Three ways to start and what we need to begin' },
  ] });

  k.divider(1, 'What we heard', 'From six interviews and 12 months of booking data');

  let s = k.content('What we heard', 'Demand is steady; the wait comes from how clinician time is booked',
    'Play back the client goals in their words first, then the numbers. Ask the COO to confirm the 19-day figure.');
  await k.statTiles(s, [
    { value: '19 days', label: 'average wait for a first appointment', source: 'Booking system, 2026' },
    { value: '31%', label: 'of slots held for follow-ups 4+ weeks out', source: 'Template audit, Jan 2027' },
    { value: '14%', label: 'of booked appointments are no-shows', source: 'Booking system, 2026' },
    { value: '12', label: 'clinics, each with its own templates', source: 'Operations team' },
  ]);
  await k.iconList(s, [
    { icon: 'FiCalendar', title: 'See new patients within a week', body: 'Your target for all 12 clinics by the end of 2027.', stream: 1 },
    { icon: 'FiUserX', title: 'No extra clinicians', body: 'The budget for 2027 holds headcount flat.', stream: 2 },
    { icon: 'FiSliders', title: 'Clinic managers keep control of rotas', body: 'Changes must work inside each clinic’s own scheduling.', stream: 3 },
  ], { y: 3.36, w: W - 2 * M, rowH: 0.66, gap: 0.08 });
  await k.rootCause(s, {
    y: 5.67, h: 1.28, label: 'Real problem',
    headline: 'Templates reserve too many slots for follow-ups weeks ahead.',
    why: 'Each clinic set its templates years ago. New-patient slots fill first, while follow-up slots sit empty or end in no-shows.',
  });

  s = k.content('Why it matters now', 'Waits have doubled in a year while appointment volume stayed flat',
    'The point: this is a scheduling problem, not a capacity problem. Volume is flat; the wait doubled.');
  await k.chart(s, 'line', [{ name: 'Average wait (days)', labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [9, 9, 10, 11, 11, 13, 14, 15, 16, 17, 18, 19] }],
    { w: 7.2, h: 4.3, title: 'Average wait for a first appointment, 2026 (days)', lineSize: 3, lineDataSymbol: 'circle', lineDataSymbolSize: 7, valAxisMinVal: 0, valAxisMaxVal: 20, showValue: false });
  await k.iconList(s, [
    { icon: 'FiTrendingUp', title: 'Wait: 9 → 19 days', body: 'Up every month since March.', stream: 1 },
    { icon: 'FiActivity', title: 'Volume: flat (±3%)', body: 'About 41,000 appointments a month all year.', stream: 2 },
    { icon: 'FiPhoneOff', title: 'Lost patients: 1 in 8', body: 'Callers offered a slot 3+ weeks out book elsewhere.', stream: 3 },
  ], { x: 7.95, w: 4.88, rowH: 1.33, gap: 0.155 });
  await k.strip(s, 'Rebalancing templates, not hiring, is what brings the wait down.', { y: 6.1, h: 0.7, label: 'So what' });
  k.source(s, 'Source: Northstar booking system, Jan–Dec 2026; call-centre sample of 600 calls. Illustrative example.');

  k.divider(2, 'Our approach', 'Diagnose, redesign, pilot, then scale');

  s = k.content('Our approach', 'Four phases; we scale only after the pilot proves the wait has dropped',
    'Stress the pilot gate: Northstar decides at week 8 whether to scale, based on the pilot numbers.');
  await k.streamRows(s, [
    { name: '1 · Diagnose', stream: 1, icon: 'FiSearch', title: 'Map demand and every template, clinic by clinic', body: 'Weeks 1–3. Output: where each clinic loses new-patient capacity.' },
    { name: '2 · Redesign', stream: 2, icon: 'FiLayout', title: 'New templates and booking rules with clinic managers', body: 'Weeks 3–5. Output: templates and a no-show reminder process.' },
    { name: '3 · Pilot', stream: 3, icon: 'FiFlag', title: 'Run the new templates in two clinics', body: 'Weeks 6–8. Output: measured wait, no-shows and clinician hours.' },
    { name: '4 · Scale', stream: 4, icon: 'FiLayers', title: 'Roll out to the other ten clinics and hand over', body: 'Weeks 9–12. Output: all clinics live; Northstar team runs it.' },
  ], { rowH: 0.95, gap: 0.15 });
  await k.strip(s, 'Scale-up starts only if pilot clinics reach a wait under 10 days.', { y: 6.15, h: 0.65, label: 'Pilot gate' });

  k.divider(3, 'Plan, scope & team', 'Twelve weeks from start to all clinics live');

  s = k.content('Timeline', 'First results in week 8; all twelve clinics live by week 12');
  await k.gantt(s, {
    h: 4.35,
    weeks: Array.from({ length: 12 }, (_, i) => ({ label: `W${i + 1}`, date: i % 2 ? '' : ['1 Mar', '15 Mar', '29 Mar', '12 Apr', '26 Apr', '10 May'][i / 2] })),
    milestones: [{ week: 3, pos: 0.9, label: 'Findings' }, { week: 5, pos: 0.9, label: 'Design sign-off' }, { week: 8, pos: 0.9, label: 'Pilot gate' }, { week: 12, pos: 0.7, label: 'All live*' }],
    lanes: [
      { name: 'Diagnose', stream: 1, bars: [{ start: 1, end: 3, label: '12 clinics' }] },
      { name: 'Redesign', stream: 2, bars: [{ start: 3, end: 5, label: 'Templates' }] },
      { name: 'Pilot', stream: 3, bars: [{ start: 6, end: 8, label: '2 clinics' }] },
      { name: 'Scale', stream: 4, bars: [{ start: 9, end: 12, label: '10 clinics + handover' }] },
    ],
  });
  await k.strip(s, 'Week 8 pilot gate: Northstar decides to scale, adjust or stop, based on measured wait in the two pilot clinics.', { y: 6.1, h: 0.7, label: 'Decision point' });
  k.source(s, '* Depends on the pilot gate decision in week 8.');

  s = k.content('What you get', 'Working templates in every clinic and a team that can keep them current');
  await k.scope(s, {
    h: 4.35, inTitle: 'Included', outTitle: 'Not included',
    inItems: ['Demand and template analysis for all 12 clinics (week 3)', 'New templates and booking rules, agreed with each clinic manager (week 5)', 'Two-clinic pilot with weekly wait and no-show reports (weeks 6–8)', 'Roll-out to ten clinics and a two-day training for your scheduling team (weeks 9–12)'],
    outItems: ['Changing or replacing the booking system', 'Clinician hiring, contracts or pay', 'Call-centre staffing changes', 'Clinical pathway redesign'],
  });
  await k.strip(s, 'All changes are made inside your current booking system; no new software is needed.', { y: 6.1, label: 'Key boundary' });

  s = k.content('Team', 'A four-person team from Atlas, working with named owners at Northstar');
  const half = (W - 2 * M - 0.25) / 2;
  await k.teamPanel(s, { x: M, w: half, h: 4.5, party: 'Atlas & Co.', people: [
    { name: 'Maya Chen', role: 'Engagement partner · 2 days a week' }, { name: 'Tom Okafor', role: 'Project lead · full time' },
    { name: 'Lena Fischer', role: 'Scheduling analyst · full time' }, { name: 'Raj Patel', role: 'Change & training · from week 5' },
  ] });
  await k.teamPanel(s, { x: M + half + 0.25, w: half, h: 4.5, key: 'navy', party: 'Northstar Clinics (to confirm)', people: [
    { name: 'TBC', role: 'COO · Sponsor' }, { name: 'TBC', role: 'Head of scheduling · Day-to-day owner' },
    { name: 'TBC', role: 'Two pilot clinic managers' }, { name: 'TBC', role: 'Booking system admin · 1 day a week' },
  ] });

  s = k.content('Why Atlas', 'We have done this in 14 health systems; median wait fell by more than half');
  await k.statTiles(s, [
    { value: '14', label: 'health systems with the same approach', source: 'Atlas project records, 2021–2026' },
    { value: '−58%', label: 'median reduction in first-appointment wait', source: 'Measured 3 months after go-live' },
    { value: '9 weeks', label: 'median time to first measured result', source: 'Atlas project records' },
  ], { key: 'navy' });
  await k.iconList(s, [
    { icon: 'FiMapPin', title: 'Regional clinic network, 9 sites', body: 'First-appointment wait cut from 22 to 8 days without new hires.', stream: 1 },
    { icon: 'FiHeart', title: 'Community health trust, 15 sites', body: 'No-shows down from 16% to 9% with reminder and overbooking rules.', stream: 2 },
    { icon: 'FiUsers', title: 'Physio group, 30 sites', body: 'Scheduling team took over template updates within 6 weeks.', stream: 3 },
  ], { y: 3.45, w: W - 2 * M, rowH: 1.05, gap: 0.12 });

  k.divider(4, 'Options & next steps', 'Three ways to start');

  s = k.content('Options', 'Option 2 gives the full result with a decision point after the pilot');
  await k.tiers(s, [
    { title: 'Diagnose + pilot', body: 'Phases 1–3. Ends with measured pilot results and a scale-up plan your team can run.', sla: '$165,000 · 8 weeks' },
    { title: 'Full programme', body: 'Phases 1–4 with the pilot gate. All 12 clinics live and your team trained.', sla: '$290,000 · 12 weeks' },
    { title: 'Full + 3-month support', body: 'Option 2 plus monthly template reviews and reporting until the end of Q3.', sla: '$335,000 · 6 months' },
  ], { h: 3.6, label: 'Option', chevrons: false, highlight: 1 });
  await k.strip(s, 'We recommend Option 2: if the pilot misses its target, Northstar can stop at week 8 and pay for phases 1–3 only.', { y: 5.5, h: 0.85, label: 'Recommended' });
  k.source(s, 'Fees exclude travel and VAT. Valid for 60 days from 8 February 2027.');

  s = k.content('Next steps', 'We can start on 1 March if the proposal is approved by 19 February');
  await k.steps(s, [
    { date: '12 Feb', title: 'Questions on the proposal', body: 'Call with the COO and head of scheduling.' },
    { date: '19 Feb', title: 'Decision', body: 'Northstar chooses an option.' },
    { date: '24 Feb', title: 'Contract & data access', body: 'Booking data export and system read access.' },
    { date: '1 Mar', title: 'Start', body: 'Kick-off with clinic managers.' },
  ], { h: 2.1 });
  await k.asksPanel(s, { y: 4.0, h: 2.4, title: 'What we need from Northstar', items: [
    { text: 'Name the sponsor and the day-to-day owner', owner: 'COO' },
    { text: 'Choose the two pilot clinics', owner: 'Head of scheduling' },
    { text: 'Approve a 12-month booking data export', owner: 'IT · TBC' },
  ] });

  await k.closing({ lines: ['Maya Chen, Engagement partner', 'maya.chen@atlas.example'] });

  const out = arg('out', 'out/example-proposal.pptx');
  await k.save(out);
  console.log(out);
})().catch((e) => { console.error(e); process.exit(1); });
