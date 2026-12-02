import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateDeclaredInteractions,runDeclaredInteractions} from './publication-live-verify.mjs';

const validClick=[{
  name:'click changes state',
  action:{type:'click',selector:'#next'},
  assertions:[{type:'attributeEquals',selector:'#state',name:'data-active',value:'true'}]
}];
const validKey=[{
  name:'keyboard changes state',
  action:{type:'key',selector:'#root',key:'ArrowRight'},
  assertions:[{type:'textContains',selector:'#state',value:'ready'}]
}];

assert.equal(validateDeclaredInteractions(undefined).length,0);
assert.equal(validateDeclaredInteractions(validClick).length,1);
assert.equal(validateDeclaredInteractions(validKey).length,1);

assert.throws(
  ()=>validateDeclaredInteractions([{name:'bad',action:{type:'hover',selector:'#x'},assertions:[{type:'exists',selector:'#x'}]}]),
  /unsupported type/
);
assert.throws(
  ()=>validateDeclaredInteractions([{name:'script',action:{type:'script',selector:'#x',code:'alert(1)'},assertions:[{type:'exists',selector:'#x'}]}]),
  /unsupported type/
);
assert.throws(
  ()=>validateDeclaredInteractions([{name:'extra',action:{type:'click',selector:'#x',eval:'1+1'},assertions:[{type:'exists',selector:'#x'}]}]),
  /unsupported field/
);

const makePage=({assertionPass=true}={})=>{
  const calls=[];
  return {
    calls,
    keyboard:{press:async key=>calls.push(['key',key])},
    waitForSelector:async selector=>calls.push(['wait',selector]),
    click:async selector=>calls.push(['click',selector]),
    focus:async selector=>calls.push(['focus',selector]),
    waitForFunction:async()=>{calls.push(['assert']);if(!assertionPass)throw new Error('assertion failed');},
    evaluate:async()=>null // Existing failure diagnostics read Harvest state when an interaction fails.
  };
};

const clickPage=makePage();
const clickResult=await runDeclaredInteractions(clickPage,validClick);
assert.equal(clickResult[0].ok,true);
assert.deepEqual(clickPage.calls.slice(0,2),[['wait','#next'],['click','#next']]);

const keyPage=makePage();
const keyResult=await runDeclaredInteractions(keyPage,validKey);
assert.equal(keyResult[0].ok,true);
assert.deepEqual(keyPage.calls.slice(0,3),[['wait','#root'],['focus','#root'],['key','ArrowRight']]);

const failingPage=makePage({assertionPass:false});
const failingResult=await runDeclaredInteractions(failingPage,validClick);
assert.equal(failingResult[0].ok,false);
assert.match(failingResult[0].error,/assertion failed/);

