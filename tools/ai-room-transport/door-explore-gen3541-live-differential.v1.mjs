#!/usr/bin/env node
// Gen3545: fixed, read-only diagnostic of the Gen3541 publication failure; independent staged and analytics release identities.
// This command neither qualifies a release nor writes to a repository.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const OP='DOOR_EXPLORE_GEN3544_EXACT_ANALYTICS_MARKER_RECOVERY_20261202_001';
const RELEASE='e4f2b61e3d48d407b9c072a6071458b7ea957f68';
const GOVERNING='9d1ee140777d80bd1c4f6f8db05ee6cac55bc696';
const LIVE_RELEASE='9d1ee140777d80bd1c4f6f8db05ee6cac55bc696', LIVE_SURFACE='analytics';
const LIVE_MANIFEST='70ba90209591bdd320e7fe524f5474dc7f1c32b5e6785f2bea1928223569852b';
const REPOSITORY='https://github.com/smansfield635-create/smansfield635-create.github.io.git';
const PUBLIC='http://diamondgatebridge.com';
const SURFACE='door-explore';
const EXPECTED_PAYLOAD='7eb59eb9a23f422efbd57918778ba763aa2975b25947cbef7c272119e8a6c069';
const EXPECTED_MANIFEST='d2bb67936e7bb34fe03f6469757e38f1b4eae9a679c36dd2388f9eee137670b1';
const CHROME='158.0.8127.107',PUPPETEER='24.15.0';
const PROTECTED=Object.freeze({'assets/door-explore/earth-instrument-v2.mjs':'0e4c7ea68b386bc57fa2300e09118560588a9070','door/index.html':'0e8f2f3fd8daf4ff8d5e34c9ce2a97ff61c05327','explore/index.html':'75cc528f760c0822bad253d52ab4d3fafef1537c'});
const VIEWPORT=Object.freeze({width:720,height:1280,deviceScaleFactor:1});
const SELECTOR='[data-explore-carousel]', AUTHORITY='page-bound-v1';
const HASH=b=>createHash('sha256').update(b).digest('hex');
const WAIT=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const requireTrue=(value,label)=>{if(!value)throw Error(label);};
function args(argv){
  const o={};
  for(let i=0;i<argv.length;i+=2){
    const k=argv[i],v=argv[i+1];
    requireTrue(['--candidate-head','--execution-holder','--output'].includes(k)&&typeof v==='string'&&!Object.hasOwn(o,k),'CLOSED_ARGUMENTS_REQUIRED');o[k]=v;
  }
  requireTrue(o['--candidate-head']===RELEASE,'EXACT_RELEASE_HEAD_REQUIRED');
  requireTrue(/^[A-Z0-9][A-Z0-9_.:-]{2,127}$/.test(o['--execution-holder']||''),'EXECUTION_HOLDER_INVALID');
  requireTrue(o['--output']&&Object.keys(o).length===3,'OUTPUT_REQUIRED');return o;
}
function run(exe,argv,cwd,timeout=180000){
  const r=spawnSync(exe,argv,{cwd,encoding:'utf8',timeout,maxBuffer:16*1024*1024});
  if(r.status!==0||r.error)throw Error('FIXED_COMMAND_FAILED:'+exe+':'+String(r.error?.message||r.stderr||r.status).slice(-1400));
  return r.stdout.trim();
}
function git(root,...argv){return run('git',argv,root,360000);}
function materialize(root){
  fs.mkdirSync(root);git(root,'init','--quiet');git(root,'remote','add','origin',REPOSITORY);
  git(root,'-c','protocol.version=2','fetch','--no-tags','--depth=1','--filter=blob:none','origin',RELEASE);
  requireTrue(git(root,'rev-parse','FETCH_HEAD')===RELEASE,'FETCHED_RELEASE_HEAD_MISMATCH');
  const sparse=[path.posix.dirname('.github/ai-router/publication-surfaces/door-explore.json')];
  for(const dir of git(root,'ls-tree','-d','--name-only','FETCH_HEAD').split('\n')){
    if(['.github','preview','node_modules','h-earth-live-6d18e158'].includes(dir))continue;
    if(dir==='inspection'){
      for(const child of git(root,'ls-tree','-d','--name-only','FETCH_HEAD:inspection').split('\n')){
        if(child&&child!=='audralia-24057-exact')sparse.push('inspection/'+child);
      }
    }else if(dir)sparse.push(dir);
  }
  git(root,'sparse-checkout','init','--cone','--sparse-index');git(root,'sparse-checkout','set','--',...sparse);
  git(root,'checkout','--detach','FETCH_HEAD');requireTrue(git(root,'rev-parse','HEAD')===RELEASE,'MATERIALIZED_RELEASE_HEAD_MISMATCH');
  requireTrue(git(root,'config','--bool','index.sparse')==='true','SPARSE_INDEX_REQUIRED');
  requireTrue(git(root,'ls-files','--sparse').split('\n').length<20000,'SPARSE_INDEX_LIMIT');
  for(const [file,blob] of Object.entries(PROTECTED)){
    requireTrue(git(root,'rev-parse',RELEASE+':'+file)===blob,'PROTECTED_PRODUCT_BLOB_MISMATCH:'+file);
    requireTrue(git(root,'hash-object',file)===blob,'PROTECTED_MATERIALIZED_BLOB_MISMATCH:'+file);
  }
}
async function browserDependency(tmp,receipt){
  const deps=path.join(tmp,'deps');fs.mkdirSync(deps);fs.writeFileSync(path.join(deps,'package.json'),'{"private":true}\n');
  run('npm',['install','--no-save','--no-package-lock','--no-audit','--no-fund','puppeteer-core@'+PUPPETEER],deps,240000);
  const require=createRequire(path.join(deps,'package.json')),puppeteer=require('puppeteer-core');
  requireTrue(JSON.parse(fs.readFileSync(path.join(deps,'node_modules/puppeteer-core/package.json'),'utf8')).version===PUPPETEER,'PUPPETEER_VERSION_MISMATCH');
  let installed=null;
  for(const name of ['google-chrome','chrome','chromium']){
    try{const file=run('which',[name],deps,5000),version=run(file,['--version'],deps,5000);installed={file,version};if(version.includes(CHROME))break;}catch{}
  }
  let chosen=installed,downloadFailure=null;
  if(!chosen?.version.includes(CHROME)){
    try{
      const {install,Browser}=require('@puppeteer/browsers');
      const item=await install({browser:Browser.CHROME,buildId:CHROME,cacheDir:path.join(tmp,'chrome')});
      chosen={file:item.executablePath,version:run(item.executablePath,['--version'],deps,5000)};
      requireTrue(chosen.version.includes(CHROME),'DOWNLOADED_CHROME_VERSION_MISMATCH');
    }catch(e){downloadFailure=String(e.message||e).slice(0,800);chosen=installed;}
  }
  requireTrue(chosen?.file,'BROWSER_UNAVAILABLE');
  receipt.browser={requestedOriginalChrome:CHROME,observedChrome:chosen.version,originalVersionMatched:chosen.version.includes(CHROME),puppeteer:PUPPETEER,downloadFailure,viewport:VIEWPORT,launch:'unchanged exact-release launchSurfaceBrowser',freshBrowserPerCase:true};
  return {puppeteer,executablePath:chosen.file};
}
const allowedHost=u=>['diamondgatebridge.com','www.diamondgatebridge.com','127.0.0.1'].includes(new URL(u).hostname);
async function readFixed(url,limit=16*1024*1024){
  const chain=[];let current=url;
  for(let i=0;i<6;i++){
    requireTrue(allowedHost(current),'UNEXPECTED_REDIRECT_HOST');
    const res=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(20000)});
    chain.push({url:current,status:res.status,location:res.headers.get('location')});
    if(res.status>=300&&res.status<400&&res.headers.get('location')){
      await res.body?.cancel();current=new URL(res.headers.get('location'),current).href;continue;
    }
    requireTrue(res.ok,'HTTP_'+res.status+':'+current);
    const length=Number(res.headers.get('content-length')||0);requireTrue(length<=limit,'FIXED_RESPONSE_LIMIT');
    const chunks=[];let total=0;for await(const chunk of res.body){total+=chunk.length;requireTrue(total<=limit,'FIXED_RESPONSE_LIMIT');chunks.push(Buffer.from(chunk));}
    const bytes=Buffer.concat(chunks);
    return {chain,url:current,sha256:HASH(bytes),bytes:bytes.length,body:bytes,headers:{contentType:res.headers.get('content-type'),contentEncoding:res.headers.get('content-encoding'),cacheControl:res.headers.get('cache-control'),etag:res.headers.get('etag')}};
  }
  throw Error('REDIRECT_LIMIT');
}
function cleanResponse({body,...r}){return r;}
async function identity(base,stage){
  const marker=await readFixed(base+'/.well-known/dgb-release.json',65536),m=JSON.parse(marker.body.toString('utf8'));
  const out={marker:cleanResponse(marker),markerObject:m,products:{}};
  for(const [file,blob] of Object.entries(PROTECTED)){
    const route=file==='door/index.html'?'/door/':file==='explore/index.html'?'/explore/':'/'+file+'?v='+blob;
    const expected=HASH(fs.readFileSync(path.join(stage,file))),response=await readFixed(base+route);
    out.products[file]={blob,expectedSha256:expected,...cleanResponse(response),matchesExactStagedFile:response.sha256===expected};
  }
  return out;
}
function markerMatches(x,commit,surface,manifest){return x.markerObject.schema==='DGB_PUBLIC_RELEASE_MARKER_v3'&&x.markerObject.commit===commit&&x.markerObject.surface===surface&&x.markerObject.verificationManifestSha256===manifest;}
function productsMatch(x){return Object.keys(x.products).length===Object.keys(PROTECTED).length&&Object.entries(PROTECTED).every(([file,blob])=>x.products[file]?.blob===blob&&x.products[file]?.matchesExactStagedFile===true&&x.products[file]?.sha256===x.products[file]?.expectedSha256);}
function stableIdentity(before,after){return before.marker.sha256===after.marker.sha256&&Object.keys(PROTECTED).every(file=>before.products[file]?.sha256===after.products[file]?.sha256);}
function verifyIdentityPair(pair){
  requireTrue(markerMatches(pair.staged,RELEASE,SURFACE,EXPECTED_MANIFEST),'STAGED_RELEASE_MARKER_MISMATCH');
  requireTrue(markerMatches(pair.public,LIVE_RELEASE,LIVE_SURFACE,LIVE_MANIFEST),'LIVE_ANALYTICS_RELEASE_MARKER_MISMATCH');
  requireTrue(productsMatch(pair.staged)&&productsMatch(pair.public),'PROTECTED_RESPONSE_IDENTITY_MISMATCH');
}
async function pageCase({label,base,variant,browserFactory,runDeclaredInteractions,interactions,manifest,stage}){
  const browser=await browserFactory(),page=await browser.newPage(),responses=[],errors=[],failedRequests=[];
  try{
    await page.setViewport(VIEWPORT);
    if(variant==='reduced')await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    // Observe only; do not change the page's handlers or scroll implementation.
    await page.evaluateOnNewDocument(selector=>{
      const d={events:[],frames:[],scroll:[],focus:[],longTasks:[],lastKey:null};
      Object.defineProperty(window,'__gen3543Observation',{value:d,configurable:false});
      const target=()=>document.querySelector(selector);
      const sample=()=>{const el=target();return el?{t:performance.now(),left:el.scrollLeft,width:el.clientWidth,extent:el.scrollWidth-el.clientWidth}:null;};
      const push=(arr,x,max)=>{if(arr.length<max)arr.push(x);};
      window.addEventListener('focusin',e=>push(d.focus,{t:performance.now(),carousel:e.target===target(),tag:e.target?.tagName},16),true);
      window.addEventListener('keydown',e=>{
        if(e.key!=='ArrowRight')return;const el=target(),x={t:performance.now(),trusted:e.isTrusted,targetCarousel:e.target===el,activeCarousel:document.activeElement===el,initial:sample(),defaultPreventedAtCapture:e.defaultPrevented};
        push(d.events,x,8);d.lastKey=x.t;
        setTimeout(()=>{x.defaultPreventedAfterDispatch=e.defaultPrevented;},0);
        const frame=()=>{const s=sample();if(s){push(d.frames,s,500);if(s.t-d.lastKey<6000)requestAnimationFrame(frame);}};
        requestAnimationFrame(frame);
      },true);
      window.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&d.events.length)d.events.at(-1).defaultPreventedAtBubble=e.defaultPrevented;},false);
      window.addEventListener('scroll',e=>{if(e.target===target())push(d.scroll,sample(),200);},true);
      try{new PerformanceObserver(list=>{for(const e of list.getEntries())push(d.longTasks,{start:e.startTime,duration:e.duration},100);}).observe({type:'longtask',buffered:true});}catch{}
    },SELECTOR);
    page.on('pageerror',e=>{if(errors.length<30)errors.push({type:'pageerror',text:String(e.message||e).slice(0,600)});});
    page.on('console',e=>{if(e.type()==='error'&&errors.length<30)errors.push({type:'console',text:e.text().slice(0,600)});});
    page.on('requestfailed',q=>{if(failedRequests.length<40)failedRequests.push({url:q.url(),type:q.resourceType(),error:q.failure()?.errorText});});
    page.on('response',res=>{
      try{
        if(responses.length>=160||!allowedHost(res.url()))return;
        const req=res.request(),u=new URL(res.url()),headers=res.headers();
        responses.push({res,path:u.pathname+u.search,url:res.url(),status:res.status(),resourceType:req.resourceType(),fromCache:res.fromCache(),fromServiceWorker:res.fromServiceWorker(),mime:headers['content-type']||null,encoding:headers['content-encoding']||null,length:headers['content-length']||null});
      }catch{}
    });
    const requested=base+manifest.runtime.path,navStart=Date.now(),nav=await page.goto(requested,{waitUntil:'domcontentloaded',timeout:60000});
    requireTrue(allowedHost(page.url()),'UNEXPECTED_FINAL_PAGE_ORIGIN');
    const domContentLoadedMs=Date.now()-navStart;
    await page.waitForSelector(manifest.runtime.readySelector,{timeout:manifest.runtime.timeoutMs});
    let settledLoad=null;if(variant==='settled'){try{await page.waitForNetworkIdle({idleTime:1000,timeout:20000});settledLoad='NETWORK_IDLE_OBSERVED';}catch(e){settledLoad='NETWORK_IDLE_TIMEOUT:'+String(e.message||e).slice(0,160);}}
    const snap=()=>page.evaluate(selector=>{
      const el=document.querySelector(selector),s=getComputedStyle(el),rect=el.getBoundingClientRect();
      return {t:performance.now(),href:location.href,readyState:document.readyState,visibility:document.visibilityState,hasFocus:document.hasFocus(),activeElement:document.activeElement?.tagName,activeCarousel:document.activeElement===el,authority:el.dataset.carouselAuthority,spatialBound:el.dataset.spatialCarouselBound,keyMovedFlag:el.dataset.carouselKeyMoved||null,left:el.scrollLeft,clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,extent:el.scrollWidth-el.clientWidth,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},style:{overflowX:s.overflowX,scrollSnapType:s.scrollSnapType,scrollBehavior:s.scrollBehavior,direction:s.direction,display:s.display,visibility:s.visibility},cards:[...el.children].map(c=>({card:c.dataset.card||null,left:c.offsetLeft,width:c.offsetWidth,scrollSnapAlign:getComputedStyle(c).scrollSnapAlign})),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};
    },SELECTOR);
    const before=await snap();
    const interactionsStart=Date.now(),result=await runDeclaredInteractions(page,interactions),interactionElapsedMs=Date.now()-interactionsStart;
    const immediatelyAfter=await snap();
    // Distinguish an actual delayed directional displacement from a zero-movement result.
    await WAIT(6000);
    const after=await snap(),observation=await page.evaluate(()=>window.__gen3543Observation);
    const trace=observation.events[0],baseline=trace?.initial?.left;
    const maxDelta=Number.isFinite(baseline)?Math.max(after.left-baseline,...observation.frames.map(f=>f.left-baseline),...observation.scroll.filter(Boolean).map(f=>f.left-baseline)):null;
    const network=[];
    for(const record of responses){
      const {res,...meta}=record;let bodySha256=null,bodyBytes=null,bodyError=null,expectedStagedSha256=null;
      if(record.status===200&&['document','script','stylesheet','image','font','fetch','xhr'].includes(record.resourceType)){
        try{
          requireTrue(Number(record.length||0)<=32*1024*1024,'RESPONSE_BODY_LIMIT');
          let timer;const bytes=await Promise.race([res.buffer(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('RESPONSE_BODY_TIMEOUT')),3000);})]).finally(()=>clearTimeout(timer));
          requireTrue(bytes.length<=32*1024*1024,'RESPONSE_BODY_LIMIT');bodySha256=HASH(bytes);bodyBytes=bytes.length;
          const pathname=decodeURIComponent(new URL(record.url).pathname),rel=pathname.endsWith('/')?pathname.slice(1)+'index.html':pathname.slice(1);
          const f=path.resolve(stage,rel);
          if(f.startsWith(stage+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())expectedStagedSha256=HASH(fs.readFileSync(f));
        }catch(e){bodyError=String(e.message||e).slice(0,300);}
      }
      network.push({...meta,bodySha256,bodyBytes,bodyError,expectedStagedSha256,stagedFileMatches:expectedStagedSha256&&bodySha256?expectedStagedSha256===bodySha256:null});
    }
    return {label,variant,settledLoad,requested,finalUrl:page.url(),redirectChain:nav?.request().redirectChain().map(q=>({url:q.url(),status:q.response()?.status()??null}))||[],navigationStatus:nav?.status(),domContentLoadedMs,before,interactionElapsedMs,result,immediatelyAfter,after,actualTrustedArrowRight:trace?.trusted===true&&trace?.targetCarousel===true,baseline,maximumObservedDirectionalDelta:maxDelta,lateDirectionalMovement:!result.every(x=>x.ok)&&maxDelta>1,observation,network,failedRequests,errors};
  }finally{await browser.close();}
}
function compareResponses(staged,live){
  const byPath=new Map(staged.network.filter(x=>x.status===200&&x.bodySha256).map(x=>[x.path,x]));
  const matched=[],mismatches=[],unmatched=[];
  for(const x of live.network.filter(x=>x.status===200&&x.bodySha256)){
    const other=byPath.get(x.path);
    if(!other){unmatched.push(x.path);continue;}
    const row={path:x.path,staged:other.bodySha256,public:x.bodySha256};(row.staged===row.public?matched:mismatches).push(row);
  }
  return {matched,mismatches,unmatched,bodyCaptureErrors:{staged:staged.network.filter(x=>x.bodyError).map(x=>({path:x.path,error:x.bodyError})),public:live.network.filter(x=>x.bodyError).map(x=>({path:x.path,error:x.bodyError}))}};
}
async function main(){
  const opts=args(process.argv.slice(2)),out=path.resolve(opts['--output']),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gen3543-door-diagnostic-'));
  let server=null;
  const receipt={schema:'GEN3541_LIVE_DIFFERENTIAL_DIAGNOSTIC_RECEIPT_v1',operationId:OP,executionHolder:opts['--execution-holder'],candidateHead:RELEASE,governingHead:GOVERNING,status:'INCOMPLETE',qualificationCeiling:'READ_ONLY_CAUSAL_DIAGNOSTIC_NOT_PUBLICATION',protectedProductObjects:PROTECTED,sourceMutationPerformed:false,productMutationPerformed:false,workflowMutationPerformed:false,branchCreated:false,mergePerformed:false,deploymentPerformed:false,releasePerformed:false,publicationPerformed:false,ownerVisualDisposition:'PENDING_OWNER_REVIEW',experimentalDisposition:'HOLD_COLD_TAIL_QUALIFICATION',cases:[],causeAssessment:{disposition:'CAUSE_UNPROVEN'}};
  try{
    const repo=path.join(tmp,'release'),stage=path.join(tmp,'stage');
    materialize(repo);
    const preflight=await import(pathToFileURL(path.join(repo,'tools/publication-preflight.v1.mjs')).href);
    const verifier=await import(pathToFileURL(path.join(repo,'tools/publication-live-verify.mjs')).href);
    const payload=await preflight.buildPayload({repoRoot:repo,targetSha:RELEASE,surfaceId:SURFACE,stage});
    receipt.stagedPayload={bytes:payload.payloadBytes,digest:payload.payloadDigest,expectedDigest:EXPECTED_PAYLOAD,manifestSha256:payload.manifestSha256,expectedManifestSha256:EXPECTED_MANIFEST};
    requireTrue(payload.payloadDigest===EXPECTED_PAYLOAD&&payload.manifestSha256===EXPECTED_MANIFEST,'ORIGINAL_STAGED_PAYLOAD_IDENTITY_MISMATCH');
    const manifest=payload.manifest,interactions=verifier.validateDeclaredInteractions(manifest.runtime.interactions);
    requireTrue(interactions.length===1&&interactions[0].action.key==='ArrowRight'&&interactions[0].action.selector===SELECTOR&&interactions[0].timeoutMs===1500,'CANONICAL_INTERACTION_CHANGED');
    requireTrue(interactions[0].assertions.some(x=>x.type==='scrollLeftDelta'&&x.direction==='right'&&x.selector===SELECTOR)&&interactions[0].assertions.some(x=>x.type==='attributeEquals'&&x.name==='data-carousel-authority'&&x.value===AUTHORITY),'CANONICAL_ACCEPTANCE_CHANGED');
    const host=preflight.createLocalPublicationServer({stage,port:18782,surfaceId:SURFACE});server=host.server;
    await preflight.waitForLocalHttpServer({url:host.base+'/explore/',server});
    receipt.identity={staged:await identity(host.base,stage),public:await identity(PUBLIC,stage)};
    verifyIdentityPair(receipt.identity);
    const dependency=await browserDependency(tmp,receipt);
    const factory=()=>verifier.launchSurfaceBrowser({...dependency,surfaceId:SURFACE,scenePolicy:manifest.runtime.sceneQualification});
    const observe=(label,base,variant)=>pageCase({label,base,variant,browserFactory:factory,runDeclaredInteractions:verifier.runDeclaredInteractions,interactions,manifest,stage});
    const staged=await observe('staged-original-sequence',host.base,'original');receipt.cases.push(staged);
    const live=await observe('public-original-sequence',PUBLIC,'original');receipt.cases.push(live);
    receipt.responseComparison=compareResponses(staged,live);
    const productsDiffer=Object.entries(receipt.identity.public.products).filter(([,x])=>!x.matchesExactStagedFile).map(([p])=>p);
    const stagedPass=staged.result.every(x=>x.ok),livePass=live.result.every(x=>x.ok);
    const facts={stagedPass,livePass,productsDiffer,networkByteMismatches:receipt.responseComparison.mismatches.map(x=>x.path),stagedTrustedKey:staged.actualTrustedArrowRight,publicTrustedKey:live.actualTrustedArrowRight,stagedDelta:staged.result[0]?.scrollEvidence?.delta,publicDelta:live.result[0]?.scrollEvidence?.delta,publicLateMovement:live.lateDirectionalMovement,publicExtent:live.before.extent,originalBrowserMatched:receipt.browser.originalVersionMatched};
    if(!livePass&&stagedPass&&productsDiffer.length===0){
      // Diagnostic-only controlled comparisons on fresh pages: same actual key action.
      const settled=await observe('public-settled-load',PUBLIC,'settled');receipt.cases.push(settled);
      const reduced=await observe('public-reduced-motion',PUBLIC,'reduced');receipt.cases.push(reduced);
      facts.publicSettledPass=settled.result.every(x=>x.ok);facts.publicReducedPass=reduced.result.every(x=>x.ok);
      facts.publicSettledDelta=settled.result[0]?.scrollEvidence?.delta;facts.publicReducedDelta=reduced.result[0]?.scrollEvidence?.delta;
    }
    receipt.identityAfter={staged:await identity(host.base,stage),public:await identity(PUBLIC,stage)};
    verifyIdentityPair(receipt.identityAfter);
    requireTrue(stableIdentity(receipt.identity.staged,receipt.identityAfter.staged)&&stableIdentity(receipt.identity.public,receipt.identityAfter.public),'RELEASE_OR_PROTECTED_RESPONSE_CHANGED_DURING_CAPTURE');
    let disposition='CAUSE_UNPROVEN',finding='Inspect captured input, geometry, network identity and timing; no correction or release authority created.';
    if(productsDiffer.length||facts.networkByteMismatches.length){disposition='RESPONSE_IDENTITY_DIVERGENCE_OBSERVED';finding='Public decoded response identity differs from staged; causation requires identifying the affected behavioral dependency.';}
    else if(stagedPass&&!livePass&&live.lateDirectionalMovement&&live.actualTrustedArrowRight){disposition='LATE_DIRECTIONAL_MOVEMENT_OBSERVED';finding='Trusted public input produces directional motion after the canonical assertion fails; compare frame timing and controlled settled/reduced observations before correction.';}
    else if(stagedPass&&!livePass&&!live.actualTrustedArrowRight){disposition='PUBLIC_INPUT_DELIVERY_DIVERGENCE_OBSERVED';finding='Trusted ArrowRight targeted the staged carousel but was not observed at the public carousel; inspect focus trace.';}
    else if(stagedPass&&!livePass&&live.before.extent<=1){disposition='PUBLIC_SCROLL_EXTENT_DIVERGENCE_OBSERVED';finding='Public scrollable extent does not allow the required displacement.';}
    else if(stagedPass&&livePass){disposition='FAILURE_NOT_REPRODUCED';finding='Both unchanged canonical assertions passed in this matched diagnostic; original failure cause remains unproven.';}
    receipt.causeAssessment={disposition,finding,facts,rootCauseProven:false};
    receipt.status='DIFFERENTIAL_CAPTURED';
  }catch(e){receipt.status='FAIL_CLOSED';receipt.error=String(e.stack||e).slice(0,4000);process.exitCode=1;}
  finally{
    if(server&&server.exitCode===null)server.kill('SIGTERM');
    fs.writeFileSync(out,JSON.stringify(receipt,null,2)+'\n');
    fs.rmSync(tmp,{recursive:true,force:true});
  }
}
await main();
