// Renders the draft posts to JPEG: node social/build.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const loops=c=>[0,1,2,3,4].map(k=>`<path transform="rotate(${k*72} 60 60)" d="M60 60C34 44 42 8 60 8S86 44 60 60" fill="none" stroke="${c}" stroke-width="5"/><circle cx="60" cy="27" r="4" fill="${c}" transform="rotate(${k*72} 60 60)"/>`).join('');
const foot=`<footer><svg viewBox="0 0 120 120">${loops('currentColor')}</svg>@nextgentamilnurse</footer>`;
const opts=(o,a)=>`<ol>${o.map((t,k)=>`<li class="${a===k?'ok':a!=null?'dim':''}"><b>${'ABCD'[k]}</b><span>${t}</span></li>`).join('')}</ol>`;
const beat='c14-10 26-10 40 0 l14 0 l12 14 l26 -120 l34 190 l24 -84 l22 0 c30 0 38 -190 56 -190 s26 190 56 190 l36 0';
const ecg=`<svg class="art" viewBox="0 0 1080 560"><defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e58aa2" stroke-width="1.5"/></pattern></defs><rect width="1080" height="560" fill="#fff"/><rect width="1080" height="560" fill="url(#g)"/><path d="M0 370 l60 0 ${beat} l30 0 ${beat} l30 0 ${beat} l80 0" fill="none" stroke="#2a0613" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><text x="284" y="136" text-anchor="middle">Tall, peaked T</text><text x="535" y="512" text-anchor="middle">Wide QRS</text></svg>`;
const halo=`<svg class="art" viewBox="0 0 1080 560"><rect width="1080" height="560" fill="#2a0613"/>${[[270,.13],[205,.2],[145,.35]].map(([r,o])=>`<circle cx="540" cy="290" r="${r}" fill="#ffc21a" opacity="${o}"/>`).join('')}<circle cx="540" cy="290" r="205" fill="none" stroke="#ffc21a" stroke-width="8"/><path d="M540 0V178" stroke="#fff" stroke-width="8"/><path d="M508 176h64v44h-64z" fill="#d9c3ca"/><path d="M508 220c-4 26-44 42-44 86a76 76 0 0 0 152 0c0-44-40-60-44-86z" fill="#fff3b8"/><path d="M518 304l22-26 22 26" fill="none" stroke="#b00f3c" stroke-width="6"/></svg>`;
const cover=(art,h,sub)=>['red cover',`${art}<div class="pad"><h1>${h}</h1><p>${sub}</p></div>`];
const ask=(q,o)=>['white',`<div class="pad"><h2>${q}</h2>${opts(o)}<p class="note">Answer choose pannunga. Apram swipe.</p></div>`];
const ans=(l,t,s)=>['gold',`<div class="pad mid"><div class="big">${l}</div><h1>${t}</h1><p lang="ta">${s}</p></div>`];
const why=(h,ps)=>['white',`<div class="pad mid" lang="ta"><h1 class="r">${h}</h1>${ps.map(p=>`<p class="step">${p}</p>`).join('')}</div>`];
const not=(h,r)=>['white',`<div class="pad mid" lang="ta"><h1 class="r">${h}</h1>${r.map(([l,n,t])=>`<div class="wrong"><b>${l}</b><div><strong>${n}</strong><p>${t}</p></div></div>`).join('')}</div>`];
const end=(m,c,src)=>['red',`<div class="pad mid"><h1>${m}</h1><p class="cta">${c}</p><small>Sources: ${src}<br>Education only. Follow provider orders and local protocol.</small></div>`];
const posts={
'post-3-potassium':[
 cover(ecg,'Peaked T wave paatha, first enna ninaikkanum?','NCLEX question. Tamil explanation.'),
 ask('A client with kidney failure has a potassium of 6.8 mmol/L (6.8 mEq/L). The ECG shows tall peaked T waves and a widened QRS. All treatments below are prescribed. Which should the nurse give first?',['IV insulin with dextrose','Oral sodium polystyrene','IV calcium gluconate','IV furosemide']),
 ans('C','IV calcium gluconate','முதல்ல heart-ஐ protect பண்ணணும்.'),
 why('ஏன் calcium முதல்ல?',['ECG மாறியிருக்கு. இதயத்துக்கு இப்பவே ஆபத்து.','Calcium gluconate heart membrane-ஐ சில நிமிஷத்துல stabilize பண்ணும்.','ஆனா அது potassium-ஐ குறைக்காது. அடுத்த treatment உடனே தொடரணும்.']),
 not('மத்தது ஏன் முதல்ல இல்ல?',[['A','Insulin + dextrose','Potassium-ஐ cell உள்ள தள்ளும். தேவைதான், ஆனா heart-ஐ protect பண்ண பிறகு.'],['B','Sodium polystyrene','Potassium-ஐ வெளியேத்தும், ஆனா ரொம்ப மெதுவா.'],['D','Furosemide','Urine வழியா வெளியேத்தும். Kidney failure-ல சரியா வேலை செய்யாம போகலாம்.']]),
 end('ECG change na calcium first, potassium lowering next.','Save this for electrolyte revision','Merck Manual; StatPearls NBK470284')],
'post-6-digoxin':[
 cover(halo,'Nausea plus yellow halos. Endha medicine doubt pannanum?','NCLEX question. Tamil explanation.'),
 ask('A client taking digoxin reports nausea, poor appetite and seeing yellow halos around lights. Which action should the nurse take first?',['Check the apical pulse, then give the dose if it is above 60','Hold the dose and notify the provider for assessment','Give the dose with food to reduce nausea','Recheck symptoms after the next scheduled dose']),
 ans('B','Hold the dose and notify the provider','இது digoxin toxicity-யா இருக்கலாம்.'),
 why('ஏன் hold பண்ணணும்?',['Nausea, பசி இல்லாமை, halos: digoxin toxicity அறிகுறியா இருக்கலாம்.','Heart rhythm-உம் பாதிக்கப்படலாம். இன்னொரு dose நிலைமையை மோசமாக்கலாம்.','Apical pulse-ஐ முழுசா 1 நிமிஷம் எண்ணுங்க. Digoxin level, potassium, ECG order வரலாம்.']),
 not('மத்தது ஏன் தப்பு?',[['A','Pulse 60-க்கு மேல','Pulse சரியா இருந்தாலும் toxicity இருக்கலாம். Symptoms இருக்கு, அதனால hold.'],['C','சாப்பாட்டோட கொடுக்கிறது','சாப்பாடு toxicity-ஐ சரி பண்ணாது.'],['D','அடுத்த dose வரை காத்திருக்கிறது','அதுக்குள்ள நிலைமை மோசமாகலாம்.']]),
 end('Digoxin + nausea + yellow halos = toxicity doubt. Hold first.','Save this for pharmacology revision','StatPearls NBK459165; BC Open Textbook, Nursing Pharmacology')]};