// Exercise the actual verifier callback against changing scroll positions. Focus
// moves the element first: the baseline must be sampled after focus, before key.
const scrollInteraction=(direction='right')=>[{name:'directional carousel movement',action:{type:'key',selector:'#carousel',key:direction==='right'?'ArrowRight':'ArrowLeft'},assertions:[{type:'scrollLeftDelta',selector:'#carousel',direction},{type:'attributeEquals',selector:'#carousel',name:'data-carousel-authority',value:'page-bound-v1'}],timeoutMs:1500}];
const scrollPage=({before=200,samples=[200,200,601],authority='page-bound-v1',flag='false',missingBaseline=false,missingAfter=false}={})=>{
  const page=makePage();let current=0,focused=false,keyed=false;
  const element={get scrollLeft(){return current;},getAttribute:name=>name==='data-carousel-authority'?authority:name==='data-carousel-key-moved'?flag:null};
  const withDocument=async fn=>{const old=globalThis.document;try{globalThis.document={querySelector:selector=>selector==='#carousel'&&!(missingBaseline&&!keyed)&&!(missingAfter&&keyed)?element:null};return await fn();}finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}};
  page.focus=async()=>{focused=true;current=before;page.calls.push(['focus','#carousel']);};
  page.keyboard.press=async key=>{assert.equal(focused,true);keyed=true;page.calls.push(['key',key]);};
  page.evaluate=async(fn,...args)=>withDocument(()=>fn(...args));
  page.waitForFunction=async(fn,options,...args)=>{assert.equal(keyed,true);assert.equal(options.timeout,1500);for(const value of samples){current=value;const result=await withDocument(()=>fn(...args));if(result)return {jsonValue:async()=>result,dispose:async()=>{}};}throw Error('directional assertion timeout');};
  return page;
};
const scrollCases=[
  ['SCROLL_DELAYED_RIGHT_FLAG_FALSE_PASS',{},'right',true,401],
  ['SCROLL_IMMEDIATE_RIGHT_PASS',{samples:[601]},'right',true,401],
  ['SCROLL_WRONG_DIRECTION_REJECTED',{samples:[199,0]},'right',false,-200],
  ['SCROLL_STALE_TRUE_FLAG_NO_MOVEMENT_REJECTED',{samples:[200,200],flag:'true'},'right',false,0],
  ['SCROLL_ONE_PIXEL_REJECTED',{samples:[201]},'right',false,1],
  ['SCROLL_MISSING_AUTHORITY_REJECTED',{authority:null},'right',false,401],
  ['SCROLL_WRONG_AUTHORITY_REJECTED',{authority:'other'},'right',false,401],
  ['SCROLL_MISSING_BASELINE_REJECTED',{missingBaseline:true},'right',false,null],
  ['SCROLL_MISSING_TARGET_AFTER_KEY_REJECTED',{missingAfter:true},'right',false,null],
  ['SCROLL_LEFT_PASS',{before:601,samples:[601,200]},'left',true,-401],
  ['SCROLL_LEFT_WRONG_DIRECTION_REJECTED',{before:200,samples:[601]},'left',false,401]
];
for(const [name,options,direction,ok,delta] of scrollCases){
  const [result]=await runDeclaredInteractions(scrollPage(options),scrollInteraction(direction));
  assert.equal(result.ok,ok,name+' '+JSON.stringify(result));
  assert.equal(result.scrollEvidence.delta,delta,name);
  assert.equal(result.scrollEvidence.before,options.missingBaseline?null:options.before??200,name);
  assert.equal(result.scrollEvidence.direction,direction,name);
}
for(const alter of [
  q=>{q.action={type:'click',selector:'#carousel'};},
  q=>{q.action.key='ArrowLeft';},
  q=>{q.assertions[0].selector='#other';},
  q=>{q.assertions[0].direction='any';},
  q=>{q.assertions[0].script='return true';},
  q=>{q.assertions.push({...q.assertions[0]});}
]){const q=scrollInteraction();alter(q[0]);assert.throws(()=>validateDeclaredInteractions(q),/INTERACTION_CONTRACT_INVALID/);}

