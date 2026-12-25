// Turns the short author files in bank/ into full question records. Run: node questions/build.js
const fs=require('fs'),path=require('path'),{validate,CATS}=require('./validate');
const dir=path.join(__dirname,'..','bank'),today=process.argv[2]||new Date().toISOString().slice(0,10);
const S=require(path.join(dir,'sources.js')),D=[...require(path.join(dir,'draft-a.js')),...require(path.join(dir,'draft-b.js'))];
// Results of the clinical-reviewer agent, by question id. See docs/QUESTION-FORMAT.md.
const aiFile=path.join(dir,'ai-checks.json'),AI=fs.existsSync(aiFile)?JSON.parse(fs.readFileSync(aiFile,'utf8')):{};
const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
const nextYear=d=>(+d.slice(0,4)+1)+d.slice(4);
let k=0;
const items=D.map(x=>{
  const o=x.o.map(([text,correct,why])=>({text,correct:!!correct,why}));
  o.sort((a,b)=>hash(x.id+a.text)-hash(x.id+b.text));
  // Single-answer questions take turns A, B, C, D so no letter is a good guess.
  if(x.type!=='sata'){const i=o.findIndex(a=>a.correct),[c]=o.splice(i,1);o.splice([2,0,3,1][k++%4],0,c)}
  return{id:x.id,version:x.v||1,status:'draft',title:x.t,type:x.type||'single',scoring:x.type==='sata'?'plus-minus':'all-or-nothing',
    category:x.cat,step:x.step,difficulty:x.d,highRisk:!!x.hr,country:'both',misconception:x.mis,
    stem:x.q,options:o.map((a,i)=>({id:'ABCDEFGH'[i],...a})),words:(x.w||[]).map(([word,plain])=>({word,plain})),
    rationale:{cue:x.cue,rule:x.rule,changes:x.ch,memory:x.m,tanglish:x.tl,canadaUs:x.ca||null},
    sources:x.s.map(i=>({title:S[i][0],publisher:S[i][1],url:S[i][2],checked:today,how:'search-summary'})),toConfirm:x.confirm||null,
    author:'AI draft',originality:{statement:'Written new from the listed sources. Not copied or rebuilt from any question bank or real exam.',confirmedBy:null},
    reviews:{clinical:[],tanglish:null},reviewedOn:null,nextReview:nextYear(today),history:[{version:1,date:today,change:'First draft'},...(x.v>1?[{version:x.v,date:today,change:x.h}]:[])],aiCheck:AI[x.id]||null};
});
const e=validate(items);if(e.length){console.error(e.join('\n'));process.exit(1)}
fs.writeFileSync(path.join(dir,'questions.json'),'[\n'+items.map(i=>JSON.stringify(i)).join(',\n')+'\n]\n');
const c=f=>items.filter(f).length;
console.log(items.length+' questions: '+c(i=>i.type==='sata')+' select-all, '+c(i=>i.highRisk)+' high risk, '+c(i=>i.toConfirm)+' have a point to confirm');
for(const[a,b]of Object.entries(CATS))console.log(a,c(i=>i.category===a),b[0]);
const m=items.filter(i=>i.type==='single');
console.log('Answer letters',Object.fromEntries([...'ABCD'].map(l=>[l,m.filter(i=>i.options.find(o=>o.correct).id===l).length])));
console.log('Correct answer is the longest option in',m.filter(i=>{const L=i.options.map(o=>o.text.length),x=i.options.findIndex(o=>o.correct);return L.every((v,j)=>j===x||v<L[x])}).length,'of',m.length);
