'use strict';
/**
 * Example 3: a diagnostic findings readout for a FICTIONAL client (Charcoal & Lime theme).
 *
 *   python3 scripts/backgrounds.py bg --theme themes/charcoal-lime.json --out assets-findings --dividers 2
 *   node scripts/example-findings.js --theme themes/charcoal-lime.json --assets assets-findings --out out/example-findings.pptx
 */
const path = require('path');
const { createKit } = require('./deckkit');

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const root = path.join(__dirname, '..');

(async () => {
  const k = await createKit({
    theme: arg('theme', path.join(root, 'themes/charcoal-lime.json')),
    assets: arg('assets', 'assets'),
    title: 'Inventory Accuracy Diagnostic — Findings',
  });
  const { M, W } = k;
  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  await k.cover({
    tag: 'Findings readout',
    title: 'Inventory Accuracy Diagnostic',
    subtitle: 'Why the system shows stock that is not on the shelf',
    date: '15 March 2027',
    parties: [
      { name: 'Pinewood Grocers', role: 'Client · Supply chain & Stores' },
      { name: 'Kestrel Partners', role: 'Diagnostic team' },
    ],
    notes: 'Purpose of today: agree the findings and choose which recommendations start in April.',
  });

  let s = k.content('Executive summary', 'Most stock errors start at goods receiving, and nobody owns fixing them',
    'Read the four findings, then the recommendation. Ask the room whether any finding is a surprise.');
  await k.decisionCards(s, [
    { text: 'Only 71% of stock records match the shelf; small stores are worst at 61%.', owner: 'Finding 1 · slide 5' },
    { text: '41% of errors start at goods receiving, mostly from short deliveries booked as full.', owner: 'Finding 2 · slide 6' },
    { text: 'Every 1-point fall in record accuracy costs about 0.4 points of on-shelf availability.', owner: 'Finding 3 · slide 7' },
    { text: 'No role owns record accuracy; stores, DCs and finance each fix errors their own way.', owner: 'Root cause · slide 8' },
  ], { w: W - 2 * M, rowH: 0.92, gap: 0.12 });
  await k.strip(s, 'Start with receiving checks in 40 small stores in April; expected result: 90% record accuracy by Q4.', { y: 6.1, h: 0.7, label: 'Recommendation' });

  s = k.content('How we did it', 'Nine weeks of data, counts and interviews across all store formats');
  await k.statTiles(s, [
    { value: '38', label: 'stores counted, all 4 formats', source: 'Physical counts, Jan–Feb 2027' },
    { value: '1.2M', label: 'SKU-location records compared', source: 'Stock system vs. counts' },
    { value: '46', label: 'interviews: stores, DCs, finance', source: 'Kestrel interview log' },
    { value: '9 wks', label: 'of sales and delivery data', source: 'POS and receiving systems' },
  ], { key: 'navy' });
  await k.steps(s, [
    { date: 'Weeks 1–2', title: 'Data pull', body: 'Stock, sales and receiving data for all stores.' },
    { date: 'Weeks 3–5', title: 'Store counts', body: 'Full counts in 38 stores, matched to records.' },
    { date: 'Weeks 4–7', title: 'Interviews', body: 'Store, DC and finance teams on how errors are fixed.' },
    { date: 'Weeks 8–9', title: 'Root-cause sessions', body: 'Two workshops to trace errors to their source.' },
  ], { y: 3.55, h: 2.3 });
  k.source(s, 'Illustrative example; all figures fictional.');

  k.divider(1, 'Findings', 'What the counts, data and interviews show');

  s = k.content('Finding 1: record accuracy', 'Only 71% of stock records match the shelf, and small stores are worst',
    'Accuracy = share of SKU-locations where the system count matches the physical count within ±1 unit.');
  await k.chart(s, 'bar', [{ name: 'Record accuracy', labels: ['Hypermarket', 'Supermarket', 'Express', 'Online DC'], values: [78, 73, 61, 88] }],
    { w: 7.2, h: 4.3, title: 'Record accuracy by format (% of SKU-locations)', barDir: 'col', showValue: true, dataLabelFormatCode: '0"%"', valAxisHidden: true, valAxisMaxVal: 100, valAxisMinVal: 0, valGridLine: { style: 'none' } });
  await k.iconList(s, [
    { icon: 'FiShoppingBag', title: 'Express stores: 61%', body: 'Smallest back rooms and the most deliveries per week.', stream: 1 },
    { icon: 'FiBox', title: 'Hypermarkets: 78%', body: 'Dedicated receiving staff on every shift.', stream: 2 },
    { icon: 'FiTarget', title: 'Industry benchmark: 90%+', body: 'For grocers with scanned receiving.', stream: 3 },
  ], { x: 7.95, w: 4.88, rowH: 1.33, gap: 0.155 });
  await k.strip(s, 'The 210 Express stores pull the average down most; that is where to start.', { y: 6.1, h: 0.7, label: 'So what' });

  s = k.content('Finding 2: where errors start', 'Two in five errors start at goods receiving');
  await k.chart(s, 'doughnut', [{ name: 'Share of errors', labels: ['Receiving 41%', 'Unrecorded waste 24%', 'Store transfers 17%', 'Theft 11%', 'Other 7%'], values: [41, 24, 17, 11, 7] }],
    { w: 6.2, h: 5.2, title: 'Root source of stock errors (% of errors traced)', holeSize: 58, showPercent: false, showValue: false, legendPos: 'r', legendFontSize: 11 });
  await k.iconList(s, [
    { icon: 'FiTruck', title: 'Short deliveries booked as full', body: 'Receivers accept the delivery note without counting cases when the queue is long.', stream: 1 },
    { icon: 'FiTrash2', title: 'Waste thrown away, not scanned', body: 'Damaged and expired items leave the shelf but stay in the system.', stream: 2 },
    { icon: 'FiRepeat', title: 'Transfers sent but not received', body: 'Stock moved between stores is booked out once and never booked in.', stream: 3 },
  ], { x: 6.95, w: 5.88, rowH: 1.6, gap: 0.2 });

  s = k.content('Finding 3: the cost on the shelf', 'When records drift, replenishment stops and shelves go empty');
  await k.chart(s, 'line', [
    { name: 'Record accuracy', labels: months, values: [76, 75, 72, 70, 71, 71] },
    { name: 'On-shelf availability', labels: months, values: [95.1, 94.8, 93.6, 92.9, 93.2, 93.1] },
  ], { w: 7.2, h: 5.2, title: 'Record accuracy vs. on-shelf availability (%)', lineSize: 3, lineDataSymbol: 'circle', lineDataSymbolSize: 7, valAxisMinVal: 60, valAxisMaxVal: 100 });
  await k.iconList(s, [
    { icon: 'FiAlertCircle', title: 'Phantom stock blocks reorders', body: 'The system thinks stock is there, so it does not order more.', stream: 1 },
    { icon: 'FiDollarSign', title: '$3.8M a year in lost sales', body: 'From empty shelves on items the system shows in stock.', stream: 2 },
    { icon: 'FiClock', title: '11 hours a week per store', body: 'Staff time spent on ad-hoc counts to find missing stock.', stream: 3 },
  ], { x: 7.95, w: 4.88, rowH: 1.6, gap: 0.2 });
  k.source(s, 'Source: stock system and shelf audits, Oct 2026–Mar 2027. Lost-sales estimate uses average weekly sales of affected SKUs.');

  s = k.content('Root cause', 'Errors are found by many teams but fixed by none of them',
    'Frame neutrally: each team acts sensibly on its own; the gap is that no one owns the number end to end.');
  await k.rootCause(s, {
    y: 1.6, h: 1.45,
    headline: 'No role owns record accuracy from delivery to shelf.',
    why: 'Stores, distribution centres and finance each find errors, but each corrects them in its own system and none reports accuracy as a measure.',
  });
  await k.streamRows(s, [
    { name: 'Stores', stream: 1, icon: 'FiShoppingCart', title: 'Fix stock when a shelf is empty, not when a delivery is short', body: 'Corrections are made weeks later, after the lost sales.' },
    { name: 'Distribution', stream: 2, icon: 'FiTruck', title: 'Measure on-time delivery, not delivery accuracy', body: 'Short deliveries are not tracked by store or by supplier.' },
    { name: 'Finance', stream: 3, icon: 'FiFileText', title: 'Write off the gap once a year at stocktake', body: 'The loss is recorded, but the cause is not traced.' },
  ], { y: 3.3, rowH: 1.0, gap: 0.15 });

  k.divider(2, 'Recommendations', 'Start small, measure, then scale');

  s = k.content('Recommendations', 'Fix receiving first; it removes the largest share of errors fastest',
    'Ask for approval of the "Now" horizon today; "Next" and "Later" are decided at the June steering group.');
  await k.tiers(s, [
    { title: 'Scan-to-receive in 40 Express stores', body: 'Count cases against the delivery note before accepting. Name a receiving lead per store.', sla: 'Now · Apr–May' },
    { title: 'Waste and transfer scanning in all stores', body: 'Scan items out when binned or transferred, using the handhelds stores already have.', sla: 'Next · Jun–Aug' },
    { title: 'Accuracy owner and weekly KPI', body: 'One owner in supply chain; accuracy reported by store each week next to sales.', sla: 'Later · Sep–Dec' },
  ], { h: 2.9, label: 'Horizon' });
  await k.statTiles(s, [
    { value: '71% → 90%', label: 'record accuracy by Q4 2027', source: 'Based on receiving pilots at peers' },
    { value: '+1.8 pts', label: 'on-shelf availability', source: 'At 0.4 pts per accuracy point, capped' },
    { value: '$2.6M', label: 'lost sales recovered per year', source: '68% of the $3.8M gap' },
  ], { y: 4.85, h: 1.65 });

  s = k.content('Roadmap', 'First measured results in May; all stores by August');
  await k.gantt(s, {
    h: 4.3,
    weeks: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => ({ label: m, date: '2027' })),
    milestones: [{ week: 2, pos: 0.6, label: 'Pilot results' }, { week: 3, pos: 0.75, label: 'Steering decision' }, { week: 5, pos: 0.9, label: 'All stores live*' }, { week: 9, pos: 0.6, label: '90% target' }],
    lanes: [
      { name: 'Receiving', stream: 1, bars: [{ start: 1, end: 2, label: '40 Express' }, { start: 3, end: 5, label: 'All stores' }] },
      { name: 'Waste & transfers', stream: 2, bars: [{ start: 3, end: 5, label: 'Scan out' }] },
      { name: 'Supplier counts', stream: 4, bars: [{ start: 3, end: 6, label: 'Top 50 suppliers' }] },
      { name: 'Ownership & KPI', stream: 3, bars: [{ start: 6, end: 9, label: 'Owner + weekly KPI' }] },
    ],
  });
  await k.strip(s, 'Express pilot stores reach 85% record accuracy by the end of May.', { y: 6.1, h: 0.65, label: 'Pilot target' });

  s = k.content('Decisions needed today', 'Three decisions start the April pilot on time',
    'Get a yes or no on each decision in the room; record owner and date. If any is deferred, the pilot start moves with it.');
  await k.decisionCards(s, [
    { text: 'Approve the Express receiving pilot in 40 stores', owner: 'COO', date: 'Today' },
    { text: 'Name a temporary accuracy owner until the role is created', owner: 'Supply chain director', date: '22 Mar' },
    { text: 'Tell suppliers that deliveries will be counted at the door', owner: 'Procurement director', date: '22 Mar' },
  ], { w: 6.0, rowH: 1.1, gap: 0.15 });
  await k.asksPanel(s, { x: M + 6.33, y: 1.6, w: 6.0, h: 3.6, title: 'What we need for the pilot', items: [
    { text: 'List of 40 pilot stores', owner: 'Retail ops' },
    { text: 'Handheld scanner check', owner: 'IT · TBC' },
    { text: 'Receiving lead per store', owner: 'Store managers' },
    { text: 'Supplier notice text', owner: 'Procurement' },
  ] });
  await k.strip(s, 'If all three are approved today, pilot stores start scanning deliveries on 5 April.', { y: 5.5, h: 0.75, label: 'Start date' });

  await k.closing({ title: 'Questions', lines: ['Findings pack and data: Kestrel Partners', 'diagnostic@kestrel.example'] });

  const out = arg('out', 'out/example-findings.pptx');
  await k.save(out);
  console.log(out);
})().catch((e) => { console.error(e); process.exit(1); });
