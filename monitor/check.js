'use strict';
// Checks every official page behind the guide. It never edits a rule.
//   node monitor/check.js          report what changed since the last saved check
//   node monitor/check.js --save   also save fingerprints, and re-date entries whose pages are all unchanged
// Only fingerprints of each line are stored, not the regulators' text.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFile } = require('child_process');
const root = path.join(__dirname, '..'), stateFile = path.join(__dirname, 'state.json');
const hash = x => crypto.createHash('sha256').update(x).digest('hex').slice(0, 12);

function lines(html) {
  const t = html.replace(/<(script|style|nav|header|footer|svg|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|li|h\d|tr|td|div|section|a|button)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/[\u200b\u00a0]/g, ' ');
  return [...new Set(t.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l.length > 25))];
}
// Compares a page with its saved fingerprint. A page we could not read is never "unchanged".
function compare(old, now) {
  if (!now) return { status: 'unreadable' };
  if (!old) return { status: 'new' };
  const was = new Set(old), is = now.map(hash), set = new Set(is);
  const added = now.filter((_, i) => !was.has(is[i])), removed = old.filter(h => !set.has(h)).length;
  return added.length || removed ? { status: 'changed', added, removed } : { status: 'unchanged' };
}
function get(url, n) {
  const jar = path.join(require('os').tmpdir(), `ngtn-${process.pid}-${n}`);
  return new Promise(done => execFile('curl', ['-sSL', '--compressed', '-m', '25', '-c', jar, '-b', jar, '-A', 'Mozilla/5.0', '-w', '\n%{http_code}', url],
    { encoding: 'buffer', maxBuffer: 5e7 }, (err, out) => {
      fs.rmSync(jar, { force: true });
      if (err || out.subarray(-3).toString() !== '200') return done(null);
      const body = out.subarray(0, -4);
      if (/\.pdf$/i.test(url)) return done(body.subarray(0, 4).toString() === '%PDF' ? ['PDF file ' + hash(body)] : null);
      const l = lines(body.toString());
      done(l.length > 4 ? l : null);
    }));
}
async function main(save) {
  const today = new Date().toISOString().slice(0, 10);
  const read = f => JSON.parse(fs.readFileSync(path.join(root, f)));
  const write = (f, d) => fs.writeFileSync(path.join(root, f), JSON.stringify(d, null, 2) + '\n');
  const files = fs.readdirSync(path.join(root, 'pathways')).map(f => 'pathways/' + f);
  const paths = files.map(read), programs = read('programs/programs.json');
  const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile)) : {};
  const urls = [...new Set([...paths.flatMap(p => Object.values(p.sources)), ...programs.items.map(i => i.source)])];
  const result = {}, queue = urls.map((u, n) => [u, n]);
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let q; (q = queue.shift());) {
      const now = await get(...q) || await get(...q);
      result[q[0]] = { ...compare(state[q[0]]?.lines, now), now };
    }
  }));
  const used = u => [...paths.filter(p => Object.values(p.sources).includes(u)).map(p => p.id), ...programs.items.filter(i => i.source === u).map(i => i.id)].join(', ');
  for (const s of ['changed', 'unreadable', 'new', 'unchanged']) {
    const list = urls.filter(u => result[u].status === s);
    console.log(`\n## ${s}: ${list.length}`);
    if (s !== 'unchanged') for (const u of list) {
      console.log(`- ${u}\n  used by: ${used(u)}`);
      if (s === 'changed') { result[u].added.slice(0, 25).forEach(l => console.log('  + ' + l.slice(0, 300))); console.log(`  lines removed: ${result[u].removed}`); }
    }
  }
  if (!save) return;
  for (const u of urls) if (result[u].now) state[u] = { savedOn: today, lines: result[u].now.map(hash) };
  fs.writeFileSync(stateFile, JSON.stringify(state) + '\n');
  const same = u => result[u].status === 'unchanged';
  paths.forEach((p, i) => { if (Object.values(p.sources).every(same)) { p.lastChecked = today; write(files[i], p); } });
  programs.items.forEach(i => { if (same(i.source)) i.lastChecked = today; });
  write('programs/programs.json', programs);
}
module.exports = { lines, compare, hash };
if (require.main === module) main(process.argv.includes('--save'));
