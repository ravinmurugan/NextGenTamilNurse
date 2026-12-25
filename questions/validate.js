// Checks question records against docs/QUESTION-FORMAT.md. Returns a list of problems.
const CATS={moc:['Management of care',15,21],saf:['Safety and infection prevention and control',10,16],hpm:['Health promotion and maintenance',6,12],psy:['Psychosocial integrity',6,12],bcc:['Basic care and comfort',6,12],pha:['Pharmacological and parenteral therapies',13,19],ror:['Reduction of risk potential',9,15],adp:['Physiological adaptation',11,17]};
const STEPS=['recognize-cues','analyze-cues','prioritize-hypotheses','generate-solutions','take-action','evaluate-outcomes'];
const STATUS=['draft','clinical','language','approved','retired'];
// A review counts only for the version it was made on. A high-risk question needs a nurse plus
// either a second nurse or a clean AI check. The AI check never replaces the first nurse.
function canApprove(q){
  const ok=(q.reviews.clinical||[]).filter(r=>r.version===q.version&&r.decision==='ok'),t=q.reviews.tanglish;
  const people=new Set(ok.map(r=>r.by)),ai=q.aiCheck?.version===q.version?q.aiCheck.verdict:null;
  if(ai&&ai!=='pass')return false;
  return !(q.reviews.clinical||[]).some(r=>r.version===q.version&&r.decision==='change')&&people.size>=(q.highRisk&&!ai?2:1)&&!!t&&t.version===q.version&&t.decision==='ok'&&!!q.originality.confirmedBy&&!q.toConfirm;
}
function validate(items){
  const e=[],seen=new Set();
  for(const q of items){
    const bad=m=>e.push((q.id||'?')+': '+m),full=s=>typeof s==='string'&&s.trim().length>0;
    if(!full(q.id)||seen.has(q.id))bad('missing or repeated id');seen.add(q.id);
    if(!(Number.isInteger(q.version)&&q.version>0))bad('version');
    if(!CATS[q.category])bad('category');if(!STEPS.includes(q.step))bad('step');if(!STATUS.includes(q.status))bad('status');
    if(![1,2,3].includes(q.difficulty))bad('difficulty');
    for(const f of['title','stem','misconception','author'])if(!full(q[f]))bad('missing '+f);
    const o=q.options||[],n=o.filter(x=>x.correct).length;
    if(q.type==='single'){if(o.length!==4||n!==1)bad('needs 4 options and 1 answer')}
    else if(q.type==='sata'){if(o.length<5||o.length>10||n<2||n===o.length)bad('select-all needs 5 to 10 options, at least 2 correct and 1 wrong');if(!/Select all that apply\.$/.test(q.stem))bad('stem must end with "Select all that apply."')}
    else bad('type');
    if(new Set(o.map(x=>x.text)).size!==o.length)bad('repeated option');
    for(const x of o){if(!full(x.text)||!full(x.why))bad('option '+x.id+' needs text and a reason');if(/all of the above|none of the above/i.test(x.text))bad('option '+x.id+' uses all/none of the above')}
    for(const f of['cue','rule','changes','memory','tanglish'])if(!full(q.rationale?.[f]))bad('missing rationale.'+f);
    if(/[^\x00-\u024F\u2010-\u2027\u2070-\u209F×°]/.test(q.rationale?.tanglish||''))bad('Tanglish must use English letters');
    if(!q.sources?.length)bad('no source');for(const s of q.sources||[])if(!/^https:\/\//.test(s.url)||!full(s.title)||!/^\d{4}-\d\d-\d\d$/.test(s.checked))bad('source');
    if(q.status==='approved'&&!canApprove(q))bad('approved without the needed reviews');
    if(/\u2014/.test(JSON.stringify(q)))bad('long dash');
  }
  return e;
}
module.exports={validate,canApprove,CATS,STEPS};
