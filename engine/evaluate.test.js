'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { evaluate } = require('./evaluate');
const dir = path.join(__dirname, '../pathways');
const load = id => JSON.parse(fs.readFileSync(path.join(dir, id + '.json')));
const ns = load('ca-ns'), on = load('ca-on');
const nurse = { licensedInCanada: false, educationCountry: 'IN', practisingIn: ['IN'], nsJobOffer: false, yearsSinceLastPractice: 0 };
const NOW = '2026-12-25';

test('NS: India-licensed nurse without an offer is told the route is closed until May 4, 2027', () => {
  const r = evaluate(ns, nurse, NOW);
  assert.equal(r.status, 'closed'); assert.equal(r.opens, '2027-05-04'); assert.equal(r.route, 'standard');
});
test('NS: the same nurse with an offer can apply now, without NNAS', () => {
  const r = evaluate(ns, { ...nurse, nsJobOffer: true }, NOW);
  assert.equal(r.status, 'open'); assert.equal(r.route, 'designated-job-offer');
  assert.ok(!r.steps.some(s => s.id === 'nnas'));
});
test('NS: from May 4, 2027 the offer no longer removes NNAS and education', () => {
  assert.equal(evaluate(ns, { ...nurse, nsJobOffer: true }, '2027-05-03').route, 'designated-job-offer');
  const r = evaluate(ns, { ...nurse, nsJobOffer: true }, '2027-05-04');
  assert.equal(r.status, 'open');
  assert.deepEqual(r.steps.filter(s => s.beforeApplying).map(s => s.id), ['work-authorization', 'transition-education', 'nnas']);
});
test('NS: an offer does not help a nurse outside the designated countries', () =>
  assert.equal(evaluate(ns, { ...nurse, educationCountry: 'LK', practisingIn: ['LK'], nsJobOffer: true }, NOW).status, 'closed'));
test('Missing facts produce a question, not a guess', () => {
  const { nsJobOffer, ...f } = nurse;
  const r = evaluate(ns, f, NOW);
  assert.equal(r.status, 'need-info'); assert.deepEqual(r.ask, ['nsJobOffer']);
});
test('Practice step: one met option is enough, none known is unknown, all failed is to-do', () => {
  const state = f => evaluate(on, { ...nurse, ...f }, NOW).steps.find(s => s.id === 'practice').state;
  assert.equal(state({}), 'looks-met');
  assert.equal(state({ yearsSinceLastPractice: undefined }), 'unknown');
  assert.equal(state({ yearsSinceLastPractice: 6, yearsSinceNursingProgram: 9 }), 'to-do');
});
test('Order differs: work authorization is before applying in NS but not in Ontario', () => {
  const f = r => r.steps.find(s => s.id === 'work-authorization').beforeApplying;
  assert.equal(f(evaluate(ns, nurse, NOW)), true); assert.equal(f(evaluate(on, nurse, NOW)), false);
});
test('Old rules are flagged as stale, and dates before the rules are refused', () => {
  assert.equal(evaluate(ns, nurse, NOW).stale, false);
  assert.equal(evaluate(ns, nurse, '2027-03-01').stale, true);
  assert.equal(evaluate(ns, nurse, '2026-11-01').status, 'no-rules-for-date');
});
test('Every pathway file: routes use real steps, and every step and route has a source', () => {
  for (const f of fs.readdirSync(dir)) {
    const p = load(path.basename(f, '.json'));
    for (const r of p.routes) { assert.ok(p.sources[r.source], r.id); r.steps.forEach(s => assert.ok(p.steps[s], s)); }
    for (const [id, s] of Object.entries(p.steps)) assert.ok(p.sources[s.source], id);
  }
});
const all = fs.readdirSync(dir).map(f => load(path.basename(f, '.json')));
test('Canada: 12 regulators cover all 13 provinces and territories, and an Indian nurse gets a route in each', () => {
  assert.equal(all.length, 12);
  for (const p of all) assert.ok(['open', 'closed'].includes(evaluate(p, { ...nurse, canadianBridgingDone: false, hoursLast5Years: 1125 }, NOW).status), p.id);
});
test('Country decides the route in NL and NB', () => {
  const route = (id, c) => evaluate(load(id), { ...nurse, educationCountry: c, practisingIn: [c] }, NOW).route;
  assert.equal(route('ca-nl', 'IN'), 'designated'); assert.equal(route('ca-nl', 'LK'), 'general');
  assert.equal(route('ca-nb', 'IN'), 'zone4'); assert.equal(route('ca-nb', 'LK'), 'zone5');
});
test('NT/NU: practice in India does not count, practice in the UK does', () => {
  const r = c => evaluate(load('ca-nt'), { ...nurse, practisingIn: [c], canadianBridgingDone: false, hoursLast5Years: 1125 }, NOW).route;
  assert.equal(r('IN'), 'inspire'); assert.equal(r('GB'), 'practice');
});
test('Quebec: passing the NCLEX-RN does not mark its exam as met', () =>
  assert.equal(evaluate(load('ca-qc'), { ...nurse, nclexRnPassed: true }, NOW).steps.find(s => s.id === 'exam').state, 'to-do'));
test('Programs: every item has a known place and an official https source, and search-only items say to confirm', () => {
  const { items } = JSON.parse(fs.readFileSync(path.join(dir, '../programs/programs.json')));
  const places = new Set(['ca', ...all.map(p => p.id)]);
  for (const i of items) {
    assert.ok(places.has(i.place), i.id); assert.match(i.source, /^https:\/\//);
    if (i.read === 'search') assert.equal(i.status, 'Confirm first', i.id);
  }
});
test('Monitor: finds new lines, and an unreadable page is never called unchanged', () => {
  const { compare, hash, lines } = require('../monitor/check');
  const a = lines('<p>You need 450 hours in the last two years.</p>'), b = lines('<p>You need 900 hours in the last two years.</p>');
  assert.equal(compare(a.map(hash), a).status, 'unchanged');
  assert.deepEqual(compare(a.map(hash), b), { status: 'changed', added: b, removed: 1 });
  assert.equal(compare(a.map(hash), null).status, 'unreadable');
});
