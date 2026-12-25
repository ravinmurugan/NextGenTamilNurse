'use strict';
// Works out a nurse's route from a pathway file. Conditions return true, false,
// or null (not enough information), so the app asks instead of guessing.
// All dates are YYYY-MM-DD strings, which sort correctly as text.

function check(c, facts, missing) {
  if (!c) return true;
  if (c.all || c.any) {
    const isAll = !!c.all, own = new Set();
    const r = (c.all || c.any).map(x => check(x, facts, own));
    // One false settles "all"; one true settles "any". Then nothing is missing.
    if (r.includes(!isAll)) return !isAll;
    if (r.includes(null)) { own.forEach(f => missing.add(f)); return null; }
    return isAll;
  }
  const v = facts[c.fact];
  if (v === undefined || v === null) { missing.add(c.fact); return null; }
  if ('is' in c) return v === c.is;
  if ('not' in c) return v !== c.not;
  if ('in' in c) return [].concat(v).some(x => c.in.includes(x));
  if ('max' in c) return v <= c.max;
  if ('min' in c) return v >= c.min;
  throw new Error('Unknown condition: ' + JSON.stringify(c));
}

const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

function evaluate(pathway, facts, today, maxAgeDays = 35) {
  const base = {
    pathway: pathway.id, regulator: pathway.regulator, asOf: today,
    lastChecked: pathway.lastChecked,
    stale: days(pathway.lastChecked, today) > maxAgeDays,
    reviewed: !!pathway.reviewedBy,
  };
  if (today < pathway.validFrom) return { ...base, status: 'no-rules-for-date' };

  // Routes are in priority order. An undecided earlier route stops the search,
  // because its answer could change the result.
  for (const r of pathway.routes) {
    if ((r.from && today < r.from) || (r.to && today >= r.to)) continue;
    const missing = new Set();
    const match = check(r.when, facts, missing);
    if (match === false) continue;
    if (match === null) return { ...base, status: 'need-info', ask: [...missing] };

    const steps = r.steps.map(id => {
      const s = pathway.steps[id], m = new Set();
      const done = s.doneWhen ? check(s.doneWhen, facts, m) : false;
      return { id, title: s.title, beforeApplying: s.beforeApplying,
        state: done === null ? 'unknown' : done ? 'looks-met' : 'to-do',
        ask: [...m], source: pathway.sources[s.source] };
    });
    const closed = r.opens && today < r.opens;
    return { ...base, status: closed ? 'closed' : 'open', opens: closed ? r.opens : null,
      route: r.id, routeName: r.name, source: pathway.sources[r.source], steps };
  }
  return { ...base, status: 'no-route' };
}

if (typeof module !== 'undefined') module.exports = { evaluate, check };