// Execute the actual declared-interaction layout callback against deterministic DOM rectangles.
// Do not duplicate its implementation or mock its pass/fail verdict.
const harvestInteraction=[{name:'Switch to Generosity and Love',action:{type:'click',selector:'#love'},assertions:[{type:'exists',selector:'#harvest-stage'}]}];
const rect=(x,y,width,height)=>{const r={x,y,width,height,left:x,top:y,right:x+width,bottom:y+height};return {...r,toJSON:()=>r};};
const aspect=1672/941;
const makeHarvestPage=({width=720,height=1280,composition=rect(720*.76-1280*aspect*.76,0,1280*aspect,1280),sky='none',hudHeight=46,collapsed='true',position='absolute',controls='none',frameRect,stageRect,motionToggle=false}={})=>{
  const page=makePage(),outer=rect(0,0,width,height),view={getBoundingClientRect:()=>composition},main={},control={};
  const hud={getBoundingClientRect:()=>rect(16,112,317,hudHeight),dataset:{collapsed}};
  const doc={querySelector:s=>({'#view':view,'main':main,'.controls':control}[s]??null),defaultView:{getComputedStyle:(el,pseudo)=>el===main&&pseudo==='::before'?{backgroundImage:sky,filter:'none'}:{display:controls}},documentElement:{className:'harvest-embedded'}};
  const frame={contentDocument:doc,getBoundingClientRect:()=>frameRect??outer};
  const stage={getBoundingClientRect:()=>stageRect??outer,querySelector:s=>s==='iframe'?frame:null,dataset:{state:'ready',playing:'true'}};
  const world={getBoundingClientRect:()=>outer};
  const document={querySelector:s=>({'#harvest-stage':stage,'#love-world':world,'#love-world-hud':hud,'#harvest-motion-toggle':motionToggle?{}:null}[s]??null)};
  page.evaluate=async fn=>{const oldDoc=globalThis.document,oldStyle=globalThis.getComputedStyle;try{globalThis.document=document;globalThis.getComputedStyle=()=>({position});return fn();}finally{if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;if(oldStyle===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldStyle;}};
  return page;
};
const harvestCases=[
  ['PORTRAIT_FULL_HEIGHT_PASS',{},true],
  ['PORTRAIT_TWO_PIXEL_TOLERANCE_PASS',{composition:rect(-1000,1,1280*aspect,1280)},true],
  ['PORTRAIT_LEGACY_79_PERCENT_UNDERCOVERAGE_REJECTED',{composition:rect(-800,1280*.21,1280*.79*aspect,1280*.79),sky:'url("art.png")'},false],
  ['PORTRAIT_TOP_UNDERCOVERAGE_REJECTED',{composition:rect(-1000,3,1280*aspect,1280)},false],
  ['PORTRAIT_BOTTOM_UNDERCOVERAGE_REJECTED',{composition:rect(-1000,-3,1280*aspect,1280)},false],
  ['PORTRAIT_HORIZONTAL_UNDERCOVERAGE_REJECTED',{composition:rect(3,0,1280*aspect,1280)},false],
  ['PORTRAIT_RIGHT_UNDERCOVERAGE_REJECTED',{composition:rect(717-1280*aspect,0,1280*aspect,1280)},false],
  ['PORTRAIT_STATIC_BACKDROP_REJECTED',{sky:'url("art.png")'},false],
  ['PORTRAIT_OTHER_STATIC_IMAGE_REJECTED',{sky:'url("other.png")'},false],
  ['PORTRAIT_ASPECT_DISTORTION_REJECTED',{composition:rect(-1000,0,2000,1280)},false],
  ['DESKTOP_UNCHANGED_PASS',{width:1280,height:720,composition:rect(0,0,720*aspect,720),sky:'url("art.png")'},true],
  ['DESKTOP_TOP_UNDERCOVERAGE_REJECTED',{width:1280,height:720,composition:rect(0,3,720*aspect,720)},false],
  ['FRAME_FILL_REJECTED',{frameRect:rect(0,0,719,1270)},false],
  ['STAGE_WORLD_FILL_REJECTED',{stageRect:rect(0,0,720,1270)},false],
  ['HUD_COMPACTNESS_REJECTED',{hudHeight:160},false],
  ['HUD_EXPANSION_REJECTED',{collapsed:'false'},false],
  ['HUD_NONOVERLAY_REJECTED',{position:'relative'},false],
  ['CONTROLS_VISIBLE_REJECTED',{controls:'block'},false],
  ['MOTION_TOGGLE_REJECTED',{motionToggle:true},false]
];
for(const [name,options,expected] of harvestCases){
  const [result]=await runDeclaredInteractions(makeHarvestPage(options),harvestInteraction);
  assert.equal(result.ok,expected,name+' '+JSON.stringify(result));
  if(!expected)assert.match(result.error,/HARVEST_FULL_BLEED_LAYOUT_FAILED/,name);
}

const verifierSource=fs.readFileSync(new URL('./publication-live-verify.mjs',import.meta.url),'utf8');
assert.match(verifierSource,/requireEvidenceCarouselInteraction/);
assert.match(verifierSource,/verifyEvidenceCarousel/);
assert.match(verifierSource,/EVIDENCE_CAROUSEL_INTERACTION_FAILED/);

console.log(JSON.stringify({
  schema:'PUBLICATION_INTERACTION_VERIFIER_SELF_TEST_v1',
  result:'PASS',
  checks:[
    'VALID_CLICK_PASS',
    'VALID_KEY_PASS',
    'FAILED_ASSERTION_FAIL_CLOSED',
    'UNSUPPORTED_ACTION_REJECTED',
    'EXECUTABLE_ACTION_REJECTED',
    'LEGACY_NO_INTERACTIONS_ACCEPTED',
    'EVIDENCE_INTERACTION_COMPATIBILITY_PRESERVED',
    ...scrollCases.map(([name])=>name),
    'SCROLL_INVALID_DECLARATIONS_REJECTED',
    ...harvestCases.map(([name])=>name)
  ]
},null,2));
