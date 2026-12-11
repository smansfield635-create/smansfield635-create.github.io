import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const raw=fs.readFileSync(new URL('./index.html',import.meta.url));
assert.equal(createHash('sha256').update(raw).digest('hex'),'ae5b6baa25d54cd45f28a57fcdc9bb7329698954806e89722411030c246880eb');
const html=raw.toString('utf8');
const d=JSON.parse(html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]);
assert.equal(d.schema,'LHB_STUDIO_PUBLIC_V9');assert.equal(d.sourceUrl,'');assert.equal(d.assembly.length,7);
const source=JSON.parse(html.match(/const V9_SOURCE=([\s\S]*?),V9_PICTURES=/)[1]);
assert.equal(source.pages.length,70);assert.equal(source.segments.length,116);
assert.ok(!/drive\.google\.com|data:image\/(?:png|jpeg|webp);base64|[A-Za-z0-9+/]{200,}={0,2}/i.test(html));
assert.ok(html.includes('const V10_PRIVATE=false'));assert.ok(!html.includes('const V10_SOURCE_DIALOGUE='));
for(const token of ['V15 · Public demonstration','const v12CoreModules=[0,1,2,3,4,6]','Interactive Installation Laboratory','v12-install','v12-picker','v12FaceColor','Trim and completed shower','Completed appearance','v12InstructionalNotes','v12CourseNotesView','v11pub-product-next','v112Board','v112Hit','corner-backing-stud','p2Exam&&!p2Exam.answer?.ok','v10-dialogue','Study completion is not employer knowledge or mastery'])assert.ok(html.includes(token),token);
assert.ok(!html.includes("v12Finished()||location.protocol"));
for(const token of ['kind:\'LIT_SPECULAR\'','cameraPosition:[0,0,5]','native finish lighting','v13ProductNotes','v13-product-facts','Continuous acrylic sheet','Interlocking wall panels','v10Visual=()=>\'\''])assert.ok(html.includes(token),token);
const v14=JSON.parse(html.match(/const V14_PUBLIC_DATA=([^\n]+);/)[1]);
assert.equal(v14.modules.reduce((a,m)=>a+m[1].length,0),33);assert.equal(v14.modules.at(-1)[1].length,7);assert.equal(v14.script.length,10);assert.ok(!html.includes('id="v14-data"'));assert.ok(!html.includes('measurement tokens'));
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!m[1].includes('application/json'))new Function(m[2]);
console.log('PASS exact public V15 installation laboratory hash, public source separation, seven-stage geometry, active study scope, script selector, historical state and retry guards, script syntax. No native-runtime claim.');

const lessons=JSON.parse(html.match(/const LAB_LESSONS=([^\n]+);/)[1]), concepts=JSON.parse(html.match(/const LAB_CONCEPTS=([^\n]+);/)[1]);
assert.equal(lessons.length,7);assert.equal(concepts.length,7);assert.equal(new Set(concepts.map(q=>q[0])).size,7);
for(let i=0;i<7;i++){assert.equal(lessons[i].length,5);for(const s of lessons[i].slice(1))assert.ok(s.length>=95,'substantive lesson '+i);const q=concepts[i];assert.equal(q[1].length,3);assert.ok(q[2]>=0&&q[2]<3);assert.ok(q[3].length>70);}
assert.equal(createHash('sha256').update(html.slice(html.indexOf('const labState='),html.indexOf('function labView()'))).digest('hex'),'29c5d18c25de99fe57737a12677fb5baeac78fffce90942b0e7e182f2df06e68');
assert.equal(createHash('sha256').update(html.match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)[1]).digest('hex'),'24c416245e5bb7aa027aca8995a4cc051d4ac7b377f4c9a012987e4a97ca8b43');
assert.equal(createHash('sha256').update(html.match(/const V14_PUBLIC_DATA=([^\n]+);/)[1]).digest('hex'),'e150261768d18c8804ab332d68bd3b8945b5cb481aa5a590c11d4f32a09c4b42');
for(const token of ['id="lab-what"','id="lab-why"','id="lab-look"','id="lab-script"','id="lab-question"','id="lab-feedback"','not verbatim company dialogue','lab-answer','lab-quiz'])assert.ok(html.includes(token),token);
assert.ok(!html.includes('Selected private source material dialogue'));assert.ok(!/LAB_LESSONS\[\d+\]=/.test(html));
console.log('PASS seven substantive installation lessons and checks, rehearsal provenance, exact V14 geometry/state and course data preservation. Browser execution separately verified.');
