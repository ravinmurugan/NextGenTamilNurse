const test=require('node:test'),assert=require('node:assert'),{validate,canApprove}=require('./validate');
const q=(x={})=>({id:'t-1',version:2,status:'draft',title:'t',type:'single',category:'moc',step:'take-action',difficulty:1,highRisk:false,misconception:'m',stem:'s?',author:'a',
  options:[1,0,0,0].map((c,i)=>({id:'ABCD'[i],text:'o'+i,correct:!!c,why:'w'})),rationale:{cue:'c',rule:'r',changes:'c',memory:'m',tanglish:'nurse udane paakkanum'},
  sources:[{title:'t',url:'https://example.org',checked:'2026-12-25'}],toConfirm:null,originality:{confirmedBy:'n1'},
  reviews:{clinical:[{by:'n1',version:2,decision:'ok'}],tanglish:{by:'n1',version:2,decision:'ok'}},...x});
const c=(...r)=>({clinical:r.map(([by,version,decision])=>({by,version,decision})),tanglish:{version:2,decision:'ok'}});
test('a complete question passes',()=>assert.deepEqual(validate([q()]),[]));
test('two answers in a single-answer question fails',()=>{const x=q();x.options[1].correct=true;assert.match(validate([x])[0],/1 answer/)});
test('every option needs a reason',()=>{const x=q();x.options[2].why='';assert.equal(validate([x]).length,1)});
test('select-all needs the exact ending',()=>{const o=[1,1,0,0,0].map((k,i)=>({id:'ABCDE'[i],text:'o'+i,correct:!!k,why:'w'}));assert.equal(validate([q({type:'sata',options:o})]).length,1);assert.equal(validate([q({type:'sata',options:o,stem:'Which? Select all that apply.'})]).length,0)});
test('repeated ids fail',()=>assert.equal(validate([q(),q()]).length,1));
test('Tamil script in Tanglish fails',()=>assert.equal(validate([q({rationale:{...q().rationale,tanglish:'செய்யுங்க'}})]).length,1));
test('one nurse is enough for a normal question',()=>assert.equal(canApprove(q()),true));
test('high risk needs two different nurses',()=>{
  assert.equal(canApprove(q({highRisk:true})),false);
  assert.equal(canApprove(q({highRisk:true,reviews:c(['n1',2,'ok'],['n1',2,'ok'])})),false);
  assert.equal(canApprove(q({highRisk:true,reviews:c(['n1',2,'ok'],['n2',2,'ok'])})),true)});
test('a clean AI check can stand in for the second nurse, never the first',()=>{
  const ai={version:2,verdict:'pass'};
  assert.equal(canApprove(q({highRisk:true,aiCheck:ai})),true);
  assert.equal(canApprove(q({highRisk:true,aiCheck:ai,reviews:c()})),false);
  assert.equal(canApprove(q({highRisk:true,aiCheck:{...ai,version:1}})),false)});
test('an AI check that is not clean blocks approval, even with two nurses',()=>{for(const verdict of['change','unsure'])
  assert.equal(canApprove(q({highRisk:true,aiCheck:{version:2,verdict},reviews:c(['n1',2,'ok'],['n2',2,'ok'])})),false)});
test('a review of an older version does not count',()=>assert.equal(canApprove(q({reviews:c(['n1',1,'ok'])})),false));
test('an open change request, an unconfirmed point or missing originality blocks approval',()=>{
  assert.equal(canApprove(q({reviews:c(['n1',2,'ok'],['n2',2,'change'])})),false);
  assert.equal(canApprove(q({toConfirm:'x'})),false);assert.equal(canApprove(q({originality:{confirmedBy:null}})),false)});
test('approved without reviews fails',()=>assert.match(validate([q({status:'approved',reviews:{clinical:[],tanglish:null}})])[0],/without/));
