// Splits questions into a blind file and a key file for the clinical-reviewer agent.
// node questions/agent-pack.js <questions.json> <out dir> <name> <id,id,...|high-risk>
const fs=require('fs'),path=require('path'),[,,src,out,name,ids]=process.argv;
const all=JSON.parse(fs.readFileSync(src,'utf8')),want=ids==='high-risk'?null:ids.split(',');
const q=all.filter(x=>want?want.includes(x.id):x.highRisk);
if(want&&q.length!==want.length)throw Error('Some ids were not found');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,name+'-blind.json'),JSON.stringify(q.map(x=>({id:x.id,type:x.type,stem:x.stem,options:x.options.map(o=>({id:o.id,text:o.text}))})),null,1));
fs.writeFileSync(path.join(out,name+'-key.json'),JSON.stringify(q.map(({id,version,type,stem,options,words,misconception,rationale,sources})=>({id,version,type,stem,options,words,misconception,rationale,sources:sources.map(s=>({title:s.title,url:s.url}))})),null,1));
console.log(name,q.length);
