import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const raw=fs.readFileSync(new URL('./index.html',import.meta.url));
assert.equal(createHash('sha256').update(raw).digest('hex'),'80c6fe4834695d77f4aecbdacd1bd320a04b7aa89b21bef747087cd447b4fc1b');
const html=raw.toString('utf8');
const d=JSON.parse(html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
assert.equal(d.schema,'LHB_STUDIO_PUBLIC_V9');assert.equal(d.sourceUrl,'');assert.equal(d.assembly.length,7);
const source=JSON.parse(html.match(/const V9_SOURCE=([\s\S]*?),V9_PICTURES=/)[1]);
assert.equal(source.pages.length,70);assert.equal(source.segments.length,116);
assert.ok(!/drive\.google\.com|data:image\/(?:png|jpeg|webp);base64|[A-Za-z0-9+/]{200,}={0,2}/i.test(html));
assert.ok(html.includes('const V10_PRIVATE=false'));assert.ok(!html.includes('const V10_SOURCE_DIALOGUE='));
for(const token of ['V15.2 · Public demonstration','const v12CoreModules=[0,1,2,3,4,6]','Interactive Installation Laboratory','v12-install','v12-picker','v12FaceColor','Trim — flush-wall or wraparound corner','Completed appearance','v12InstructionalNotes','v12CourseNotesView','v11pub-product-next','v112Board','v112Hit','corner-backing-stud','p2Exam&&!p2Exam.answer?.ok','v10-dialogue','Study completion is not employer knowledge or mastery'])assert.ok(html.includes(token),token);
assert.ok(!html.includes("v12Finished()||location.protocol"));
for(const token of ['kind:\'LIT_SPECULAR\'','cameraPosition:[0,0,5]','native finish lighting','v13ProductNotes','v13-product-facts','Continuous acrylic sheet','Interlocking wall panels','v10Visual=()=>\'\''])assert.ok(html.includes(token),token);
const v14=JSON.parse(html.match(/const V14_PUBLIC_DATA=([^\n]+);/)[1]);
assert.equal(v14.modules.reduce((a,m)=>a+m[1].length,0),33);assert.equal(v14.modules.at(-1)[1].length,7);assert.equal(v14.script.length,10);assert.ok(!html.includes('id="v14-data"'));assert.ok(!html.includes('measurement tokens'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!m[1].includes('application/json'))new Function(m[2]);
console.log('PASS exact V16.2 candidate hash, public source separation, seven-stage geometry, active study scope, script selector, historical state and retry guards, script syntax. No native-runtime claim.');

const lessons=JSON.parse(html.match(/const LAB_LESSONS=([^\n]+);/)[1]), concepts=JSON.parse(html.match(/const LAB_CONCEPTS=([^\n]+);/)[1]);
assert.equal(lessons.length,7);assert.equal(concepts.length,7);assert.equal(new Set(concepts.map(q=>q[0])).size,7);
for(let i=0;i<7;i++){assert.equal(lessons[i].length,5);for(const s of lessons[i].slice(1))assert.ok(s.length>=95,'substantive lesson '+i);const q=concepts[i];assert.equal(q[1].length,3);assert.ok(q[2]>=0&&q[2]<3);assert.ok(q[3].length>70);}
assert.equal(createHash('sha256').update(html.slice(html.indexOf('const labState='),html.indexOf('function labView()'))).digest('hex'),'29c5d18c25de99fe57737a12677fb5baeac78fffce90942b0e7e182f2df06e68');
assert.equal(createHash('sha256').update(html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]).digest('hex'),'24c416245e5bb7aa027aca8995a4cc051d4ac7b377f4c9a012987e4a97ca8b43');
assert.equal(createHash('sha256').update(html.match(/const V14_PUBLIC_DATA=([^\n]+);/)[1]).digest('hex'),'e150261768d18c8804ab332d68bd3b8945b5cb481aa5a590c11d4f32a09c4b42');
for(const token of ['id="lab-what"','id="lab-why"','id="lab-look"','id="lab-script"','id="lab-question"','id="lab-feedback"','not verbatim company dialogue','lab-answer','lab-quiz'])assert.ok(html.includes(token),token);
assert.ok(!html.includes('Selected private source material dialogue'));assert.ok(!/LAB_LESSONS\[\d+\]=/.test(html));
console.log('PASS seven substantive installation lessons and checks, rehearsal provenance, exact V14 geometry/state and course data preservation. Browser execution separately required.');

const sourceNotes=JSON.parse(html.match(/const V151_NOTES=([^\n]+);/)[1]), transition=JSON.parse(html.match(/const V151_TRANSITION=([^\n]+);/)[1]), recap=JSON.parse(html.match(/const V151_RECAP=([^\n]+);/)[1]);
const required=[['drop cloths','studs','subfloor','mold'],['P-trap','larger','less than one foot','PEX','Posi-Temp','solder'],['pan or tub','flange','studs'],['green board','moisture','mold-resistant drywall'],['Triple Seal System','acrylic corner piece','inside the base flange','silicone','caulk'],['showerhead','seat','grab bars','doors or curtain rod'],['flush-wall trim','wraparound corner trim']];
assert.equal(sourceNotes.length,7);assert.equal(transition.length,2);assert.equal(recap.length,4);
for(let i=0;i<7;i++){for(const term of required[i])assert.ok(lessons[i][1].toLowerCase().includes(term.toLowerCase()),'instruction '+i+' '+term);assert.ok(/\b(we|we'll|our|I|I'll)\b/i.test(lessons[i][4]));assert.ok(!/\b(model|rendering|geometry|camera|cutaway)\b/i.test(lessons[i][4]));assert.ok(sourceNotes[i].includes('Manual p.'));assert.ok(concepts[i][3].length>80);}
for(const term of ['wall color/pattern','fixture finish','showerhead','seat','grab bar','doors or curtain rod','trim'])assert.ok(recap[1].includes(term),term);
for(const t of ['id="lab-transition"','id="lab-recap"','id="lab-selection-recap"','1 · Instruction','2 · Homeowner presentation','3 · Visual exercise','4 · Knowledge assessment','Source & company verification notes'])assert.ok(html.includes(t),t);
console.log('PASS seven source-specific installation lessons, assessment explanations, distinct first-person rehearsal and visual exercise, inspection transition, complete recap, separate source notes.');

// V15.2 exact source-preservation and candidate static checks.
assert.equal(createHash('sha256').update(html.match(/const LAB_LESSONS=([^\n]+);/)[1]).digest('hex'),'2a6c3918e6120057a979432ea7e3dee4a6365a2eb9896368c8f90bdb6adf9e8b');
assert.equal(createHash('sha256').update(html.match(/const LAB_CONCEPTS=([^\n]+);/)[1]).digest('hex'),'e0e012c9b624f6a3ae9d8a02b33a846b5c98b6e3d92ce4f7951f369d97f0d96a');
assert.equal(createHash('sha256').update(html.match(/const V151_NOTES=([^\n]+);/)[1]).digest('hex'),'5c6f969e18b8f3006a9274b37b4486b31255b5f23af7e3459ee68022692a8c05');
assert.equal(createHash('sha256').update(html.match(/const V151_TRANSITION=([^\n]+);/)[1]).digest('hex'),'7f82e68fb8e2c4472748e24e43e713efbf2775bdb051c954e83fe4a66ab44c9a');
assert.equal(createHash('sha256').update(html.match(/const V151_RECAP=([^\n]+);/)[1]).digest('hex'),'b535951bb2b9fe2f715867a6ab6be2493b4c21855c4ba9c27f66bbdbf627e55c');
const additional=JSON.parse(html.match(/const V152_ADDITIONAL=([\s\S]*?);\nconst V162_DISPOSITIONS=/)[1]);
assert.equal(additional.length,7);assert.equal(additional.reduce((n,q)=>n+q.length,7),18);
for(let i=0;i<7;i++){assert.ok(additional[i].length>=1&&additional[i].length<=3);for(const q of additional[i]){assert.equal(q.length,4);assert.equal(q[1].length,3);assert.ok(q[2]>=0&&q[2]<3);assert.ok(q[3].length>40);}}
for(const t of ['v152Open','v152-reviewed','v152-mode','v152-answer','v152-retry','v152-presentation','v152-progress','v152-rehearsal-example','v152-complete','v152-spoken','data-v152-section',"p1Add('v152-",'v152Match','P2_ITEMS.sort','v152-sticky-top'])assert.ok(html.includes(t),t);
console.log('PASS V15.2: exact retained instructional arrays; 18 knowledge questions, 2–4 per stage; separate recall/review/rehearsal paths and unchanged geometry. Static checks only; browser qualification required.');
// Exercise actual progress core and laboratory state transitions without a DOM.
// This is not a substitute for the registered browser preflight.
const region=(start,end)=>{let i=html.indexOf(start),j=html.indexOf(end,i);assert.ok(i>=0&&j>i,start);return html.slice(i,j)};
const runLogic=new Function('assert',`
${region('const LAB_GROUPS=','function labView()')}
${region('function createProgressCore(','// P1 integration')}
${region('const v11GeoBefore=','// Cutaway edge shading')}
const P2_ITEMS=${region('const P2_ITEMS=','let p2Exam=null;').replace('const P2_ITEMS=','').trim().replace(/;$/,'')};
let p2Exam=null,p2Extra=null;const p1Catalog={},p1Section={};
function p1Add(k,section,coverage=true,refs=[]){p1Catalog[k]={section,coverage,refs}}
LAB_LESSONS.forEach((_,n)=>p1Add('lab:'+n,'lab'));P2_ITEMS.forEach(q=>p1Add('identify:'+q.id,'identify'));
let saved=null,t=1000000;const p1=createProgressCore({read:()=>saved,write:s=>saved=s,now:()=>t,wall:()=>t,catalog:p1Catalog});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const btn=(t,a,i='',c='')=>'<button data-a="'+a+'" data-i="'+i+'">'+esc(t)+'</button>';
const v11StageNames=LAB_LESSONS.map(l=>l[0]);const v11Canvas=()=>'<canvas id="lab-canvas"></canvas>',v11Selector=()=>'',v11HiddenStage=()=>'';
let v11Install=()=>'',v11Explore=()=>'',action=()=>{},render=()=>{};const view='spatial';
const confirm=()=>true,alert=()=>{};const A={querySelector:()=>null};const document={activeElement:null};const window={addEventListener:()=>{}};
${region('// V15.2 laboratory presentation and recall','\nconst V16_CURRICULUM=')}
p1.load();p1.status(true,true);
assert.equal(V152_QUESTIONS.reduce((n,q)=>n+q.length,0),18);
assert.equal(new Set(P2_ITEMS.map(q=>q.id)).size,P2_ITEMS.length);
for(const q of P2_ITEMS){assert.ok(q.match.length);assert.ok(q.match.every(id=>labMeshes.some(m=>m.id===id)),q.id)}
for(let n=0;n<7;n++){
 labSetStage(n);p1.visit('lab:'+n);
 let h=v11Install();assert.ok(h.includes('data-v152-section="instruction" open'));assert.ok(h.includes('data-v152-section="assessment" '));
 action('v152-reviewed','');assert.ok(p1.snapshot().units['v152-review:'+n].completedAt!==undefined);
 for(const [j,q] of V152_QUESTIONS[n].entries()){
  const wrong=(q[2]+1)%3;action('v152-answer',j+':'+wrong);assert.ok(v11Install().includes('Not quite.'));action('v152-retry',String(j));action('v152-answer',j+':'+q[2]);assert.ok(v11Install().includes('Correct.'));
 }
 action('v152-mode','independent');assert.ok(!v11Install().includes('id="lab-what"'));
 for(const [j,q] of V152_QUESTIONS[n].entries())action('v152-answer',j+':'+q[2]);
 for(const [j] of V152_QUESTIONS[n].entries())assert.equal(p1.snapshot().attempts[v162LabKey('independent',n,j)],undefined);
 action('v152-fresh','');for(const [j,q] of V152_QUESTIONS[n].entries())action('v152-answer',j+':'+q[2]);
 action('v152-mode','assisted');assert.ok(v11Install().includes('id="lab-what"'));
}
assert.ok(v152Rehearsal().includes('<div hidden id="v152-rehearsal-example"'));
action('v152-reveal','');assert.ok(!v152Rehearsal().includes('<div hidden id="v152-rehearsal-example"'));
action('v152-complete','');assert.equal(p1.snapshot().units['v152-presentation'],undefined);
V152_CHECKLIST.forEach((_,i)=>v152Checks.add(i));action('v152-complete','');assert.ok(p1.snapshot().units['v152-presentation'].completedAt!==undefined);
const before=p1.snapshot();assert.equal(Object.keys(before.attempts).filter(k=>k.startsWith('v152-assisted:')).length,18);assert.equal(Object.keys(before.attempts).filter(k=>k.startsWith('v152-independent:')).length,18);
assert.ok(Object.entries(before.attempts).filter(([k])=>k.startsWith('v152-assisted:')).every(([,v])=>v.count===3&&v.assisted===3&&v.first===false&&v.latest===true));
assert.ok(Object.entries(before.attempts).filter(([k])=>k.startsWith('v152-independent:')).every(([,v])=>v.count===1&&v.independent===1&&v.first===true));
assert.ok(p1.load());assert.deepEqual(p1.snapshot().attempts,before.attempts);
return {questions:18,identificationItems:P2_ITEMS.length,checklistPoints:V152_CHECKLIST.length,assistedAttempts:54,independentAttempts:18};
`);
console.log('PASS V15.2 isolated laboratory state and persistence:',JSON.stringify(runLogic(assert)));

// V16.2 retained runtime reconstruction: core/lab repairs intentionally change this digest; unchanged geometry and historical data are pinned above.
const retained=html.replace(/<style id="v16-style">[\s\S]*?<\/style>/,'').replace(/\nconst V16_CURRICULUM=[\s\S]*?(?=\np1Start\(\);)/,'');
assert.equal(createHash('sha256').update(retained).digest('hex'),'ae3f647bb1822fc58903baca885c08b340a8782442115849a746cb8db2ef1a8d');
const v16=JSON.parse(html.match(/const V16_CURRICULUM=([^\n]+);/)[1]);
assert.equal(v16.lessons.length,47);assert.equal(v16.script.length,15);assert.equal(new Set(v16.lessons.map(l=>l.id)).size,47);
for(const [m,mod] of v14.modules.entries())for(const [j] of mod[1].entries())assert.equal(v16.lessons.filter(l=>l.id===`m${m+1}-${j}`).length,1);
const qs=v16.lessons.flatMap(l=>l.questions);assert.equal(qs.length,104);assert.equal(new Set(qs.map(q=>q.prompt)).size,104);
for(const l of v16.lessons){assert.ok(l.teach.length>=2&&l.teach.join(' ').length>250);assert.ok(l.terms&&l.practice&&l.dialogue&&l.notes&&l.pages);assert.ok(l.questions.length>=2&&l.questions.length<=4);for(const q of l.questions){assert.equal(new Set(q.options).size,3);assert.ok(q.correct>=0&&q.correct<3&&q.feedback.length>=45)}}
for(const term of ['Aqualuxe','Acrylic wall systems','Sim-Tile','Laser Etched Reveal','Spray Foam Acrylic Base','Safety Soft Mat','Super Tach Adhesive','DuraFlex Sealant','Showerheads and fixtures','Seats and grab bars','Shower doors and curtain systems','Trim and bath choices'])assert.ok(v16.lessons.some(l=>l.product&&l.title===term));
for(const s of v16.script)assert.ok(v16.lessons.some(l=>l.id===s[1]));
const reviewData=region('const V161_STATEMENTS=','// V16 instructional consolidation');
const labExtra="const V152_PARTS=[\n[['studs','Vertical studs','stud-back-','Framing supports the wall assembly; exposing it permits inspection and necessary repairs.'],['subfloor','Subfloor','subfloor-','The floor beneath the base supports the installation and must be checked for damage.']],\n[['trap','P-trap','trap','Retains water to block sewer gases; the conversion calls for a larger replacement, not a specific model dimension.'],['hot','Hot PEX route','hot-supply','Carries hot water to the mixing valve; flexible PEX avoids soldered copper joints.'],['cold','Cold PEX route','cold-supply','Carries cold water to the mixing valve; both supplies are replaced from the specified lower zone.'],['valve','Mixing valve body','valve-body','The visible body represents the mixing valve; Posi-Temp pressure-balancing internals are not depicted.']],\n[['base','Shower base','pan','The basin collects water and directs it to the drain.'],['flange','Perimeter flange','flange-','Raised edge against the studs adds protection behind the wall assembly.']],\n[['board','Green board','substrate-','Moisture- and mold-resistant backing, not a waterproof finished surface.']],\n[['corner','Acrylic corner protection','corner-','The concealed acrylic corner adds protection inside the base flange; actual product profile is not depicted.'],['panels','Finished acrylic panels','panel-','Finished surfaces face the bathing area and cover the backing.'],['silicone','Silicone joint locations','seal-','The schematic shows joint locations, not sealant chemistry or a certified joint profile.']],\n[['head','Showerhead','shower-head','Delivers mixed water; confirm the selected style and finish.'],['seat','Seat','seat','Confirm the chosen seat and location; verify actual support requirements.'],['grab','Grab bar','grab-bar','Confirm the selected quantity and positions; do not promise fall prevention.']],\n[['trim','Finishing trim','trim-','Finishes exposed wall edges. The model depicts generic edge pieces, not distinct proprietary flush-wall and wraparound profiles.']]\n];\nconst V152_CHECKLIST=['Summarize inspection findings and agreed solution; transition to installation.','Protect route with drop cloths; demo to studs; inspect and repair framing/subfloor and address discovered mold.','Explain replacement P-trap and conversion sizing, PEX replacement height and Posi-Temp valve.','Explain pan or tub and flange against the studs.','Explain green board as moisture- and mold-resistant backing.','Explain acrylic corner inside flange, walls, and silicone as the Triple Seal System.','Confirm selected showerhead, seat, grab bars and enclosure.','Distinguish flush-wall and wraparound trim.','Recap wall and base colors, fixture finish and all selections; invite correction.','Transition to next appointment stage using actual concerns and verified claims.'];\nconst P2_ITEMS=[\n {id:'pan',stage:2,question:'Select the shower pan (basin), not the threshold or drain grate.',match:['pan'],reason:'The pan forms the basin around the drain opening.'},\n {id:'substrate',stage:3,question:'Select the wall substrate behind the finished wall surface.',match:['substrate-back','substrate-side'],reason:'The substrate supports the finished wall system.'},\n {id:'panel',stage:4,question:'Select a finished wall panel, not the substrate or corner trim.',match:['panel-back','panel-side'],reason:'The panel is the visible finished wall surface.'},\n {id:'grab',stage:5,question:'Select the grab bar itself, rather than the shower control or seat.',match:['grab-bar'],reason:'The grab bar is a separate support accessory.'},\n {id:'seat',stage:5,question:'Select the shower seat, not its supports.',match:['seat'],reason:'The seat is the horizontal seating surface.'},\n {id:'head',stage:5,question:'Select the showerhead, not its connecting arm.',match:['shower-head','shower-face'],reason:'The showerhead is the outlet assembly that delivers water.'}\n];";
const testV16=new Function('assert',`
${region('function createProgressCore(','// P1 integration')}
const V14_PUBLIC_DATA=${JSON.stringify(v14)},V16_CURRICULUM=${JSON.stringify(v16)}, LAB_LESSONS=${JSON.stringify(lessons)},V151_TRANSITION=${JSON.stringify(transition)},V151_RECAP=${JSON.stringify(recap)};
const LAB_CONCEPTS=${JSON.stringify(concepts)}, V152_ADDITIONAL=${JSON.stringify(additional)}, V152_QUESTIONS=LAB_CONCEPTS.map((q,i)=>[q,...V152_ADDITIONAL[i]]);
${region('const V162_DISPOSITIONS=','const V152_QUESTIONS=')}
${labExtra}\n${reviewData}\nconst p1Catalog={},p1Section={};function p1Add(k,section,coverage){p1Catalog[k]={section,coverage}}\nfor(let n=0;n<7;n++)for(let j=0;j<V152_QUESTIONS[n].length;j++){const q=V162_REPLACEMENTS['lab:'+(n+1)+':'+(j+1)];if(q)V152_QUESTIONS[n][j]=q;for(const m of ['assisted','independent']){p1Add('v152-'+m+':'+n+':'+j,'lab',false);p1Add(v162LabKey(m,n,j),'lab',false)}}
let saved=null,t=1000000;const p1=createProgressCore({read:()=>saved,write:s=>saved=s,now:()=>t,wall:()=>t,catalog:p1Catalog});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');const btn=(t,a,i='',c='')=>'<button data-a="'+a+'" data-i="'+i+'">'+esc(t)+'</button>';const v10Shell=(k,t,b)=>'<h1>'+esc(t)+'</h1>'+b;
let view='academy',p2Exam=null,p2Extra=null,p1Ready=true,p1LockError='',render=()=>{},action=()=>{},p1Current=()=>null;const v162LabExposed=new Set(),v162LabOrders={},v152Answers=Array.from({length:7},()=>({assisted:{},independent:{}}));let v162Restore;const confirm=()=>true;const v10Stop=()=>{},A={innerHTML:'',classList:{add:()=>{}},querySelector:()=>null,addEventListener:()=>{}},N={innerHTML:'',style:{}},document={querySelector:()=>({textContent:''})},window={scrollTo:()=>{}},alert=()=>{};
p1Add('v152-review:0','lab',true);p1.load();p1.status(true,true);p1.visit('v152-review:0');p1.complete('v152-review:0');const retained=p1.snapshot().units['v152-review:0'];
${region('// V16 instructional consolidation','\\np1Start();'.replace('\\n','\n'))}
render();assert.equal((N.innerHTML.match(/data-a=/g)||[]).length,7);action('v14-module','0');action('v16-lesson','m1-0');assert.ok(A.innerHTML.includes('id="v16-instruction"'));assert.ok(!p1.snapshot().units['v16:review:m1-0']);action('v16-reviewed','');assert.ok(p1.snapshot().units['v16:review:m1-0'].completedAt!==undefined);action('v16-answer','0:1');assert.ok(A.innerHTML.includes('Not quite.'));action('v16-retry','0');action('v16-answer','0:0');assert.ok(A.innerHTML.includes('Correct.'));action('v16-mode','independent');assert.ok(!A.innerHTML.includes('id="v16-instruction"'));action('v16-answer','0:0');const a=p1.snapshot().attempts;assert.equal(a['v16:assisted:m1-0:0'].count,3);assert.equal(a['v16:independent:m1-0:0'],undefined);assert.equal(a['v16:assisted:m1-0:0'].first,false);action('v16-fresh','');action('v16-answer','0:0');assert.equal(p1.snapshot().attempts['v16:independent:m1-0:0'].count,1);
action('v16-products','');action('v16-lesson','aqualuxe');action('v16-reviewed','');action('v14-module','1');assert.ok(A.innerHTML.includes('Aqualuxe'));assert.ok(A.innerHTML.includes('Instruction reviewed'));action('v14-close','');action('v16-lesson','m6-0');action('v16-reviewed','');action('v14-module','5');assert.ok(A.innerHTML.includes('Instruction reviewed'));action('v14-script','');assert.ok(!A.innerHTML.includes('v16-script-dialogue'));action('v16-reveal','');assert.ok(A.innerHTML.includes('v16-script-dialogue'));action('v16-script-mode','full');assert.equal((A.innerHTML.match(/data-v16-check=/g)||[]).length,15);assert.ok(!A.innerHTML.includes('v16-script-dialogue'));action('v16-rehearsal','');assert.equal(p1.snapshot().units['v16:rehearsal-concealed:full'],undefined);action('v14-progress','');assert.ok(A.innerHTML.includes('Reviewed 3/47'));assert.ok(p1.load());assert.deepEqual(p1.snapshot().units['v152-review:0'],retained);assert.equal(p1.snapshot().attempts['v16:assisted:m1-0:0'].count,3);assert.equal(p1.snapshot().attempts['v16:independent:m1-0:0'].count,1);
action('v161-review','');assert.ok(A.innerHTML.includes('Final Review'));assert.ok(A.innerHTML.includes('150 questions'));assert.ok(A.innerHTML.includes('Appointment Sequence and Transitions'));
action('v161-category','products');action('v161-page','quick');assert.ok(A.innerHTML.includes('Aqualuxe'));assert.ok(A.innerHTML.includes('Super Tach'));action('v161-quick-record','');assert.ok(p1.snapshot().units['v161:quick:products'].completedAt!==undefined);
action('v161-page','cards');assert.ok(!A.innerHTML.includes('class="v16-spoken"'));action('v161-card-reveal','');assert.ok(A.innerHTML.includes('class="v16-teach"'));assert.ok(!A.innerHTML.includes('class="v16-spoken"'));action('v161-card-rate','1');assert.ok(Object.keys(p1.snapshot().attempts).some(k=>k.startsWith('v161:card:revealed:')));action('v161-card-repeat','');assert.ok(!A.innerHTML.includes('class="v16-spoken"'));action('v161-card-next','');
action('v161-page','statements');action('v161-statement','need');assert.ok(!A.innerHTML.includes('class="v16-spoken"'));action('v161-statement-reveal','');assert.ok(A.innerHTML.includes('30 days'));assert.ok(A.innerHTML.includes('class="v16-authored"'));assert.ok(!A.innerHTML.includes('class="v16-spoken"'));action('v161-statement-rate','1');assert.equal(p1.snapshot().attempts['v161:statement:revealed:need'].assisted,1);action('v161-statement-next','');
action('v161-category','fundamentals');action('v161-start','topic:all:10');assert.ok(A.innerHTML.includes('Question 1 of 10'));action('v161-answer','1');assert.ok(A.innerHTML.includes('Not quite.'));action('v161-quiz-retry','');assert.ok(A.innerHTML.includes('Answer revealed'));action('v161-answer','0');assert.ok(A.innerHTML.includes('Correct.'));assert.ok(Object.keys(p1.snapshot().attempts).some(k=>k.startsWith('v161:topic:assisted:')));assert.ok(Object.keys(p1.snapshot().attempts).some(k=>k.startsWith('v161:topic:independent:')));action('v161-next','');
action('v161-category','all');action('v161-start','mixed:all:0');assert.ok(A.innerHTML.includes('Question 1 of 150'));action('v161-quiz-reveal','');assert.ok(A.innerHTML.includes('Answer:'));action('v161-answer','0');assert.ok(A.innerHTML.includes('assisted attempt'));for(let j=0;j<150;j++)action('v161-skip','');assert.ok(A.innerHTML.includes('Review results'));
action('v161-category','fundamentals');action('v161-start','targeted:missed:0');assert.ok(A.innerHTML.includes('Question 1 of 1'));action('v161-answer','0');assert.ok(A.innerHTML.includes('Correct.'));action('v161-next','');assert.ok(A.innerHTML.includes('Review results'));action('v161-category','fundamentals');action('v161-start','targeted:corrected:0');assert.ok(A.innerHTML.includes('Question 1 of 1'));action('v161-category','all');action('v161-start','targeted:unanswered:0');assert.ok(A.innerHTML.includes('Question 1 of'));
action('v14-script','9');assert.ok(A.innerHTML.includes('Mid-Call'));assert.ok(A.innerHTML.includes('Select products relevant'));action('v161-product-toggle','aqualuxe');action('v16-reveal','');assert.ok(A.innerHTML.includes('locking edges'));assert.ok(!A.innerHTML.includes('continuous finished surface'));
assert.ok(A.innerHTML.includes('class="v16-authored"'));assert.ok(!A.innerHTML.includes('class="v16-spoken"'));for(let i=0;i<15;i++){action('v16-stage',String(i));action('v16-reveal','');assert.ok(A.innerHTML.includes('v16-authored'),i);assert.ok(!A.innerHTML.includes('class="v16-spoken"'),i)}action('v16-script-mode','full');action('v16-reveal','');assert.equal((A.innerHTML.match(/data-v16-check=/g)||[]).length,15);assert.ok(!A.innerHTML.includes('class="v16-spoken"'));const beforeReviewReload=p1.snapshot();assert.ok(p1.load());assert.deepEqual(p1.snapshot().attempts,beforeReviewReload.attempts);assert.deepEqual(p1.snapshot().units['v152-review:0'],retained);
return {lessons:47,questions:104,reviewQuestions:150,sections:7,scriptStages:15,statementCards:20,retainedLabRecord:true,assistedIndependent:true};`);
console.log('PASS V16.2 exact baseline restoration, shared review, script selection and isolated UI/state transitions:',JSON.stringify(testV16(assert)));

const statements=JSON.parse(html.match(/const V161_STATEMENTS=([^\n]+);/)[1]);const scenarios=JSON.parse(html.match(/const V161_SCENARIOS=([^\n]+);/)[1]);const quick=JSON.parse(html.match(/const V161_QUICK=([^\n]+);/)[1]);assert.equal(statements.length,20);assert.ok(statements.every(x=>x.length===11&&x.every(Boolean)));assert.equal(scenarios.length,28);assert.equal(new Set(scenarios.map(x=>x[0])).size,28);assert.equal(Object.keys(quick).length,47);assert.equal(v16.lessons.find(l=>l.id==='m5-0').pages,'27');console.log('PASS statement and scenario structure, quick reference coverage, corrected Mid-Call page.');

const dispositions=JSON.parse(html.match(/const V162_DISPOSITIONS=([^\n]+);/)[1]);const replacementItems=JSON.parse(html.match(/const V162_REPLACEMENTS=([^\n]+);/)[1]);assert.equal(Object.keys(dispositions).length,134);for(const [k,n] of Object.entries({K:33,R:62,S:39}))assert.equal(Object.values(dispositions).filter(x=>x===k).length,n);assert.deepEqual(Object.keys(replacementItems).sort(),Object.keys(dispositions).filter(k=>dispositions[k]!=='K').sort());for(const q of Object.values(replacementItems)){assert.equal(q.length,4);assert.equal(new Set(q[1]).size,3);assert.ok(q[2]>=0&&q[2]<3);assert.ok(q[3].length>=35)}
const script=JSON.parse(html.match(/const V162_PUBLIC_SCRIPT=([^\n]+);/)[1]);const productSpeech=JSON.parse(html.match(/const V162_PRODUCT_SPEECH=([^\n]+);/)[1]);assert.equal(script.length,15);assert.equal(Object.keys(productSpeech).length,12);assert.ok(script.every(stage=>stage.some(r=>r[0]==='dialogue')));assert.ok(script[7].map(r=>r[1]).includes('Natural stone'));assert.ok(script[7].map(r=>r[1]).includes('Do nothing'));assert.ok(script[10].length>=7);assert.ok(script[12].filter(r=>r[0]==='dialogue').length>=3);assert.ok(script[13].length>=8);assert.ok(html.includes('const V162_PRIVATE_SCRIPT=null;'));
console.log('PASS 134 audited dispositions, 101 rewritten items, 39 changed constructs, 15 expanded public script stages, 12 product presentations, private source excluded.');
const testPersistence=new Function('assert',`
${region('function createProgressCore(','// P1 integration')}
let saved=null,fail=false,t=1000000;const catalog={q:{section:'test'},r:{section:'test'},u:{section:'test'}};const c=createProgressCore({read:()=>saved,write:s=>{if(fail)throw Error('quota');saved=s},now:()=>t,wall:()=>t,catalog});c.load();c.status(true,true);c.visit('u');const before=c.snapshot();fail=true;assert.equal(c.answer('q',true,'independent'),false);assert.deepEqual(c.snapshot().attempts,before.attempts);assert.equal(c.complete('u'),false);assert.equal(c.snapshot().units.u.completedAt,undefined);fail=false;const d={ids:['q'],i:0,results:{q:{ok:true}},kind:'mixed',cat:'all',done:false};assert.ok(c.checkpoint(d,[['q','correct','independent'],['r','correct','independent']]));assert.equal(c.snapshot().attempts.q.count,1);const stored=saved;c.load();assert.deepEqual(c.snapshot().reviewDraft,d);assert.equal(c.snapshot().attempts.r.count,1);fail=true;assert.equal(c.checkpoint({...d,done:true},[['q','correct','independent']]),false);assert.equal(saved,stored);assert.equal(c.snapshot().reviewDraft.done,false);assert.equal(c.snapshot().attempts.q.count,1);fail=false;c.status(true,false);assert.equal(c.answer('q',true,'independent'),false);assert.equal(c.snapshot().attempts.q.count,1);return true;`);assert.equal(testPersistence(assert),true);console.log('PASS transactional answer and completion failure, atomic review checkpoint and reload, read-only denial.');

const completeness=JSON.parse(html.match(/const V162_COMPLETENESS=([^\n]+);/)[1]);
const additionalChecks=JSON.parse(html.match(/const V162_COMPLETENESS_CHECKS=([^\n]+);/)[1]);
assert.equal(completeness.length,11);
assert.equal(Object.keys(additionalChecks).length,16);
assert.equal(new Set(completeness.flatMap(x=>x[5])).size,16);
const addedScenarios=scenarios.filter(x=>x[0].startsWith('complete-'));
assert.equal(addedScenarios.length,16);
const allIds=new Set(v16.lessons.map(l=>l.id));
for(const [id,pg,lessonIds,stages,groups,checks,description] of completeness){
 assert.ok(pg&&description&&lessonIds.length&&stages.length&&groups.length&&checks.length,id);
 assert.ok(lessonIds.every(x=>allIds.has(x)),id);
 assert.ok(stages.every(x=>x>=1&&x<=15),id);
 for(const q of checks){assert.ok(additionalChecks[q]?.pages,id+q);assert.ok(lessonIds.includes(additionalChecks[q].lesson)||allIds.has(additionalChecks[q].lesson),q);assert.ok(addedScenarios.some(x=>x[0]===q),q);}
}
const teachFor=id=>{const l=v16.lessons.find(x=>x.id===id);return l.teach.join(' ')+' '+l.notes};
const requireTerms=(t,terms)=>{for(const token of terms)assert.ok(t.includes(token),token)};
requireTerms(teachFor('m1-1'),['20 minutes','five steps']);
requireTerms(teachFor('m1-4'),['how they found','future tenure','other home projects']);
requireTerms(teachFor('m3-1'),['less than one foot','Posi-Temp','full-height acrylic corner','wraparound']);
requireTerms(teachFor('m4-1'),['two weeks','one month','GuildQuality','2023','2022']);
requireTerms(teachFor('m2-0'),['DIY','Resurfacing','liner','Fiberglass','Re-tile','Natural stone','full remodel','Doing nothing','$25,251','$18,613','73.7%','$40,750','$20,148','49.4%','$78,840','$35,591','45.1%']);
requireTerms(teachFor('aqualuxe'),['protective top','printed film','rigid PVC core','Class A','Class C']);
requireTerms(teachFor('acrylic'),['15% acrylic','85% ABS']);
requireTerms(teachFor('m2-5'),['next day','one-to-two-day','two hours','satisfaction']);
requireTerms(teachFor('m5-5'),['0% APR','no/no','7.99%','Create Job','Apply Now','stipulations']);
requireTerms(teachFor('m3-3'),['C2:','E2:','first obstruction','furthest point','underside of soffit']);
requireTerms(teachFor('m5-7'),['20-minute','6 p.m.','MSRP, last price offered','credit decline','voicemail or text']);
requireTerms(teachFor('m6-5'),['$17,000','$24,000','$0.55/day']);
requireTerms(script[6].map(x=>x[3]).join(' '),['two weeks','month','2023','2022']);
requireTerms(script[8].map(x=>x[3]).join(' '),['$25,251','73.7%','45.1%']);
requireTerms(productSpeech.acrylic,['15% acrylic','85% ABS']);
requireTerms(productSpeech.aqualuxe,['protective top layer','decorative printed film','rigid virgin-grade PVC core']);
assert.ok(html.includes('V162_MEASUREMENT_DIAGRAM')&&html.includes('V162_BENCHMARK_TABLE'));
assert.ok(!html.includes('630) 246-7807'));
console.log('PASS implemented 11-topic source crosswalk, 16 new assessment identities, active lesson and rehearsal specificity, original diagram/table and restricted contact exclusion. Source claim currency remains unverified.');

// Gen3593: public semantic classification, separate from native browser qualification.
const internalSpeech=/\b(?:manual|training (?:material|document|graphic|cutaway|example)|the source|source version)\b/i;
assert.equal(script.flat().filter(x=>x[0]==='dialogue').length,70);
assert.ok(script.flat().every(x=>['dialogue','action','source'].includes(x[0])));
for(const [kind,label,page,s] of script.flat())if(kind==='dialogue')assert.ok(!internalSpeech.test(s),label);
for(const [id,s] of Object.entries(productSpeech))assert.ok(!internalSpeech.test(s),id);
for(const l of v16.lessons){assert.ok(l.teach.every(t=>!internalSpeech.test(t)),l.id);assert.ok(!internalSpeech.test(l.dialogue),l.id);}
for(const [id,s] of Object.entries(quick))assert.ok(!internalSpeech.test(s),id);
assert.ok(html.includes('class="v152-authored"'));assert.ok(html.includes('kind===\'original\'&&V162_PRIVATE_SCRIPT?\'v16-spoken\''));
assert.ok(!html.includes('class="v16-spoken">'));
assert.ok(html.includes('V162_QUICK_REFERENCE_NOTES[l.id]'));
console.log('PASS public semantic class separation, 70 authored spoken rows, all 47 lessons, 12 product presentations and 47 quick references; private exact-source qualification is separate.');

assert.ok(lessons.every(l=>!internalSpeech.test(l[1])&&!internalSpeech.test(l[2])&&!internalSpeech.test(l[4])),'direct lab instruction and authored speech');

assert.ok(html.includes(".v16-authored,.v152-authored{font-style:normal;color:#ffeb72;line-height:1.65;background:#292519;border-left:3px solid #e3c64c;padding:12px 14px;margin:10px 0;border-radius:5px;font-weight:500;overflow-wrap:anywhere}.v16-authored strong,.v152-authored strong{color:inherit;font-weight:750}.v16-reference{color:var(--muted);font-style:normal;font-size:.9rem}.v152-transition summary,.v152-recap summary,.v152-dialogue summary{color:#ffeb72}"),'high-contrast authored speech visual hierarchy');
const lum3593=hex=>{const rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2]};
assert.ok((lum3593('ffeb72')+0.05)/(lum3593('292519')+0.05)>=10,'authored rehearsal contrast at least 10:1');