const reels={
'post-1-low-sugar':['Sugar 3.4. Juice kudikkalaama, illa wait pannanuma?','A client with diabetes is awake, sweaty and shaky. The blood glucose is 3.4 mmol/L (62 mg/dL). Which action should the nurse take first?',['Give 15 g of fast-acting carbohydrate','Give the scheduled rapid-acting insulin with a small snack','Recheck the glucose in 15 minutes before treating','Give a high-protein meal and reassess in 1 hour'],0,'Client முழிச்சிருக்காங்க, விழுங்க முடியும். முதல்ல fast sugar, 15 நிமிஷம் கழிச்சு recheck.','C ஏன் தப்பு? Sugar ஏற்கனவே low. முதல்ல treat, பிறகு recheck.'],
'post-2-heart-failure':['One day la 3 pounds increase. Normal ah, danger ah?','A client with heart failure reports gaining 3 lb in one day and feeling more short of breath when walking to the bathroom. Which action is most appropriate?',['Ask the client to restrict fluids today and reweigh tomorrow','Notify the health care provider about the weight gain and dyspnea','Encourage extra oral fluids because the kidneys may be dry','Give an extra diuretic dose without checking orders'],1,'திடீர் weight gain, மூச்சுத்திணறல்: உடம்புல fluid சேர்ந்திருக்கலாம். Provider-க்கு சொல்லுங்க.','A ஏன் தப்பு? மூச்சுத்திணறல் இருக்கு, நாளைக்கு வரை காத்திருக்கக்கூடாது.'],
'post-4-sepsis':['Infection plus confusion. Wait panna mudiyuma?','A client being treated for a urinary tract infection is now confused, breathing fast, and has clammy skin and a high heart rate. Which action should the nurse take first?',['Repeat vital signs in 1 hour and reassess for fever','Give prescribed antipyretic and reassess after it works','Encourage oral fluids and document intake and output','Escalate urgently for possible sepsis evaluation'],3,'Infection-ஓட confusion, வேகமான மூச்சு, clammy skin: sepsis-ஆ இருக்கலாம். உடனே escalate பண்ணுங்க.','B ஏன் தப்பு? மருந்து வேலை செய்யுற வரை காத்திருந்தா நேரம் போயிடும்.'],
'post-5-warfarin':['Warfarin edukkura client ku pink urine. Next dose edukkalaama?','A client taking warfarin reports pink urine and unusual bruising. Which action should the nurse take first?',['Hold the next dose and assess for bleeding','Give the next dose and arrange an INR check tomorrow','Assess vital signs and reassure the client if they are stable','Tell the client to eat more leafy greens and recheck urine tomorrow'],0,'Pink urine, bruises: bleeding அறிகுறியா இருக்கலாம். Hold பண்ணி, assess பண்ணி, provider-க்கு உடனே சொல்லுங்க.','C ஏன் தப்பு? Vitals சரியா இருந்தாலும் bleeding இருக்கலாம்.']};
const css=`*{box-sizing:border-box;margin:0}body{font-family:"Anek Tamil","Noto Sans Tamil",sans-serif;color:#2a0613}
.s{width:1080px;height:1350px;position:relative;overflow:hidden;display:flex;flex-direction:column;background:#fff}
.red{background:#b00f3c;color:#fff}.gold{background:#ffc21a}
.pad{padding:80px 80px 0;flex:1;display:flex;flex-direction:column}.mid{justify-content:center;padding-top:0}
h1{font-size:88px;line-height:1.14;font-weight:800}h1.r{color:#b00f3c;font-size:76px;margin-bottom:44px}h2{font-size:49px;line-height:1.32;font-weight:600;margin-bottom:40px}
p{font-size:46px;line-height:1.45}.cover .pad{justify-content:center;padding-top:0}.cover p{margin-top:26px;font-weight:600;color:#ffdc7a}
.art{width:1080px;height:560px;flex:none}.art text{font:700 40px "Anek Tamil";fill:#b00f3c;stroke:#fff;stroke-width:10px;paint-order:stroke}
footer{height:120px;padding:0 80px 30px;display:flex;align-items:center;gap:16px;font-size:34px;font-weight:600;flex:none}footer svg{width:64px}.white footer{color:#b00f3c}
ol{list-style:none;padding:0}li{display:flex;gap:24px;border:3px solid #dfb9c4;border-radius:18px;padding:19px 26px;margin-bottom:18px;font-size:42px;line-height:1.3}li b{color:#b00f3c}
.ok{background:#0b6b3a;border-color:#0b6b3a;color:#fff;font-weight:700}.ok b{color:#fff}.dim{opacity:.5}
.note{font-weight:700;color:#b00f3c;margin-top:14px}.big{font-size:380px;font-weight:800;line-height:.95;color:#b00f3c}.gold p{margin-top:30px;font-weight:600;font-size:52px}
.step{padding:32px 0;border-top:3px solid #dfb9c4;font-size:48px}.wrong{display:flex;gap:30px;padding:28px 0;border-top:3px solid #dfb9c4}.wrong>b{font-size:76px;line-height:1;color:#b00f3c}.wrong strong{font-size:46px}.wrong p{font-size:43px}
.cta{margin-top:50px;background:#ffc21a;color:#2a0613;padding:20px 36px;border-radius:18px;font-weight:700;align-self:flex-start}small{font-size:30px;line-height:1.5;margin-top:60px}
.reel{height:1920px}.reel .top{background:#b00f3c;color:#fff;padding:230px 80px 50px}.reel .top h1{font-size:70px}
.reel .pad{padding:46px 130px 0 80px;flex:1}.reel h2{font-size:44px;margin-bottom:30px}.reel li{font-size:39px;padding:16px 24px;margin-bottom:15px}
.reel .ta p{font-size:44px;font-weight:600;margin-top:22px}.reel .ta .trap{background:#fff0c4;border-radius:18px;padding:22px 28px;font-weight:500}
.reel footer{height:auto;padding:0 80px 296px}`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});const out=path.join(__dirname,'drafts');fs.mkdirSync(out,{recursive:true});
const all=[];for(const[k,v]of Object.entries(posts))v.forEach(([c,h],i)=>all.push([`${k}-slide-${i+1}`,c,h+foot]));
for(const[k,[h,q,o,a,t,x]]of Object.entries(reels)){const top=`<div class="top"><h1>${h}</h1></div>`;
all.push([`${k}-reel-question`,'white reel',`${top}<div class="pad"><h2>${q}</h2>${opts(o)}<p class="note">3 seconds. Ungal answer enna?</p></div>${foot}`]);
all.push([`${k}-reel-answer`,'white reel',`<div class="top"><h1>Answer: ${'ABCD'[a]}</h1></div><div class="pad">${opts(o,a)}<div class="ta" lang="ta"><p>${t}</p><p class="trap">${x}</p></div></div>${foot}`])}
await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Tamil:wght@400;500;600;700;800&display=swap"><style>${css}</style>`+all.map(([n,c,h])=>`<div class="s ${c}" id="${n}">${h}</div>`).join(''),{waitUntil:'networkidle'});
await p.evaluate(()=>document.fonts.ready);console.log('font',await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').length));
for(const[n]of all){const e=p.locator('#'+n);const o=await e.evaluate(x=>{const f=x.querySelector('footer').getBoundingClientRect(),d=x.querySelector('.pad'),l=d.lastElementChild.getBoundingClientRect(),z=d.firstElementChild.getBoundingClientRect(),s=x.getBoundingClientRect();return{gap:Math.round(f.top-l.bottom),top:Math.round(z.top-s.top),end:Math.round(s.bottom-f.bottom)}});
if(o.gap<10||o.end<0||o.top<40)console.log('TIGHT',n,o);await e.screenshot({path:path.join(out,n+'.jpg'),type:'jpeg',quality:95})}
await b.close();console.log(all.length)})()
