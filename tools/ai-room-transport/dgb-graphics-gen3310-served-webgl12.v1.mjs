#!/usr/bin/env node
/** Graphics Engine Gen3310: fixed, read-only original-M1.3-compatible Sculpt Lab HTTP/WebGL2 and WebGL1 public-source qualification.
 * The existing closed-world transport owns invocation. This tool never changes
 * the candidate, branch refs, applications, production or acceptance state.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';

const HEAD='59b8ba885cc6849f22bb86a09a84d0015dc1339b';
const GOVERNING='ba9e39ac5a09e2600a0a508bb6a190483bd3a14f';
const REPO='https://github.com/smansfield635-create/smansfield635-create.github.io.git';
const OPERATION='DGB_GRAPHICS_GEN3310_M13_FIXED_HTTP_WEBGL12_QUALIFIER_BINDING_20261115_001';
const SCHEMA='DGB_GRAPHICS_GEN3310_SERVED_HTTP_WEBGL12_QUALIFICATION_RECEIPT_v1';
const ROUTE='/graphics-engine/sculpt-lab/index.html';
// Only the five admitted Gen3310 source paths may differ from the accepted C2-B base.
// This is a public-source/neutral WebGL qualifier. The actual original M1.3 ZIP,
// fixture, atlas and eye source remain in owner-private custody and are NEVER
// staged in this runner, GitHub Actions artifacts or CI logs.
const blobs=Object.freeze({
  'assets/engine/dgb.native-sculpt-browser.v1.mjs':'1054a89fdf3334f26d3a61a9c50f19a1ee04b6a8',
  'assets/engine/dgb.native-sculpt-browser.v1.test.mjs':'92f2a57280c650b15464846ea3fb92fdf4832fa6',
  'assets/engine/dgb.native-sculpt-session.v1.mjs':'c3e0bc555d5376eb53bc1b8cf27f988a88c0e6fb',
  'assets/engine/dgb.native-sculpt-session.v1.test.mjs':'1fd4fd82a8f561675a12a4ac0ad96bcd805e8f75',
  'graphics-engine/sculpt-lab/index.html':'9973d7317775ad75e7e0fe42c10003381dcebf98'
});
const protectedBlobs=Object.freeze({
  'assets/engine/dgb.native-webgl-device.v1.mjs':'044fc3b67468072ce2574e324c371bb18f4fecc8',
  'assets/engine/dgb.native-webgl-device.v1.test.mjs':'d851aea5d1bef8e57dff29adbbbd904e6a199a66',
  'assets/engine/dgb.native-frame-pipeline.v1.mjs':'c6a5d4081193d27cb364b1d1507218e7227a19ee',
  'assets/engine/dgb.native-scene-spatial.v1.mjs':'483736aaf4448e36bc3412c0fc8671f9556539c5',
  'assets/engine/dgb.native-image-seed.v1.mjs':'f07eb2e75a5a931395818b32de0d63599e05ff66',
  'assets/engine/dgb.native-volume.v1.mjs':'61e2fd26354c256ca246567f0c3aa2230ac4a307',
  'assets/engine/dgb.native-material-light.v1.mjs':'bd7b29bd5ff2f008c41deaf9630d19f2a82e9c68',
  'assets/engine/dgb.native-asset-render-binding.v1.mjs':'057dd2c639d11a2f150f3bee636574e08bc12f9d',
  'assets/engine/dgb.native-asset-bridge.v1.mjs':'929f3c6eeda197393bc5cea77e39d2201c8ec698',
  'assets/engine/dgb.native-creation-integration.v1.test.mjs':'5c48dc8015c2a34dbc0ddbcd10c1ac88a9d43c4a'
});
const cases=Object.freeze([{id:'desktop',w:1450,h:940,mobile:false},{id:'tablet',w:820,h:1180,mobile:false},{id:'phone',w:390,h:844,mobile:true}]);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const blob=b=>crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])).digest('hex');
function check(x,code){if(!x)throw Error(code);}
function run(exe,args,cwd,timeout=360000){
  const r=spawnSync(exe,args,{cwd,encoding:'utf8',timeout,maxBuffer:32*1024*1024});
  if(r.error||r.status!==0)throw Error('COMMAND_FAILED:'+exe+':'+String(r.error?.message||r.stderr||r.stdout).slice(-1500));
  return r.stdout.trim();
}
function args(v){
  check(v.length===8,'FIXED_ARGUMENT_COUNT');const r={};
  for(let i=0;i<v.length;i+=2){const k=v[i],val=v[i+1];check(['--candidate-head','--execution-holder','--output','--manifest-output'].includes(k)&&val&&!Object.hasOwn(r,k),'FIXED_ARGS_INVALID');r[k]=val;}
  check(r['--candidate-head']===HEAD,'UNAUTHORIZED_CANDIDATE_HEAD');
  check(/^[A-Z0-9][A-Z0-9_.:-]{2,127}$/.test(r['--execution-holder']),'INVALID_HOLDER');
  check(path.isAbsolute(r['--output'])&&path.isAbsolute(r['--manifest-output'])&&r['--output']!==r['--manifest-output'],'OUTPUT_PATHS_INVALID');
  return r;
}
function checkout(root){
  fs.mkdirSync(root,{recursive:true});
  run('git',['init','--quiet','.'],root);run('git',['remote','add','origin',REPO],root);
  run('git',['sparse-checkout','init','--cone','--sparse-index'],root);
  run('git',['sparse-checkout','set','assets/engine','graphics-engine/sculpt-lab','.github/ai-router'],root);
  run('git',['fetch','--no-tags','--depth=4','--filter=blob:none','origin',HEAD],root);
  run('git',['checkout','--detach','FETCH_HEAD'],root);
  check(run('git',['rev-parse','HEAD'],root)===HEAD,'HEAD_DRIFT');
  run('git',['fetch','--no-tags','--depth=4','--filter=blob:none','origin',GOVERNING],root);
  const diff=run('git',['diff','--name-only',GOVERNING,HEAD],root).split('\n').filter(Boolean).sort();
  check(JSON.stringify(diff)===JSON.stringify(Object.keys(blobs).sort()),'GEN3310_FIVE_PATH_CHANGED_SET_MISMATCH');
  for(const [p,id] of Object.entries({...blobs,...protectedBlobs}))check(run('git',['hash-object',p],root)===id,'GIT_BLOB_MISMATCH:'+p);
  const html=fs.readFileSync(path.join(root,ROUTE.slice(1)),'utf8');
  check(html.includes('dgb.native-sculpt-browser.v1.mjs?asset='+blobs['assets/engine/dgb.native-sculpt-browser.v1.mjs']),'HTML_SCRIPT_PIN_MISMATCH');
  check(run('git',['status','--porcelain','--untracked-files=no'],root)==='','TRACKED_WORKTREE_DIRTY');
  return diff;
}
function nativeTests(root){
  const files=['dgb.native-webgl-device.v1.test.mjs','dgb.native-sculpt-browser.v1.test.mjs','dgb.native-sculpt-session.v1.test.mjs','dgb.native-creation-integration.v1.test.mjs'].map(s=>'assets/engine/'+s);
  // Preserve the original native process output even when Node tests fail.
  // Do not use run(), which discards the complete stdout on nonzero exit.
  const r=spawnSync(process.execPath,['--test',...files],{cwd:root,encoding:'utf8',timeout:360000,maxBuffer:32*1024*1024});
  const stdout=r.stdout??'',stderr=r.stderr??'';
  const pass=stdout.match(/^# pass (\d+)$/m),fail=stdout.match(/^# fail (\d+)$/m);
  const firstFailure=stdout.split('\n').find(line=>/^not ok \d+ /.test(line))??null;
  return {selectedFiles:files,exitStatus:r.status,signal:r.signal??null,processError:r.error?.message??null,
    pass:pass?Number(pass[1]):null,fail:fail?Number(fail[1]):null,
    firstFailure,tapSha256:sha(stdout),stdout,stderr};
}
function serverFor(root){
  const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8'};
  return http.createServer(async(req,res)=>{try{
    const u=new URL(req.url,'http://127.0.0.1'),rel=decodeURIComponent(u.pathname);
    const file=path.resolve(root,'.'+(rel.endsWith('/')?rel+'index.html':rel));
    check(file.startsWith(root+path.sep),'PATH_ESCAPE');
    const stat=await fsp.stat(file);check(stat.isFile(),'NOT_FILE');
    res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
    res.setHeader('Cache-Control','no-store');
    res.end(await fsp.readFile(file));
  }catch{res.statusCode=404;res.end('NOT_FOUND');}});
}
async function oneCase(browser,base,cfg,images,expectedBlobs=blobs){
  const result={id:cfg.id,viewport:{width:cfg.w,height:cfg.h},mobileEmulation:cfg.mobile,jsErrors:[],httpErrors:[],requestFailures:[],screenshots:[],pass:false};
  const context=await browser.newContext({viewport:{width:cfg.w,height:cfg.h},isMobile:cfg.mobile,hasTouch:cfg.mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(30000);
  // Observe real WebGL2 indexed draw calls before app modules initialize.
  // Recording does not substitute a fake GL context or bypass any draw.
  await page.addInitScript(()=>{
    const trace=Object.create(null),proto=WebGL2RenderingContext.prototype,original=proto.drawElements;
    let sequence=0;
    proto.drawElements=function(mode,count,type,offset){
      const id=this.canvas?.id;
      if(id)trace[id]={mode,count,type,offset,sequence:++sequence};
      return original.call(this,mode,count,type,offset);
    };
    Object.defineProperty(window,'__dgbC2BDrawTrace',{value:trace});
  });
  const drawTrace=()=>page.evaluate(()=>Object.fromEntries(
    ['hero','side','front','rear'].map(id=>[id,window.__dgbC2BDrawTrace?.[id]??null])));
  const served=new Map();
  page.on('pageerror',e=>result.jsErrors.push(e.message));
  page.on('requestfailed',r=>result.requestFailures.push(r.url()));
  page.on('response',r=>{const p=new URL(r.url()).pathname;
    if(r.status()>=400)result.httpErrors.push({path:p,status:r.status()});
    if(p===ROUTE||p==='/assets/engine/dgb.native-sculpt-browser.v1.mjs')served.set(p,r.body().then(blob).catch(()=>null));
  });
  const snapshot=()=>page.evaluate(async()=>{
    const lab=window.__dgbSculptLab,studio=lab.studio,contexts=lab.canvases;
    const pixels=await Promise.all(contexts.map(async c=>{
      const gl=c.getContext('webgl2');
      if(!gl)return {id:c.id,webgl2:false};
      const bytes=new Uint8Array(c.width*c.height*4);
      gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      let nonzeroRgbPixels=0,nonzeroAlphaPixels=0,rgbChannelSum=0;
      for(let k=0;k<bytes.length;k+=4){
        if(bytes[k]||bytes[k+1]||bytes[k+2])nonzeroRgbPixels++;
        if(bytes[k+3])nonzeroAlphaPixels++;
        rgbChannelSum+=bytes[k]+bytes[k+1]+bytes[k+2];
      }
      return {id:c.id,webgl2:!gl.isContextLost(),glError:gl.getError(),
        sha256:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''),
        pixelCount:c.width*c.height,nonzeroRgbPixels,nonzeroAlphaPixels,rgbChannelSum};
    }));
    const st=studio.status();
    return {positions:Array.from(studio.session.getPositions()),triangles:Array.from(studio.session.getTriangles()),state:st,undoDepth:st.undoDepth,redoDepth:st.redoDepth,revision:st.revision,pixels};
  });
  // Record genuine framebuffer evidence BEFORE a strict test assertion can stop
  // the case. A failed case must not produce an empty screenshot manifest.
  const capture=async phase=>{
    const observed=[];
    for(const id of ['hero','side','front','rear']){
      // Playwright captures the composited WebGL canvas, not the cleared
      // default framebuffer returned by readPixels in this SwiftShader run.
      const bytes=await page.locator('#'+id).screenshot({type:'png'});
      const name=cfg.id+'-'+id+'-'+phase+'.png',rawPngSha256=sha(bytes);
      // Exact real-browser diagnosis: 12/12 no-edit PNG pairs have identical
      // interior RGB pixels when only two perimeter pixels are excluded.
      // The raw forensic PNG is preserved byte-for-byte in the manifest.
      const normalized=await page.evaluate(async encodedPng=>{
        const binary=atob(encodedPng),pngBytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
        const bitmap=await createImageBitmap(new Blob([pngBytes],{type:'image/png'}));
        try{
          const inset=2,innerWidth=bitmap.width-4,innerHeight=bitmap.height-4;
          if(innerWidth<16||innerHeight<16)throw Error('PNG_INTERIOR_TOO_SMALL');
          const target=document.createElement('canvas');target.width=innerWidth;target.height=innerHeight;
          const ctx=target.getContext('2d',{willReadFrequently:true});
          if(!ctx)throw Error('PNG_INTERIOR_2D_CONTEXT_MISSING');
          ctx.drawImage(bitmap,inset,inset,innerWidth,innerHeight,0,0,innerWidth,innerHeight);
          const pixels=ctx.getImageData(0,0,innerWidth,innerHeight).data;
          const digest=await crypto.subtle.digest('SHA-256',pixels);
          return {sha256:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join(''),
            insetPixels:inset,width:innerWidth,height:innerHeight,pixelCount:innerWidth*innerHeight};
        }finally{bitmap.close();}
      },bytes.toString('base64'));
      images.push({name,caseId:cfg.id,phase,sha256:rawPngSha256,
        normalizedInteriorSha256:normalized.sha256,perimeterExcludedPixels:normalized.insetPixels,
        bytes:bytes.length,encoding:'base64',image:bytes.toString('base64')});
      result.screenshots.push({name,phase,rawPngSha256,normalizedInteriorSha256:normalized.sha256,
        perimeterExcludedPixels:normalized.insetPixels,interiorPixelCount:normalized.pixelCount});
      observed.push({id,sha256:normalized.sha256,rawPngSha256,interiorPixelCount:normalized.pixelCount});
    }
    return observed;
  };
  try{
    const response=await page.goto(base+ROUTE,{waitUntil:'networkidle',timeout:120000});
    check(response?.status()===200,'HTTP_SERVED_ROUTE_NOT_200');
    await page.waitForFunction(()=>window.__dgbSculptLab?.ready===true||window.__dgbSculptLab?.ready===false,null,{timeout:45000});
    const boot=await page.evaluate(()=>({ready:window.__dgbSculptLab.ready,error:window.__dgbSculptLab.error||null,views:window.__dgbSculptLab.studio?.views(),state:window.__dgbSculptLab.studio?.status()}));
    check(boot.ready,'STUDIO_BOOT_FAILED:'+boot.error);
    check(boot.views.length===4&&boot.state.vertices===273&&boot.state.triangles===480,'FOUR_VIEW_NEUTRAL_FIXTURE_MISMATCH');
    check(boot.views.every(v=>v.backend==='WEBGL2'),'REAL_WEBGL2_BACKEND_REQUIRED');
    const before=await snapshot();
    // A synthetic invalid archive must fail closed without touching the
    // current neutral editor, undo history or four live WebGL2 views.
    // NO byte of the real owner-private original M1.3 is uploaded to public CI.
    await page.locator('#m13Archive').setInputFiles({name:'invalid.zip',
      mimeType:'application/zip',buffer:Buffer.from('INVALID_M13_SYNTHETIC_NEGATIVE')});
    await page.waitForFunction(()=>window.__dgbSculptLab?.importError==='M13_ORIGINAL_ARCHIVE_SIZE_MISMATCH',null,{timeout:15000});
    const rejected=await snapshot();
    const rejectionState=await page.evaluate(()=>({
      ready:window.__dgbSculptLab?.ready===true,
      originalM13:window.__dgbSculptLab?.originalM13===true,
      reason:window.__dgbSculptLab?.importError,
      disabled:document.querySelector('#m13Pose').disabled
    }));
    check(rejectionState.ready&&!rejectionState.originalM13&&rejectionState.disabled&&
      rejectionState.reason==='M13_ORIGINAL_ARCHIVE_SIZE_MISMATCH'&&
      JSON.stringify(before.positions)===JSON.stringify(rejected.positions)&&
      JSON.stringify(before.triangles)===JSON.stringify(rejected.triangles)&&
      before.state.revision===rejected.state.revision&&
      before.undoDepth===rejected.undoDepth&&before.redoDepth===rejected.redoDepth&&
      rejected.pixels.every(p=>p.webgl2&&p.glError===0),
      'INVALID_ORIGINAL_ARCHIVE_DAMAGED_NEUTRAL_STUDIO');
    result.originalArchiveNegative={synthetic:true,reason:rejectionState.reason,
      neutralRevisionPreserved:true,undoRedoPreserved:true,liveWebGL2Views:4};
    const neutralLegacy=await page.evaluate(()=>window.__dgbSculptLab.studio.session.serialize());
    const initialDraws=await drawTrace();
    result.initialDraws=initialDraws;
    check(Object.values(initialDraws).every(d=>d?.count===before.state.triangles*3),
      'INITIAL_FOUR_VIEW_INDEXED_DRAW_COUNT_MISMATCH');
    result.gpuBefore=before.pixels;
    const beforeRendered=await capture('before');
    const noEditRendered=await capture('no-edit');
    result.noEditCanvasStability=noEditRendered.map((p,i)=>({
      id:p.id,firstSha256:beforeRendered[i].sha256,secondSha256:p.sha256,
      stable:p.sha256===beforeRendered[i].sha256
    }));
    check(result.noEditCanvasStability.every(p=>p.stable),'NO_EDIT_CANVAS_SCREENSHOT_UNSTABLE');
    check(before.pixels.every(p=>p.webgl2&&p.glError===0),'INITIAL_GPU_VALIDATION_FAILED');
    await page.selectOption('#mode','ORGANIC_INFLATE');
    await page.selectOption('#region','ALL');
    await page.locator('#front').scrollIntoViewIfNeeded();
    const r=await page.locator('#front').boundingBox();
    check(r&&r.width>50&&r.height>50,'FRONT_CANVAS_NOT_VISIBLE');
    const x=r.x+r.width/2,y=r.y+r.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+12,y-9,{steps:3});await page.mouse.up();
    const after=await snapshot();
    result.gpuAfter=after.pixels;
    result.perViewPixelDelta=after.pixels.map((p,i)=>({
      id:p.id,beforeSha256:before.pixels[i].sha256,afterSha256:p.sha256,
      differs:p.sha256!==before.pixels[i].sha256,
      beforeNonzeroRgbPixels:before.pixels[i].nonzeroRgbPixels,
      afterNonzeroRgbPixels:p.nonzeroRgbPixels,
      beforeRgbChannelSum:before.pixels[i].rgbChannelSum,
      afterRgbChannelSum:p.rgbChannelSum,
      webgl2:p.webgl2,glError:p.glError
    }));
    result.geometryAfterPointer={positionsDifferent:JSON.stringify(after.positions)!==JSON.stringify(before.positions),
      undoDepth:after.undoDepth,redoDepth:after.redoDepth,revision:after.revision};
    const afterRendered=await capture('after');
    result.perViewRenderedCanvasDelta=afterRendered.map((p,i)=>({
      id:p.id,beforePngSha256:beforeRendered[i].sha256,afterPngSha256:p.sha256,
      changed:p.sha256!==beforeRendered[i].sha256,
      stableNoEdit:result.noEditCanvasStability[i].stable,
      nativeReadPixelsBeforeSha256:before.pixels[i].sha256,
      nativeReadPixelsAfterSha256:after.pixels[i].sha256,
      nativeReadPixelsWasAllZero:before.pixels[i].nonzeroRgbPixels===0&&after.pixels[i].nonzeroRgbPixels===0
    }));
    check(JSON.stringify(after.positions)!==JSON.stringify(before.positions),'REAL_POINTER_EDIT_MISSING');
    check(after.undoDepth===1,'STROKE_HISTORY_NOT_COMMITTED');
    check(after.pixels.every(p=>p.webgl2&&p.glError===0),'FOUR_VIEW_WEBGL_STATUS_INVALID');
    check(result.perViewRenderedCanvasDelta.every(p=>p.changed&&p.stableNoEdit),'FOUR_VIEW_RENDERED_CANVAS_PIXEL_DELTA_MISSING');
    await page.locator('#undo').click();const undone=await snapshot();
    check(JSON.stringify(undone.positions)===JSON.stringify(before.positions)&&undone.redoDepth===1,'UNDO_ROUNDTRIP_FAILED');
    const undoneRendered=await capture('undone');
    result.undoCanvasReplay=undoneRendered.map((p,i)=>({id:p.id,matched:p.sha256===beforeRendered[i].sha256}));
    check(result.undoCanvasReplay.every(p=>p.matched),'UNDO_RENDERED_CANVAS_REPLAY_FAILED');
    await page.locator('#redo').click();const redone=await snapshot();
    check(JSON.stringify(redone.positions)===JSON.stringify(after.positions),'REDO_ROUNDTRIP_FAILED');
    const redoneRendered=await capture('redone');
    result.redoCanvasReplay=redoneRendered.map((p,i)=>({id:p.id,matched:p.sha256===afterRendered[i].sha256}));
    check(result.redoCanvasReplay.every(p=>p.matched),'REDO_RENDERED_CANVAS_REPLAY_FAILED');
    const saved=await page.evaluate(()=>window.__dgbSculptLab.studio.session.serialize());
    check(JSON.parse(saved).schema==='DGB_NATIVE_SCULPT_MESH_V1','SERIALIZATION_SCHEMA_MISSING');
    await page.locator('#undo').click();
    await page.locator('#load').setInputFiles({name:'saved-sculpt.json',mimeType:'application/json',buffer:Buffer.from(saved)});
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent?.includes('Reloaded verified editable mesh and topology lineage.'));
    const restored=await snapshot();
    check(JSON.stringify(restored.positions)===JSON.stringify(after.positions)&&restored.undoDepth===0,'PERSISTENT_REOPEN_FAILED');
    const restoredRendered=await capture('restored');
    result.restoredCanvasReplay=restoredRendered.map((p,i)=>({id:p.id,matched:p.sha256===afterRendered[i].sha256}));
    check(result.restoredCanvasReplay.every(p=>p.matched),'PERSISTENT_RENDERED_CANVAS_REPLAY_FAILED');
    // C2-B: real UI selection and connected face subdivision. The native
    // C2-A kernel remains read-only; four E1 GPU mesh records are replaced.
    const frontBox=await page.locator('#front').boundingBox();
    check(frontBox&&frontBox.width>50&&frontBox.height>50,'TOPOLOGY_CANVAS_NOT_VISIBLE');
    await page.locator('#front').click({position:{x:frontBox.width/2,y:frontBox.height/2}});
    const selected=await page.evaluate(()=>window.__dgbSculptLab.studio.status().selectedFace);
    check(Number.isInteger(selected)&&selected>=0,'UI_SELECTED_FACE_MISSING');
    const priorTopology=await snapshot();
    check(priorTopology.state.topologyDepth===0,'TOPOLOGY_SOURCE_NOT_NEUTRAL');
    await page.locator('#subdivide').click();
    await page.waitForFunction(()=>window.__dgbSculptLab.studio?.status().topologyDepth===1,null,{timeout:30000});
    const afterTopology=await snapshot();
    const topologyDraws=await drawTrace();
    result.topology={selectedFace:selected,beforeVertices:priorTopology.state.vertices,afterVertices:afterTopology.state.vertices,
      beforeFaces:priorTopology.state.triangles,afterFaces:afterTopology.state.triangles,
      depth:afterTopology.state.topologyDepth,allFourWebgl2:afterTopology.pixels.every(p=>p.webgl2&&p.glError===0),
      indexedDraws:topologyDraws};
    check(afterTopology.state.vertices===priorTopology.state.vertices+1&&
      afterTopology.state.triangles===priorTopology.state.triangles+2&&
      result.topology.allFourWebgl2,'C2B_TOPOLOGY_UI_OR_GPU_REPLACEMENT_FAILED');
    check(Object.values(topologyDraws).every(d=>d?.count===afterTopology.state.triangles*3)&&
      Object.values(topologyDraws).every(d=>d.sequence>0),
      'C2B_TOPOLOGY_FOUR_VIEW_NEW_INDEXED_DRAW_MISSING');
    const topologyRendered=await capture('topology');
    // A subdivision can preserve the surface exactly, so require an actual
    // visible post-subdivision deformation on the new indexed mesh.
    await page.locator('#front').scrollIntoViewIfNeeded();
    const topoRect=await page.locator('#front').boundingBox();
    check(topoRect&&topoRect.width>50&&topoRect.height>50,'C2B_POST_TOPOLOGY_CANVAS_MISSING');
    const tx=topoRect.x+topoRect.width/2,ty=topoRect.y+topoRect.height/2;
    await page.mouse.move(tx,ty);await page.mouse.down();
    await page.mouse.move(tx+12,ty-9,{steps:3});await page.mouse.up();
    const topologyEdited=await snapshot();
    result.topology.editedPositionsChanged=JSON.stringify(topologyEdited.positions)!==JSON.stringify(afterTopology.positions);
    check(result.topology.editedPositionsChanged&&topologyEdited.state.topologyDepth===1&&
      JSON.stringify(topologyEdited.triangles)===JSON.stringify(afterTopology.triangles)&&
      topologyEdited.pixels.every(p=>p.webgl2&&p.glError===0),
      'C2B_POST_TOPOLOGY_GEOMETRY_EDIT_MISSING');
    const editedDraws=await drawTrace();
    check(Object.values(editedDraws).every(d=>d?.count===topologyEdited.state.triangles*3),
      'C2B_POST_TOPOLOGY_DRAW_COUNT_MISMATCH');
    const topologyStrokeRendered=await capture('topology-stroke');
    result.topology.postEditPixelChanges=topologyStrokeRendered.map((p,i)=>({
      id:p.id,before:topologyRendered[i].sha256,after:p.sha256,changed:p.sha256!==topologyRendered[i].sha256}));
    check(result.topology.postEditPixelChanges.every(p=>p.changed),
      'C2B_POST_TOPOLOGY_FOUR_VIEW_PIXEL_DELTA_MISSING');
    const topologySaved=await page.evaluate(()=>window.__dgbSculptLab.studio.saveState());
    const topologyJson=JSON.parse(topologySaved);
    check(topologyJson.schema==='DGB_SCULPT_LAB_TOPOLOGY_CHAIN_V2'&&
      topologyJson.stages?.length===1,'C2B_TOPOLOGY_V2_SAVE_LINEAGE_MISSING');
    // Reset to demonstrably different legacy geometry BEFORE testing v2 reload.
    await page.locator('#load').setInputFiles({name:'c2b-neutral-reset-v1.json',
      mimeType:'application/json',buffer:Buffer.from(neutralLegacy)});
    await page.waitForFunction(()=>{const s=window.__dgbSculptLab.studio.status();
      return s.topologyDepth===0&&s.vertices===273&&s.triangles===480;});
    const topologyReset=await snapshot(),topologyResetPixels=await capture('topology-reset');
    result.topology.reset={depth:topologyReset.state.topologyDepth,
      exactOriginal:JSON.stringify(topologyReset.positions)===JSON.stringify(before.positions),
      distinctFromSaved:JSON.stringify(topologyReset.positions)!==JSON.stringify(topologyEdited.positions),
      screenshotsChanged:topologyResetPixels.every((p,i)=>p.sha256!==topologyStrokeRendered[i].sha256)};
    check(result.topology.reset.exactOriginal&&result.topology.reset.distinctFromSaved&&
      result.topology.reset.screenshotsChanged,'C2B_TOPOLOGY_RESET_NOT_DEMONSTRATED');
    await page.locator('#load').setInputFiles({name:'c2b-topology-v2.json',mimeType:'application/json',buffer:Buffer.from(topologySaved)});
    await page.waitForFunction(()=>window.__dgbSculptLab.studio?.status().topologyDepth===1);
    const topologyRestored=await snapshot();
    const topologyReplayed=await capture('topology-restored');
    result.topology.replay=topologyReplayed.map((v,i)=>({id:v.id,matched:v.sha256===topologyStrokeRendered[i].sha256}));
    check(topologyRestored.state.topologyDepth===1&&
      JSON.stringify(topologyRestored.positions)===JSON.stringify(topologyEdited.positions)&&
      JSON.stringify(topologyRestored.triangles)===JSON.stringify(topologyEdited.triangles)&&
      result.topology.replay.every(v=>v.matched),'C2B_TOPOLOGY_RELOAD_RENDER_OR_LINEAGE_MISMATCH');

    // Reference image is converted by the actual HTML file input and browser
    // image decoder to Cycle One's bounded silhouette heuristic, not AI 3D.
    const pngBase64=await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=24;c.height=24;
      const g=c.getContext('2d');if(!g)throw Error('REFERENCE_FIXTURE_CANVAS2D_UNAVAILABLE');
      g.fillStyle='#ffffff';g.fillRect(0,0,24,24);
      g.fillStyle='#000000';g.beginPath();g.arc(12,12,7,0,Math.PI*2);g.fill();
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.locator('#reference').setInputFiles({name:'c2b-circle-reference.png',
      mimeType:'image/png',buffer:Buffer.from(pngBase64,'base64')});
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent?.includes('Reference mask applied using Cycle One silhouette heuristic'),null,{timeout:45000});
    const refState=await snapshot(),refJson=JSON.parse(await page.evaluate(()=>window.__dgbSculptLab.studio.saveState()));
    result.reference={vertices:refState.state.vertices,faces:refState.state.triangles,
      topologyDepth:refState.state.topologyDepth,kind:refJson.source?.kind,maskSamples:refJson.source?.mask?.length,
      allFourWebgl2:refState.pixels.every(p=>p.webgl2&&p.glError===0)};
    check(result.reference.vertices>0&&result.reference.faces>0&&
      result.reference.kind==='SILHOUETTE_HEURISTIC_PRIOR'&&result.reference.maskSamples===576&&
      result.reference.topologyDepth===0&&result.reference.allFourWebgl2,
      'C2B_REFERENCE_IMAGE_SOURCE_OR_RENDER_FAILED');
    const refRendered=await capture('reference');
    result.reference.beforeAfterPixelChanges=refRendered.map((p,i)=>({
      id:p.id,changed:p.sha256!==topologyReplayed[i].sha256,
      previous:topologyReplayed[i].sha256,reference:p.sha256}));
    check(result.reference.beforeAfterPixelChanges.every(p=>p.changed),
      'C2B_REFERENCE_FOUR_VIEW_PIXEL_DELTA_MISSING');
    const referenceDraws=await drawTrace();
    check(Object.values(referenceDraws).every(d=>d?.count===refState.state.triangles*3),
      'C2B_REFERENCE_FOUR_VIEW_INDEXED_DRAW_MISSING');
    const refSaved=await page.evaluate(()=>window.__dgbSculptLab.studio.saveState());
    // A no-op load must fail the test: first replace the reference mesh with
    // the original legacy fixture and verify all four canvases changed.
    await page.locator('#load').setInputFiles({name:'c2b-reference-reset-v1.json',
      mimeType:'application/json',buffer:Buffer.from(neutralLegacy)});
    await page.waitForFunction(()=>{const s=window.__dgbSculptLab.studio.status();
      return s.topologyDepth===0&&s.vertices===273&&s.triangles===480;});
    const refReset=await snapshot(),refResetRendered=await capture('reference-reset');
    result.reference.reset={exactOriginal:JSON.stringify(refReset.positions)===JSON.stringify(before.positions),
      geometryChanged:JSON.stringify(refReset.positions)!==JSON.stringify(refState.positions),
      screenshotChanges:refResetRendered.map((p,i)=>({id:p.id,changed:p.sha256!==refRendered[i].sha256}))};
    check(result.reference.reset.exactOriginal&&result.reference.reset.geometryChanged&&
      result.reference.reset.screenshotChanges.every(p=>p.changed),
      'C2B_REFERENCE_RESET_NOT_DEMONSTRATED');
    await page.locator('#load').setInputFiles({name:'c2b-reference-v2.json',
      mimeType:'application/json',buffer:Buffer.from(refSaved)});
    await page.waitForFunction(()=>{const saved=window.__dgbSculptLab.studio?.saveState();
      return saved&&JSON.parse(saved).source?.kind==='SILHOUETTE_HEURISTIC_PRIOR';});
    const refRestored=await snapshot(),refReplayed=await capture('reference-restored');
    result.reference.replay=refReplayed.map((v,i)=>({id:v.id,matched:v.sha256===refRendered[i].sha256}));
    check(JSON.stringify(refRestored.positions)===JSON.stringify(refState.positions)&&
      JSON.stringify(refRestored.triangles)===JSON.stringify(refState.triangles)&&
      result.reference.replay.every(v=>v.matched)&&
      JSON.parse(await page.evaluate(()=>window.__dgbSculptLab.studio.saveState())).source?.mask?.length===576,
      'C2B_REFERENCE_RELOAD_OR_RENDER_MISMATCH');
    const htmlBlob=await served.get(ROUTE),controllerBlob=await served.get('/assets/engine/dgb.native-sculpt-browser.v1.mjs');
    check(htmlBlob===expectedBlobs[ROUTE.slice(1)]&&controllerBlob===expectedBlobs['assets/engine/dgb.native-sculpt-browser.v1.mjs'],'SERVED_ASSET_BYTES_MISMATCH');
    check(!result.jsErrors.length&&!result.httpErrors.length&&!result.requestFailures.length,'BROWSER_ERRORS_PRESENT');
    result.behavior={realWebGL2Views:4,strictNoEditCanvasStability:true,realPixelChangeAllFour:true,renderedCanvasPixelChangeAllFour:true,undoRedo:true,legacyV1SaveReopen:true,c2bTopologyUI:true,c2bV2SaveReopen:true,c2bReferenceImage:true,c2bReferenceSourceReload:true,sourceVertexCount:273,sourceTriangles:480};
    result.served={status:response.status(),htmlBlob,controllerBlob};
    result.pass=true;
  }catch(e){
    result.error=String(e.stack||e).slice(0,1700);
    if(!result.screenshots.some(x=>x.phase==='after')){
      try{await capture('failure');}catch(captureError){result.screenshotCaptureError=String(captureError).slice(0,300);}
    }
  }
  finally{await context.close();}
  return result;
}

/** A genuine WebGL1 fallback qualification through the same served Sculpt Lab.
 * WebGL2 is deliberately unavailable in this one isolated browser context;
 * the actual WebGLRenderingContext still owns all buffers, draws and pixels.
 * This does not alter the source, Chrome executable or server modules. */
async function webgl1FallbackCase(browser,base,images) {
  const result={id:'webgl1-fallback',viewport:{width:1280,height:920},pass:false,jsErrors:[],httpErrors:[],requestFailures:[],screenshots:[]};
  const context=await browser.newContext({viewport:result.viewport,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(30000);
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...opts){
      if(kind==='webgl2')return null;
      return original.call(this,kind,...opts);
    };
    const trace=Object.create(null),proto=WebGLRenderingContext.prototype,draw=proto.drawElements;
    proto.drawElements=function(mode,count,type,offset){
      const id=this.canvas?.id;
      if(id)trace[id]={mode,count,type,offset};
      return draw.call(this,mode,count,type,offset);
    };
    Object.defineProperty(window,'__dgbC2BWebGL1Trace',{value:trace});
  });
  page.on('pageerror',e=>result.jsErrors.push(e.message));
  page.on('requestfailed',r=>result.requestFailures.push(r.url()));
  page.on('response',r=>{if(r.status()>=400)result.httpErrors.push({url:r.url(),status:r.status()});});
  const snapshot=()=>page.evaluate(()=>{
    const lab=window.__dgbSculptLab,studio=lab.studio,ids=['hero','side','front','rear'];
    return {state:studio.status(),positions:Array.from(studio.session.getPositions()),
      triangles:Array.from(studio.session.getTriangles()),views:studio.views(),
      gl:ids.map(id=>{const g=document.getElementById(id).getContext('webgl');
        return {id,actualWebGL1:!!g&&!g.isContextLost(),glError:g?.getError()??null};}),
      draws:ids.map(id=>({id,trace:window.__dgbC2BWebGL1Trace?.[id]??null}))};
  });
  const capture=async phase=>{
    const hashes=[];
    for(const id of ['hero','side','front','rear']){
      const bytes=await page.locator('#'+id).screenshot({type:'png'});
      const name='webgl1-'+id+'-'+phase+'.png',digest=sha(bytes);
      const normalized=await page.evaluate(async encoded=>{
        const binary=atob(encoded),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
        const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
        try{
          const target=document.createElement('canvas');
          target.width=bitmap.width-4;target.height=bitmap.height-4;
          const g=target.getContext('2d',{willReadFrequently:true});
          g.drawImage(bitmap,2,2,target.width,target.height,0,0,target.width,target.height);
          const pixels=g.getImageData(0,0,target.width,target.height).data;
          const digest=await crypto.subtle.digest('SHA-256',pixels);
          return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
        }finally{bitmap.close();}
      },bytes.toString('base64'));
      images.push({name,caseId:'webgl1-fallback',phase,sha256:digest,normalizedInteriorSha256:normalized,bytes:bytes.length,encoding:'base64',image:bytes.toString('base64')});
      result.screenshots.push({name,phase,rawPngSha256:digest,normalizedInteriorSha256:normalized});
      hashes.push(normalized);
    }
    return hashes;
  };
  try{
    const response=await page.goto(base+ROUTE,{waitUntil:'networkidle',timeout:120000});
    check(response?.status()===200,'WEBGL1_HTTP_ROUTE_NOT_200');
    await page.waitForFunction(()=>window.__dgbSculptLab?.ready===true||window.__dgbSculptLab?.ready===false);
    const boot=await page.evaluate(()=>({ready:window.__dgbSculptLab.ready,error:window.__dgbSculptLab.error||null}));
    check(boot.ready,'WEBGL1_FALLBACK_STUDIO_BOOT:'+boot.error);
    const before=await snapshot();
    check(before.views.length===4&&before.views.every(v=>v.backend==='WEBGL1')&&
      before.gl.every(g=>g.actualWebGL1&&g.glError===0)&&
      before.draws.every(d=>d.trace?.count===1440),'WEBGL1_REAL_FOUR_VIEW_INDEXED_DRAW_FAILED');
    result.before=before;const beforeImages=await capture('before');
    const face=page.locator('#faceIndex');
    await face.focus();await face.pressSequentially('251');
    check((await snapshot()).state.selectedFace===251,'WEBGL1_KEYBOARD_FACE_SELECTION_FAILED');
    const subdivide=page.locator('#subdivide');await subdivide.focus();await subdivide.press('Enter');
    await page.waitForFunction(()=>window.__dgbSculptLab?.studio?.status().topologyDepth===1);
    const changed=await snapshot();
    check(changed.state.vertices===274&&changed.state.triangles===482&&
      changed.gl.every(g=>g.actualWebGL1&&g.glError===0)&&
      changed.draws.every(d=>d.trace?.count===1446),'WEBGL1_KEYBOARD_TOPOLOGY_FAILURE');
    // Subdivision itself can change the rendered image. Isolate the later
    // brush stroke against the actual post-subdivision four-view baseline.
    const postSubdivisionImages=await capture('post-subdivision');
    await page.locator('#front').scrollIntoViewIfNeeded();
    const box=await page.locator('#front').boundingBox();
    check(box&&box.width>50&&box.height>50,'WEBGL1_FRONT_CANVAS_NOT_VISIBLE');
    const x=box.x+box.width/2,y=box.y+box.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+12,y-9,{steps:3});await page.mouse.up();
    const edited=await snapshot();
    check(JSON.stringify(edited.positions)!==JSON.stringify(changed.positions)&&
      edited.gl.every(g=>g.actualWebGL1&&g.glError===0),'WEBGL1_POST_TOPOLOGY_POINTER_EDIT_FAILED');
    const changedImages=await capture('after');
    check(changedImages.every((digest,i)=>digest!==postSubdivisionImages[i]),'WEBGL1_POST_SUBDIVISION_BRUSH_PIXEL_CHANGE_MISSING');
    const refInput=page.locator('#reference');
    await refInput.focus();
    check(await page.evaluate(()=>document.activeElement?.id==='reference'),'WEBGL1_KEYBOARD_REFERENCE_INPUT_UNFOCUSABLE');
    const png=await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=24;c.height=24;
      const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,24,24);
      g.fillStyle='#000';g.fillRect(6,5,12,14);
      return c.toDataURL('image/png').split(',')[1];
    });
    await refInput.setInputFiles({name:'webgl1-rectangle.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent?.includes('Reference mask applied using Cycle One silhouette heuristic'));
    const imported=await snapshot(),saved=JSON.parse(await page.evaluate(()=>window.__dgbSculptLab.studio.saveState()));
    check(imported.gl.every(g=>g.actualWebGL1&&g.glError===0)&&
      imported.draws.every(d=>d.trace?.count===imported.state.triangles*3)&&
      saved.source?.kind==='SILHOUETTE_HEURISTIC_PRIOR'&&saved.source?.mask?.length===576,
      'WEBGL1_FOCUSABLE_REFERENCE_IMPORT_OR_DRAW_FAILED');
    const refImages=await capture('reference');
    check(refImages.every((digest,i)=>digest!==changedImages[i]),'WEBGL1_REFERENCE_FOUR_VIEW_PIXELS_UNCHANGED');
    check(!result.jsErrors.length&&!result.httpErrors.length&&!result.requestFailures.length,'WEBGL1_BROWSER_ERRORS');
    result.behavior={realWebGL1Views:4,keyboardSelectedFace:251,keyboardSubdivision:true,
      actualIndexedDraws:true,visibleFourViewPixelChanges:true,focusableReferenceInput:true,
      referenceMaskSamples:576,referenceSourcedV2:true,sourceMutation:false};
    result.pass=true;
  }catch(e){
    result.error=String(e.stack||e).slice(0,1800);
    if(!result.screenshots.length){try{await capture('failure');}catch{}}
  }finally{await context.close();}
  return result;
}


// Gen3432 additive immutable Gen3430 mode: no owner-private A4 archive in CI.
// The historical Gen3310 command, test population, constant SHA guards and
// existing descriptor remain executable without a compatibility downgrade.
const GEN3430_HEAD='9ff56aba65fc8fd8b2f6ca8e90c319760df45dd1';
const GEN3430_GOVERNING='621874562762504bf4cbc2aedc3f62116472b24f';
const GEN3430_OPERATION='DGB_A4_GEN3430_EXACT_QUALIFIER_COMPATIBILITY_20261119_001';
const GEN3430_SCHEMA='DGB_A4_GEN3430_EXACT_PUBLIC_QUALIFIER_V1_RECEIPT';
const GEN3430_BLOBS=Object.freeze({
  'assets/engine/dgb.native-sculpt-browser.v1.mjs':'87dc4b9c5a5cefd6fe4c6ec2be06b7ba42ff8940',
  'assets/engine/dgb.native-sculpt-browser.v1.test.mjs':'650aab7d76ab1a5d48a13642b1b3b978ec558a9b',
  'assets/engine/dgb.native-sculpt-session.v1.mjs':'327aadbe4d352197c43a144c651785d27ffa2dbf',
  'assets/engine/dgb.native-sculpt-session.v1.test.mjs':'148620fc1f8993e7b1936275e21fa345e807efa3',
  'graphics-engine/sculpt-lab/index.html':'aa0a10ff12fa4949a86bcbf7c9f6d41c5465d429'
});
function gen3430Args(v){
  check(v.length===8,'FIXED_ARGUMENT_COUNT');const r={};
  for(let i=0;i<v.length;i+=2){const k=v[i],val=v[i+1];check(['--candidate-head','--execution-holder','--output','--manifest-output'].includes(k)&&val&&!Object.hasOwn(r,k),'FIXED_ARGS_INVALID');r[k]=val;}
  check(r['--candidate-head']===GEN3430_HEAD,'UNAUTHORIZED_CANDIDATE_HEAD');
  check(/^[A-Z0-9][A-Z0-9_.:-]{2,127}$/.test(r['--execution-holder']),'INVALID_HOLDER');
  check(path.isAbsolute(r['--output'])&&path.isAbsolute(r['--manifest-output'])&&r['--output']!==r['--manifest-output'],'OUTPUT_PATHS_INVALID');
  return r;
}
function gen3430Checkout(root){
  fs.mkdirSync(root,{recursive:true});
  run('git',['init','--quiet','.'],root);run('git',['remote','add','origin',REPO],root);
  run('git',['sparse-checkout','init','--cone','--sparse-index'],root);
  run('git',['sparse-checkout','set','assets/engine','graphics-engine/sculpt-lab','.github/ai-router'],root);
  run('git',['fetch','--no-tags','--depth=4','--filter=blob:none','origin',GEN3430_HEAD],root);
  run('git',['checkout','--detach','FETCH_HEAD'],root);
  check(run('git',['rev-parse','HEAD'],root)===GEN3430_HEAD,'HEAD_DRIFT');
  run('git',['fetch','--no-tags','--depth=4','--filter=blob:none','origin',GEN3430_GOVERNING],root);
  const diff=run('git',['diff','--name-only',GEN3430_GOVERNING,GEN3430_HEAD],root).split('\n').filter(Boolean).sort();
  check(JSON.stringify(diff)===JSON.stringify(Object.keys(GEN3430_BLOBS).sort()),'GEN3310_FIVE_PATH_CHANGED_SET_MISMATCH');
  for(const [p,id] of Object.entries({...GEN3430_BLOBS,...protectedBlobs}))check(run('git',['hash-object',p],root)===id,'GIT_BLOB_MISMATCH:'+p);
  const html=fs.readFileSync(path.join(root,ROUTE.slice(1)),'utf8');
  check(html.includes('dgb.native-sculpt-browser.v1.mjs?asset='+GEN3430_BLOBS['assets/engine/dgb.native-sculpt-browser.v1.mjs']),'GEN3430_HTML_SCRIPT_PIN_MISMATCH');
  check(html.includes('dgb.native-sculpt-session.v1.mjs?asset='+GEN3430_BLOBS['assets/engine/dgb.native-sculpt-session.v1.mjs']),'GEN3430_HTML_SESSION_PIN_MISMATCH');
  check(html.includes('Create Editable A4 Derivative')&&html.includes('m13Archive'),'GEN3430_UI_MISSING');
  check(run('git',['status','--porcelain','--untracked-files=no'],root)==='','TRACKED_WORKTREE_DIRTY');
  return diff;
}
function gen3430NativeTests(root){
  const files=['dgb.native-sculpt-session.v1.test.mjs','dgb.native-sculpt-browser.v1.test.mjs'].map(s=>'assets/engine/'+s);
  // Preserve the original native process output even when Node tests fail.
  // Do not use run(), which discards the complete stdout on nonzero exit.
  const r=spawnSync(process.execPath,['--test',...files],{cwd:root,encoding:'utf8',timeout:360000,maxBuffer:32*1024*1024});
  const stdout=r.stdout??'',stderr=r.stderr??'';
  const pass=stdout.match(/^# pass (\d+)$/m),fail=stdout.match(/^# fail (\d+)$/m);
  const firstFailure=stdout.split('\n').find(line=>/^not ok \d+ /.test(line))??null;
  return {selectedFiles:files,exitStatus:r.status,signal:r.signal??null,processError:r.error?.message??null,
    pass:pass?Number(pass[1]):null,fail:fail?Number(fail[1]):null,
    firstFailure,tapSha256:sha(stdout),stdout,stderr};
}

async function mainGen3430(){
  const opts=gen3430Args(process.argv.slice(2));
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dgb-gen3430-http-'));
  const root=path.join(tmp,'candidate'),deps=path.join(tmp,'browser-deps');
  const receipt={schema:GEN3430_SCHEMA,operationId:GEN3430_OPERATION,
    executionHolder:opts['--execution-holder'],candidateHead:GEN3430_HEAD,governingHead:GEN3430_GOVERNING,
    status:'INCOMPLETE',cases:[],sourceMutationPerformed:false,productMutationPerformed:false,
    workflowMutationPerformed:false,branchCreated:false,mergePerformed:false,deploymentPerformed:false,
    releasePerformed:false,publicationPerformed:false,originalPrivateAssetInCI:false,
    originalPrivateM13HttpAccepted:false,physicalDeviceAccepted:false,rabbitArtAccepted:false,
    historicalGen3310QualifierPreserved:true,
    qualificationCeiling:'EXACT_GEN3430_NODE22_AND_PUBLIC_NEUTRAL_WEBGL12_ONLY'};
  const manifest={schema:'DGB_A4_GEN3430_PUBLIC_NEUTRAL_SCREENSHOT_MANIFEST_v1',
    candidateHead:GEN3430_HEAD,images:[]};
  let browser=null,server=null;
  try{
    receipt.changedPaths=gen3430Checkout(root);
    receipt.sourceBlobs={...GEN3430_BLOBS,...protectedBlobs};
    receipt.native=gen3430NativeTests(root);
    check(receipt.native.exitStatus===0&&receipt.native.processError===null&&
      receipt.native.fail===0&&receipt.native.pass===77,
      'GEN3430_NATIVE_NODE22_FAILED:'+receipt.native.firstFailure+':'+receipt.native.exitStatus);
    fs.mkdirSync(deps,{recursive:true});
    run('npm',['install','--prefix',deps,'--no-save','--no-package-lock','--no-audit','playwright@1.56.1'],tmp,400000);
    run(process.execPath,[path.join(deps,'node_modules/playwright/cli.js'),'install','--with-deps','chromium'],tmp,400000);
    const {chromium}=createRequire(path.join(deps,'package.json'))('playwright');
    server=serverFor(root);
    await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
    browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
    receipt.browserVersion=browser.version();receipt.transport='ACTUAL_HTTP_EXACT_GEN3430_PUBLIC_NEUTRAL';
    const base='http://127.0.0.1:'+server.address().port;
    for(const cfg of cases)receipt.cases.push(await oneCase(browser,base,cfg,manifest.images,GEN3430_BLOBS));
    receipt.cases.push(await webgl1FallbackCase(browser,base,manifest.images));
    receipt.status=receipt.cases.length===4&&receipt.cases.every(v=>v.pass)&&manifest.images.length===172?'PASS_CLOSED':'FAIL_CLOSED';
    if(receipt.status!=='PASS_CLOSED')receipt.errorCode='GEN3430_PUBLIC_BROWSER_CHECK_FAILED';
  }catch(e){
    receipt.status='FAIL_CLOSED';receipt.errorCode=receipt.errorCode||'GEN3430_FIXED_QUALIFICATION_FAILED';
    receipt.error=String(e.stack||e).slice(0,1900);
  }finally{
    if(browser)await browser.close().catch(()=>{});
    if(server)await new Promise(ok=>server.close(ok));
    try{receipt.checkoutClean=run('git',['status','--porcelain','--untracked-files=no'],root)==='';}
    catch{receipt.checkoutClean=false;}
    if(!receipt.checkoutClean){receipt.status='FAIL_CLOSED';receipt.errorCode=receipt.errorCode||'GEN3430_WORKTREE_CLEANLINESS_UNVERIFIED';}
    manifest.imageCount=manifest.images.length;
    fs.mkdirSync(path.dirname(opts['--output']),{recursive:true});
    fs.mkdirSync(path.dirname(opts['--manifest-output']),{recursive:true});
    fs.writeFileSync(opts['--output'],JSON.stringify(receipt,null,2)+'\n');
    fs.writeFileSync(opts['--manifest-output'],JSON.stringify(manifest)+'\n');
    fs.rmSync(tmp,{recursive:true,force:true});
  }
  console.log(JSON.stringify({status:receipt.status,head:GEN3430_HEAD,native:receipt.native?.pass,
    cases:receipt.cases.map(x=>({id:x.id,pass:x.pass,error:x.error?.slice(0,250)})),
    images:manifest.images.length}));
  if(receipt.status!=='PASS_CLOSED')process.exitCode=1;
}

// Gen3450: read-only, fixed-head Harvest mode. Reuses the original Gen3310
// served-HTTP browser infrastructure; prior Gen3310/Gen3430 modes remain intact.
// No approved image, private rabbit data or world source enters this runner.
const HARVEST_HEAD='12e04206407aae29334b33bccd6c86a38679a9fa';
const HARVEST_BASE='716757d92750579f54b3b962b73c925e955bfe5a';
const HARVEST_OPERATION='GENEROSITY_HARVEST_GEN3450_CURRENT_CANDIDATE_REBIND_SUCCESSOR_20261120_001';
const HARVEST_SCHEMA='HARVEST_EXACT_HEAD_BROWSER_QUALIFICATION_RECEIPT_v1';
const HARVEST_ROUTE='/nine-summits/generosity-harvest/index.html';
const HARVEST_BLOBS=Object.freeze({
  'nine-summits/generosity-harvest/index.html':'fd2078fa00b1e74b68534a0ce0fa4febe5497489',
  'nine-summits/generosity-harvest/harvest.motion.js':'d57be966c244f129e2e33f972b19ac4e7b32cb53',
  'assets/engine/dgb.native-webgl-device.v1.mjs':'044fc3b67468072ce2574e324c371bb18f4fecc8',
  'assets/engine/dgb.native-frame-pipeline.v1.mjs':'c6a5d4081193d27cb364b1d1507218e7227a19ee',
  'assets/engine/dgb.native-scene-spatial.v1.mjs':'483736aaf4448e36bc3412c0fc8671f9556539c5',
  'assets/engine/dgb.native-material-light.v1.mjs':'bd7b29bd5ff2f008c41deaf9630d19f2a82e9c68'
});
const HARVEST_CASES=Object.freeze([
  {id:'desktop',w:1440,h:900,mobile:false},
  {id:'tablet',w:820,h:1180,mobile:false},
  {id:'phone',w:390,h:844,mobile:true}
]);
function harvestArgs(v){
  check(v.length===8,'HARVEST_FIXED_ARGUMENT_COUNT');const out={};
  for(let i=0;i<v.length;i+=2){const k=v[i],val=v[i+1];
    check(['--candidate-head','--execution-holder','--output','--manifest-output'].includes(k)&&val&&!Object.hasOwn(out,k),'HARVEST_FIXED_ARGS_INVALID');
    out[k]=val;
  }
  check(out['--candidate-head']===HARVEST_HEAD,'HARVEST_UNAUTHORIZED_HEAD');
  check(/^[A-Z0-9][A-Z0-9_.:-]{2,127}$/.test(out['--execution-holder']),'HARVEST_HOLDER_INVALID');
  check(path.isAbsolute(out['--output'])&&path.isAbsolute(out['--manifest-output'])&&out['--output']!==out['--manifest-output'],'HARVEST_OUTPUT_PATHS_INVALID');
  return out;
}
function harvestCheckout(root){
  fs.mkdirSync(root,{recursive:true});
  run('git',['init','--quiet','.'],root);
  run('git',['remote','add','origin',REPO],root);
  run('git',['sparse-checkout','init','--cone','--sparse-index'],root);
  run('git',['sparse-checkout','set','assets/engine','nine-summits/generosity-harvest'],root);
  run('git',['fetch','--no-tags','--depth=8','--filter=blob:none','origin',HARVEST_HEAD],root);
  run('git',['checkout','--detach','FETCH_HEAD'],root);
  check(run('git',['rev-parse','HEAD'],root)===HARVEST_HEAD,'HARVEST_HEAD_DRIFT');
  run('git',['fetch','--no-tags','--depth=8','--filter=blob:none','origin',HARVEST_BASE],root);
  const delta=run('git',['diff','--name-only',HARVEST_BASE,HARVEST_HEAD],root).split('\n').filter(Boolean).sort();
  const expected=['nine-summits/generosity-harvest/harvest.motion.js','nine-summits/generosity-harvest/index.html'].sort();
  check(JSON.stringify(delta)===JSON.stringify(expected),'HARVEST_EXACT_TWO_FILE_DELTA_MISMATCH');
  for(const [p,id] of Object.entries(HARVEST_BLOBS))
    check(run('git',['hash-object',p],root)===id,'HARVEST_SOURCE_BLOB_MISMATCH:'+p);
  const html=fs.readFileSync(path.join(root,HARVEST_ROUTE.slice(1)),'utf8');
  check(html.includes("from './harvest.motion.js'"),'HARVEST_HTML_MODULE_BINDING_MISMATCH');
  check(html.includes("query.get('backend')"),'HARVEST_BACKEND_SELECTION_UNAVAILABLE');
  check(run('git',['status','--porcelain','--untracked-files=no'],root)==='','HARVEST_TRACKED_WORKTREE_DIRTY');
  return delta;
}
function harvestNativeChecks(root,tmp){
  const files=Object.keys(HARVEST_BLOBS).filter(p=>p.endsWith('.js')||p.endsWith('.mjs'));
  for(const name of files)run(process.execPath,['--check',name],root);
  const html=fs.readFileSync(path.join(root,HARVEST_ROUTE.slice(1)),'utf8');
  const match=html.match(/<script type="module">([\s\S]*?)<\/script>/);
  check(Boolean(match),'HARVEST_HTML_INLINE_MODULE_MISSING');
  const inline=path.join(tmp,'harvest-inline-check.mjs');
  fs.writeFileSync(inline,match[1]);
  run(process.execPath,['--check',inline],tmp);
  return {pass:true,nodeVersion:process.version,checkedFiles:files,inlineModuleSha256:sha(Buffer.from(match[1]))};
}
async function harvestBrowserCase(browser,base,cfg,backend,images){
  const id=cfg.id+'-'+backend.toLowerCase();
  const result={id,backend,viewport:{width:cfg.w,height:cfg.h},mobileEmulation:cfg.mobile,
    jsErrors:[],requestFailures:[],httpErrors:[],pass:false};
  const context=await browser.newContext({viewport:{width:cfg.w,height:cfg.h},isMobile:cfg.mobile,
    hasTouch:cfg.mobile,deviceScaleFactor:1,reducedMotion:'no-preference'});
  let page;
  try{
    page=await context.newPage();page.setDefaultTimeout(30000);
    await page.addInitScript(()=>{
      const trace={contexts:[],draws:0,gl:null};
      Object.defineProperty(window,'__harvestTrace',{value:trace});
      const originalContext=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(kind,...rest){
        const gl=originalContext.call(this,kind,...rest);
        if(gl&&['webgl','webgl2','experimental-webgl'].includes(kind)){
          trace.contexts.push(kind);trace.gl=gl;
        }
        return gl;
      };
      for(const name of ['WebGLRenderingContext','WebGL2RenderingContext']){
        const proto=window[name]?.prototype;
        if(!proto)continue;
        for(const fn of ['drawElements','drawArrays']){
          const original=proto[fn];
          if(typeof original!=='function')continue;
          proto[fn]=function(...a){trace.draws++;return original.apply(this,a);};
        }
      }
    });
    page.on('pageerror',e=>result.jsErrors.push(e.message));
    page.on('requestfailed',req=>result.requestFailures.push(req.url()));
    page.on('response',res=>{
      if(res.status()>=400&&/\.(?:html|mjs|js)(?:\?|$)/.test(res.url()))result.httpErrors.push({url:res.url(),status:res.status()});
    });
    const response=await page.goto(base+HARVEST_ROUTE+'?backend='+backend,{waitUntil:'load',timeout:30000});
    check(response?.status()===200,'HARVEST_ROUTE_NOT_HTTP_200:'+id);
    await page.waitForFunction(expected=>{
      const status=document.getElementById('status')?.textContent||'';
      const canvas=document.getElementById('harvest');
      return status.includes(expected+' · frames')&&canvas?.width>0&&canvas?.height>0&&window.__harvestTrace?.draws>0;
    },backend,{timeout:30000});
    const initial=await page.evaluate(()=>({draws:window.__harvestTrace.draws}));
    await page.waitForTimeout(350);
    const after=await page.evaluate(()=>{
      const c=document.getElementById('harvest'),t=window.__harvestTrace;
      return {draws:t.draws,contextKinds:t.contexts,contextLost:t.gl?.isContextLost?.()??true,
        glError:t.gl?.getError?.()??-1,buffer:{width:c.width,height:c.height},
        status:document.getElementById('status')?.textContent||'',
        motionEnabled:!document.getElementById('motion')?.disabled,
        artisticAcceptance:document.body.textContent.includes('C1 HOLD')};
    });
    check(after.draws>initial.draws,'HARVEST_ANIMATION_NOT_ADVANCING:'+id);
    check(after.contextKinds.includes(backend==='WEBGL1'?'webgl':'webgl2'),'HARVEST_REAL_CONTEXT_MISMATCH:'+id);
    check(!after.contextLost&&after.glError===0,'HARVEST_WEBGL_CONTEXT_ERROR:'+id+':'+after.glError);
    check(after.motionEnabled&&after.artisticAcceptance,'HARVEST_UI_OR_C1_DISCLOSURE_MISSING:'+id);
    check(result.jsErrors.length===0&&result.httpErrors.length===0&&result.requestFailures.length===0,'HARVEST_BROWSER_OR_HTTP_ERROR:'+id);
    const png=await page.locator('#harvest').screenshot({type:'png'});
    const metrics=await page.evaluate(async encoded=>{
      const binary=atob(encoded),u8=Uint8Array.from(binary,c=>c.charCodeAt(0));
      const bitmap=await createImageBitmap(new Blob([u8],{type:'image/png'}));
      try{
        const c=document.createElement('canvas');c.width=80;c.height=45;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        ctx.drawImage(bitmap,0,0,80,45);
        const pixels=ctx.getImageData(0,0,80,45).data,distinct=new Set();
        for(let i=0;i<pixels.length;i+=4)distinct.add(pixels[i]+','+pixels[i+1]+','+pixels[i+2]);
        return {distinctColors:distinct.size,width:bitmap.width,height:bitmap.height};
      }finally{bitmap.close();}
    },png.toString('base64'));
    check(png.length>1500&&metrics.distinctColors>=30,'HARVEST_RASTER_BLANK_OR_INCOMPLETE:'+id+':'+metrics.distinctColors);
    result.framesAdvanced=after.draws-initial.draws;
    result.drawCount=after.draws;result.contextKinds=after.contextKinds;
    result.glError=after.glError;result.buffer=after.buffer;
    result.status=after.status;result.raster=metrics;
    result.screenshot={name:'harvest-'+id+'.png',bytes:png.length,sha256:sha(png)};
    images.push({name:result.screenshot.name,caseId:id,sha256:result.screenshot.sha256,
      bytes:png.length,encoding:'base64',image:png.toString('base64')});
    result.pass=true;
  }catch(e){
    result.error=String(e.stack||e).slice(0,1500);
  }finally{await context.close().catch(()=>{});}
  return result;
}
async function mainHarvest(){
  const opts=harvestArgs(process.argv.slice(2));
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dgb-gen3450-harvest-'));
  const root=path.join(tmp,'candidate'),deps=path.join(tmp,'browser-deps');
  const receipt={schema:HARVEST_SCHEMA,operationId:HARVEST_OPERATION,
    executionHolder:opts['--execution-holder'],candidateHead:HARVEST_HEAD,
    governingHead:HARVEST_BASE,status:'INCOMPLETE',cases:[],
    sourceMutationPerformed:false,productMutationPerformed:false,workflowMutationPerformed:false,
    branchCreated:false,mergePerformed:false,deploymentPerformed:false,releasePerformed:false,
    publicationPerformed:false,originalPrivateAssetInCI:false,rabbitArtAccepted:false,
    artisticC1Accepted:false,physicalDeviceAccepted:false,
    historicalGen3310QualifierPreserved:true,historicalGen3430QualifierPreserved:true,
    qualificationCeiling:'REAL_PUBLIC_HTTP_SWIFTSHADER_WEBGL12_NO_PRIVATE_A4_NO_ARTISTIC_KEEP'};
  const manifest={schema:'HARVEST_EXACT_HEAD_BROWSER_SCREENSHOT_MANIFEST_v1',
    candidateHead:HARVEST_HEAD,images:[]};
  let browser=null,server=null;
  try{
    receipt.changedPaths=harvestCheckout(root);
    receipt.sourceBlobs={...HARVEST_BLOBS};
    receipt.native=harvestNativeChecks(root,tmp);
    fs.mkdirSync(deps,{recursive:true});
    run('npm',['install','--prefix',deps,'--no-save','--no-package-lock','--no-audit','playwright@1.56.1'],tmp,400000);
    run(process.execPath,[path.join(deps,'node_modules/playwright/cli.js'),'install','--with-deps','chromium'],tmp,400000);
    const {chromium}=createRequire(path.join(deps,'package.json'))('playwright');
    server=serverFor(root);
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
    browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader',
      '--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
    receipt.browserVersion=browser.version();
    receipt.transport='ORIGINAL_EXACT_HEAD_SERVED_HTTP_NATIVE_MODULES';
    const base='http://127.0.0.1:'+server.address().port;
    for(const cfg of HARVEST_CASES){
      for(const backend of ['WEBGL1','WEBGL2']){
        receipt.cases.push(await harvestBrowserCase(browser,base,cfg,backend,manifest.images));
      }
    }
    receipt.status=receipt.cases.length===6&&receipt.cases.every(c=>c.pass)&&manifest.images.length===6?'PASS_CLOSED':'FAIL_CLOSED';
    if(receipt.status!=='PASS_CLOSED')receipt.errorCode='HARVEST_REAL_WEBGL_CASE_FAILURE';
  }catch(e){
    receipt.status='FAIL_CLOSED';receipt.errorCode=receipt.errorCode||'HARVEST_QUALIFIER_EXCEPTION';
    receipt.error=String(e.stack||e).slice(0,2000);
  }finally{
    if(browser)await browser.close().catch(()=>{});
    if(server)await new Promise(resolve=>server.close(resolve));
    try{receipt.checkoutClean=run('git',['status','--porcelain','--untracked-files=no'],root)==='';}
    catch{receipt.checkoutClean=false;}
    if(!receipt.checkoutClean){receipt.status='FAIL_CLOSED';receipt.errorCode=receipt.errorCode||'HARVEST_WORKTREE_NOT_CLEAN';}
    manifest.imageCount=manifest.images.length;
    fs.mkdirSync(path.dirname(opts['--output']),{recursive:true});
    fs.mkdirSync(path.dirname(opts['--manifest-output']),{recursive:true});
    fs.writeFileSync(opts['--output'],JSON.stringify(receipt,null,2)+'\n');
    fs.writeFileSync(opts['--manifest-output'],JSON.stringify(manifest)+'\n');
    fs.rmSync(tmp,{recursive:true,force:true});
  }
  console.log(JSON.stringify({status:receipt.status,candidateHead:HARVEST_HEAD,errorCode:receipt.errorCode??null,
    cases:receipt.cases.map(c=>({id:c.id,pass:c.pass,error:c.error?.slice(0,400)})),
    images:manifest.images.length}));
  if(receipt.status!=='PASS_CLOSED')process.exitCode=1;
}

// Gen3522 — fixed read-only comparison of the two public Harvest heads.
const PB_HEAD='06b19338a7a16283d8031742e231c58614a0b226';
const PB_PREVIOUS='d3f1878b21cf2101b505f8043ac2f9ee861eb0b6';
const PB_GOVERNING='228139b70e9d43c01fc76584c3dd67cdfb61a29c';
const PB_OPERATION='DGB_HARVEST_GEN3529_EXACT_PLAYBACK_BINDING_20261201_001';
const PB_DESCRIPTOR_OPERATION='DGB_HARVEST_GEN3522_CAPTURE_NETWORK_CORRECTION_SUCCESSOR_20261201_001';
const PB_VIDEO_LIMIT=24*1024*1024,PB_MANIFEST_LIMIT=128*1024*1024,PB_GUARD=1024*1024;
const PB_SCHEMA='HARVEST_GEN3521_EXACT_PLAYBACK_RECEIPT_v1';
const PB_DIR='nine-summits/generosity-harvest';
const PB_FPS=30,PB_WIDTH=1440,PB_HEIGHT=810,PB_COUNT=180,PB_SEED=350604;
const PB_WINDOWS=Object.freeze({outbound:[17.5,23.5],return:[25.9,31.9]});
const PB_VARIANTS=Object.freeze({previous:{head:PB_PREVIOUS,manifest:'1953dab998f2523258bedc1e8e7bbfa4e4a8f782cca305665724c309f63e3ba8',rabbit:'e07e6ad521dc7a3ab4880b67f9cc424648d9fce3',integrity:'cdca6d52bec6f55c9607e148b4e1d5bfee6070c0'},repaired:{head:PB_HEAD,manifest:'aebe39789f524472bcdbe1827ff57d403815ab6ccf0906e310ecac923c1f2c0a',rabbit:'4952929b309a9f73e4c7a5cb233bbb459e5d2480',integrity:'fba46f39efcd82894c95fccd0d1e07004b9c2862'}});
const PB_DELTA=['.github/ai-router/publication-surfaces/generosity-harvest.json','.github/ai-router/publication-surfaces/nine-summits-universe.json',PB_DIR+'/asset-manifest.json',PB_DIR+'/first-party-rabbit.c12.mjs',PB_DIR+'/integrity.mjs'].sort();
function pbArgs(v){const out={};check(v.length===8,'PB_FIXED_ARGUMENT_COUNT');for(let i=0;i<v.length;i+=2){const k=v[i],val=v[i+1];check(['--candidate-head','--execution-holder','--output','--manifest-output'].includes(k)&&val&&!Object.hasOwn(out,k),'PB_FIXED_ARGS');out[k]=val;}check(out['--candidate-head']===PB_HEAD,'PB_UNAUTHORIZED_HEAD');check(/^[A-Z0-9][A-Z0-9_.:-]{2,127}$/.test(out['--execution-holder']),'PB_HOLDER');check(path.isAbsolute(out['--output'])&&path.isAbsolute(out['--manifest-output'])&&out['--output']!==out['--manifest-output'],'PB_OUTPUT');return out;}
function pbCheckout(root,v){
 fs.mkdirSync(root,{recursive:true});run('git',['init','--quiet','.'],root);run('git',['remote','add','origin',REPO],root);run('git',['sparse-checkout','init','--cone','--sparse-index'],root);run('git',['sparse-checkout','set','assets/engine',PB_DIR],root);run('git',['fetch','--no-tags','--depth=2','--filter=blob:none','origin',v.head],root);run('git',['checkout','--detach','FETCH_HEAD'],root);check(run('git',['rev-parse','HEAD'],root)===v.head,'PB_HEAD_DRIFT');
 if(v.head===PB_HEAD){run('git',['fetch','--no-tags','--depth=1','--filter=blob:none','origin',PB_PREVIOUS],root);check(JSON.stringify(run('git',['diff','--name-only',PB_PREVIOUS,PB_HEAD],root).split('\n').filter(Boolean).sort())===JSON.stringify(PB_DELTA),'PB_REPAIR_DELTA');}
 const asset=path.join(root,PB_DIR),files=new Map(),records={};
 const read=(p,expectedBlob)=>{const b=fs.readFileSync(path.join(root,p));const id=blob(b);check(id===run('git',['rev-parse',v.head+':'+p],root)&&(!expectedBlob||id===expectedBlob),'PB_GIT_BLOB:'+p);records[p]={gitBlob:id,sha256:sha(b),bytes:b.length};files.set('/'+p,b);return b;};
 const raw=read(PB_DIR+'/asset-manifest.json');check(sha(raw)===v.manifest,'PB_MANIFEST');const m=JSON.parse(raw);check(Object.keys(m.files).length===2&&Object.keys(m.dependencies).length===17,'PB_CLOSURE_CENSUS');
 for(const [name,e] of Object.entries({...m.files,...m.dependencies})){const p=path.posix.normalize(PB_DIR+'/'+name);check(p.startsWith(PB_DIR+'/')||p.startsWith('assets/engine/'),'PB_CLOSURE_PATH');const b=read(p,name==='first-party-rabbit.c12.mjs'?v.rabbit:name==='harvest.motion.js'?'dbd6a201a26c3512113b64f10a03f8a98699ce01':undefined);check(b.length===e.bytes&&sha(b)===e.sha256,'PB_MEMBER:'+name);}
 read(PB_DIR+'/integrity.mjs',v.integrity);const html=read(PB_DIR+'/index.html','82e074fb2a397ce796d5189ae5e2e5f1b44831e9').toString('utf8');check(records[PB_DIR+'/art.png'].sha256==='781e76003713549ab63a91e5afbd09fbed5d0fddb13ac6f359b413eadcdcc2e5','PB_ART');check(records[PB_DIR+'/preview.mjs'].gitBlob==='4fd5e01278b36797be7d8e11511f9bd1112ae94f','PB_PREVIEW');check(run('git',['status','--porcelain','--untracked-files=no'],root)==='','PB_DIRTY');
 // Capture harness changes only the in-memory review document: original CSS/DOM,
 // no production boot auto-play; authenticated actual modules mounted below.
 const boot=/<script type="module" src="\.\/boot\.mjs\?v=harvest-gen3506-p5-v1"><\/script>/g;check((html.match(boot)||[]).length===1,'PB_BOOT_BINDING');const review=html.replace(boot,'').replace('<html lang="en">','<html lang="en" class="harvest-encounter">');check(review.includes('id="view"')&&review.includes('id="love-world"'),'PB_REVIEW_DOM');files.set('/'+PB_DIR+'/index.html',Buffer.from(review));return {files,records,reviewSha256:sha(Buffer.from(review))};
}
async function pbServer(files,key,cert){const {createServer}=await import('node:https');const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png'};const s=createServer({key,cert},(req,res)=>{const u=new URL(req.url,'https://127.0.0.1');if(u.pathname==='/favicon.ico'&&req.method==='GET'){res.writeHead(204);res.end();return;}const b=files.get(u.pathname);if(req.method!=='GET'||!b){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(u.pathname)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':b.length});res.end(b);});await new Promise((ok,bad)=>{s.once('error',bad);s.listen(0,'127.0.0.1',ok)});return s;}
function pbProbe(file,w,h,count=PB_COUNT){
 const p=JSON.parse(run('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate,avg_frame_rate,nb_read_frames,duration:frame=best_effort_timestamp_time','-of','json',file],path.dirname(file))),m=p.streams[0];
 check(m.width===w&&m.height===h&&m.r_frame_rate==='30/1'&&m.avg_frame_rate==='30/1'&&Number(m.nb_read_frames)===count&&Math.abs(Number(m.duration)-count/PB_FPS)<.001,'PB_VIDEO_CENSUS:'+file);
 check(p.frames.length===count&&p.frames.every((f,i)=>Math.abs(Number(f.best_effort_timestamp_time)-i/PB_FPS)<.000002),'PB_VIDEO_PTS:'+file);return m;
}
function pbEncode(args,file){run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y',...args,'-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',file],path.dirname(file),360000);}
function pbVideo(file,width,height,count=PB_COUNT){const b=fs.readFileSync(file);check(b.length>1024&&b.length<=PB_VIDEO_LIMIT,'PB_VIDEO_BYTE_BOUND:'+file);const data=b.toString('base64');const decoded=Buffer.from(data,'base64');check(decoded.equals(b)&&sha(decoded)===sha(b),'PB_BASE64_ROUNDTRIP');return {name:path.basename(file),bytes:b.length,sha256:sha(b),encoding:'base64',data,video:pbProbe(file,width,height,count)};}
const pbSerialize=m=>Buffer.from(JSON.stringify(m)+'\n','utf8');
const pbSize=m=>pbSerialize(m).length;
function pbWriteFinal(receipt,manifest,receiptPath,manifestPath,limit=PB_MANIFEST_LIMIT){
 manifest.status=receipt.status;
 let payload=pbSerialize(manifest);
 if(payload.length>limit){
  const originalBytes=payload.length,originalVideoCount=manifest.videos.length,originalFrameCount=manifest.fullEncounter?.frames.length??0;
  receipt.status='FAIL_CLOSED';receipt.error='PB_MANIFEST_BYTE_BOUND_EXCEEDED:'+originalBytes;
  // Emergency fallback only: retain whole, source-linked evidence units and an ordered full-encounter prefix; never claim the omitted capture was returned.
  let retained={schema:manifest.schema,status:receipt.status,candidateHead:manifest.candidateHead,predecessorHead:manifest.predecessorHead,error:receipt.error,artifactCustodyFailure:true,videos:[],frameEvidence:[],comparisons:[],enlarged:[],fullEncounter:null};
  payload=pbSerialize(retained);check(payload.length<=limit,'PB_MINIMAL_MANIFEST_CAPACITY');
  const accept=next=>{const bytes=pbSerialize(next);if(bytes.length>limit)return false;retained=next;payload=bytes;return true;};
  const videoFor=name=>manifest.videos.find(v=>v.name===name);
  if(manifest.historicalReuse)accept({...retained,historicalReuse:manifest.historicalReuse});
  for(const clip of manifest.frameEvidence??[]){const video=videoFor(clip.file);if(video)accept({...retained,videos:[...retained.videos,video],frameEvidence:[...retained.frameEvidence,clip]});}
  for(const comparison of manifest.comparisons??[]){const video=videoFor(comparison.file);if(video&&[comparison.left,comparison.right].every(variant=>retained.frameEvidence.some(c=>c.variant===variant&&c.turn===comparison.turn)))accept({...retained,videos:[...retained.videos,video],comparisons:[...retained.comparisons,comparison]});}
  for(const enlarged of manifest.enlarged??[]){const video=videoFor(enlarged.file);if(video&&retained.frameEvidence.some(c=>c.file===enlarged.sourceFrameReceipt))accept({...retained,videos:[...retained.videos,video],enlarged:[...retained.enlarged,enlarged]});}
  if(manifest.terminalEndpoint)accept({...retained,terminalEndpoint:manifest.terminalEndpoint});
  const full=manifest.fullEncounter;
  if(full){
   const base={...full,complete:false,segments:[],frames:[],coveredFrameCount:0,coveredSceneEnd:0,terminalState:retained.terminalEndpoint?full.terminalState:null};
   if(accept({...retained,fullEncounter:base}))for(const segment of full.segments){
    const prev=retained.fullEncounter,video=videoFor(segment.file),frames=full.frames.slice(segment.startFrame,segment.endFrameExclusive);
    check(segment.startFrame===prev.coveredFrameCount&&frames.length===segment.endFrameExclusive-segment.startFrame&&frames.every((f,i)=>f.index===segment.startFrame+i),'PB_FALLBACK_SEGMENT_ORDER');
    if(!video||!accept({...retained,videos:[...retained.videos,video],fullEncounter:{...prev,segments:[...prev.segments,segment],frames:[...prev.frames,...frames],coveredFrameCount:segment.endFrameExclusive,coveredSceneEnd:segment.sceneWindow[1]}}))break;
   }
  }
  receipt.manifestFallback={originalBytes,returnedBytes:payload.length,originalVideoCount,returnedVideoCount:retained.videos.length,originalFrameCount,returnedFrameCount:retained.fullEncounter?.frames.length??0};
  receipt.clips=retained.frameEvidence;receipt.comparisons=retained.comparisons;receipt.enlarged=retained.enlarged;receipt.fullEncounter=retained.fullEncounter;
 }
 check(payload.length<=limit,'PB_FINAL_MANIFEST_CAPACITY');
 fs.mkdirSync(path.dirname(receiptPath),{recursive:true});fs.mkdirSync(path.dirname(manifestPath),{recursive:true});
 fs.writeFileSync(manifestPath,payload);const written=fs.readFileSync(manifestPath);
 check(written.equals(payload)&&written.length<=limit&&JSON.parse(written.toString('utf8')).status===receipt.status,'PB_FINAL_MANIFEST_WRITE_MISMATCH');
 fs.writeFileSync(receiptPath,JSON.stringify(receipt,null,2)+'\n');
 check(JSON.parse(fs.readFileSync(receiptPath,'utf8')).status===receipt.status,'PB_FINAL_RECEIPT_WRITE_MISMATCH');
}
function pbFinalizerSelfTest(temp){
 const rp=path.join(temp,'capacity-receipt.json'),mp=path.join(temp,'capacity-manifest.json');
 const read=()=>({r:JSON.parse(fs.readFileSync(rp,'utf8')),m:JSON.parse(fs.readFileSync(mp,'utf8')),bytes:fs.statSync(mp).size});
 const base=()=>({schema:'TEST_MANIFEST',candidateHead:PB_HEAD,predecessorHead:PB_PREVIOUS,status:'PASS_CLOSED',videos:[],frameEvidence:[],comparisons:[],enlarged:[],fullEncounter:null});
 const exact={...base(),note:'é — native'};const exactLimit=pbSize(exact);pbWriteFinal({status:'PASS_CLOSED'},exact,rp,mp,exactLimit);let a=read();check(a.bytes===exactLimit&&fs.readFileSync(mp).equals(pbSerialize(exact))&&a.r.status===a.m.status&&a.m.status==='PASS_CLOSED','PB_FINAL_EXACT_BYTE_BOUNDARY');
 const segment=(name,i)=>({file:name,startFrame:i,endFrameExclusive:i+1,sceneWindow:[i/PB_FPS,(i+1)/PB_FPS]});
 const full={complete:false,segments:[segment('first.mp4',0)],frames:[{index:0,sceneTime:0,pngSha256:'a'.repeat(64)}],coveredFrameCount:1,coveredSceneEnd:1/PB_FPS,terminalState:null};
 const partial={...base(),videos:[{name:'first.mp4',data:'a'.repeat(256)}],fullEncounter:full};pbWriteFinal({status:'FAIL_CLOSED',error:'TEST_PARTIAL'},partial,rp,mp,4096);a=read();check(a.bytes===pbSize(partial)&&a.m.videos.length===1&&a.m.fullEncounter.coveredFrameCount===1&&a.r.status===a.m.status&&a.m.status==='FAIL_CLOSED','PB_FINAL_PARTIAL_PRESERVED');
 const oversized={...base(),videos:[...partial.videos,{name:'second.mp4',data:'b'.repeat(8192)}],fullEncounter:{...full,complete:true,segments:[...full.segments,segment('second.mp4',1)],frames:[...full.frames,{index:1,sceneTime:1/PB_FPS,pngSha256:'b'.repeat(64)}],coveredFrameCount:2,coveredSceneEnd:2/PB_FPS}};
 check(pbSize(oversized)>4096,'PB_FINAL_TEST_OVERFLOW_INPUT');pbWriteFinal({status:'PASS_CLOSED'},oversized,rp,mp,4096);a=read();check(a.bytes<=4096&&a.bytes===a.r.manifestFallback.returnedBytes&&a.r.status==='FAIL_CLOSED'&&a.m.status===a.r.status&&a.m.artifactCustodyFailure===true&&a.m.videos.length===1&&a.m.videos[0].name==='first.mp4'&&a.m.fullEncounter.coveredFrameCount===1&&!a.m.fullEncounter.complete&&a.r.manifestFallback.originalFrameCount===2,'PB_FINAL_OVERFLOW_WRITTEN_FALLBACK');
 const none={...base(),videos:[{name:'large.mp4',data:'x'.repeat(8192)}],frameEvidence:[{file:'large.mp4'}]};pbWriteFinal({status:'PASS_CLOSED'},none,rp,mp,4096);a=read();check(a.bytes<=4096&&a.r.status===a.m.status&&a.m.status==='FAIL_CLOSED'&&a.m.videos.length===0&&a.m.artifactCustodyFailure===true,'PB_FINAL_MINIMAL_FALLBACK');
 console.log('PB_FINALIZER_DISK_BOUNDARY_PASS exactBytes='+exactLimit+' partialAndOverflowRetained=1 minimalFallbackBytes='+a.bytes);
}
function pbBudget(manifest,reserve=PB_GUARD){const actual=pbSize(manifest);check(actual+reserve<=PB_MANIFEST_LIMIT,'PB_MANIFEST_CAPACITY:'+actual+':RESERVE:'+reserve+':LIMIT:'+PB_MANIFEST_LIMIT);return actual;}
function pbAppend(manifest,video){manifest.videos.push(video);try{pbBudget(manifest);}catch(e){manifest.videos.pop();throw e;}}
function pbMakeComparisons(out,receipt,manifest){for(const turn of Object.keys(PB_WINDOWS)){const file=path.join(out,'comparison-'+turn+'.mp4');pbEncode(['-i',path.join(out,'previous-'+turn+'.mp4'),'-i',path.join(out,'repaired-'+turn+'.mp4'),'-filter_complex','[0:v][1:v]hstack=inputs=2','-frames:v','180'],file);const video=pbVideo(file,2*PB_WIDTH,PB_HEIGHT);pbAppend(manifest,video);receipt.comparisons.push({turn,left:'previous',right:'repaired',file:video.name,sha256:video.sha256,bytes:video.bytes,video:video.video});}}
async function pbCapture(browser,base,variant,v,out,receipt,manifest){
 // Trust only this ephemeral, loopback TLS fixture in this isolated authorized runner context.
 const context=await browser.newContext({viewport:{width:PB_WIDTH,height:PB_HEIGHT},deviceScaleFactor:1,reducedMotion:'no-preference',ignoreHTTPSErrors:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('requestfailed',r=>errors.push(r.url()+':'+r.failure()?.errorText));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.url()+':'+r.status())});
 try{const response=await page.goto(base+'/'+PB_DIR+'/index.html',{waitUntil:'load',timeout:120000});check(response?.status()===200,'PB_HTTP');
 const ready=await page.evaluate(async seed=>{document.documentElement.classList.add('harvest-encounter');const {authenticateFirstPartyAssets}=await import('./integrity.mjs');const transfers=[];const read=async(url,options)=>{const r=await fetch(url,options);const bytes=await r.arrayBuffer();const declared=r.headers.get('content-length');if(declared===null||Number(declared)!==bytes.byteLength)throw Error('PB_NETWORK_BODY_LENGTH:'+url);transfers.push({url:r.url,status:r.status,bytes:bytes.byteLength});return {ok:r.ok,status:r.status,redirected:r.redirected,url:r.url,headers:r.headers,body:new Response(bytes).body};};const a=await authenticateFirstPartyAssets(new URL('./',location.href),read);if(transfers.length!==20||new Set(transfers.map(x=>x.url)).size!==20)throw Error('PB_NETWORK_BODY_CENSUS');const placement=a.encounterModule.productionPlacement(a.placement,seed);const player=await a.previewModule.mountPreview({rabbitModule:a.rabbitModule,artBytes:a.artBytes,placement,backend:'WEBGL2',recording:true});player.pause();const view=document.querySelector('#view');view.dataset.seed=String(seed);view.dataset.behavior=placement.behaviorMode;document.documentElement.classList.add('harvest-assets-ready');view.style.visibility='visible';document.querySelector('#status').hidden=true;window.__pbPlayer=player;const i=player.inspect();return {seed,behavior:placement.behaviorMode,duration:player.bound.duration,sampler:player.bound.p3Binding?.sampler,backend:i.backend,glError:i.glError,reduced:i.reduced,playing:i.playing,transfers};},PB_SEED);
 check(ready.seed===PB_SEED&&ready.duration===600&&ready.sampler==='createAutonomousProgram'&&ready.backend==='WEBGL2'&&ready.glError===0&&!ready.playing&&!ready.reduced,'PB_READY:'+JSON.stringify(ready));receipt.variants[variant].ready=ready;await page.waitForLoadState('networkidle',{timeout:30000});check(errors.length===0,'PB_STARTUP_NETWORK_ERROR:'+errors.join('|'));
 for(const [turn,[start,end]] of Object.entries(PB_WINDOWS)){const dir=path.join(out,variant+'-'+turn+'-frames');fs.mkdirSync(dir);const frames=[];for(let i=0;i<PB_COUNT;i++){const t=start+i/PB_FPS;const state=await page.evaluate(async t=>{const p=window.__pbPlayer;p.pause();p.draw(t);await new Promise(requestAnimationFrame);const s=p.inspect();return {time:s.time,backend:s.backend,playing:s.playing,glError:s.glError,canvas:s.canvas};},t);check(Math.abs(state.time-t)<1e-7&&state.backend==='WEBGL2'&&!state.playing&&state.glError===0,'PB_FRAME_STATE:'+variant+':'+turn+':'+i);const png=await page.screenshot({type:'png',timeout:120000});check(png.readUInt32BE(16)===PB_WIDTH&&png.readUInt32BE(20)===PB_HEIGHT&&png.length>1500,'PB_FRAME_RASTER');const post=await page.evaluate(()=>window.__pbPlayer.inspect().glError);check(post===0&&errors.length===0,'PB_FRAME_ERROR:'+errors.join('|'));fs.writeFileSync(path.join(dir,String(i).padStart(4,'0')+'.png'),png);frames.push({index:i,sceneTime:t,pngSha256:sha(png),glError:state.glError,postCaptureGlError:post});}
 check(new Set(frames.map(f=>f.pngSha256)).size>1,'PB_STATIC_CAPTURE');const file=path.join(out,variant+'-'+turn+'.mp4');pbEncode(['-framerate','30','-start_number','0','-i',path.join(dir,'%04d.png'),'-frames:v','180'],file);const video=pbVideo(file,PB_WIDTH,PB_HEIGHT);pbAppend(manifest,video);receipt.clips.push({variant,head:v.head,turn,sceneWindow:[start,end],file:video.name,sha256:video.sha256,bytes:video.bytes,video:video.video,frames});const enlarged=path.join(out,variant+'-'+turn+'-enlarged.mp4');pbEncode(['-framerate','30','-start_number','0','-i',path.join(dir,'%04d.png'),'-vf','crop=540:360:750:450,scale=1080:720','-frames:v','180'],enlarged);const ev=pbVideo(enlarged,1080,720);pbAppend(manifest,ev);receipt.enlarged.push({variant,head:v.head,turn,file:ev.name,sha256:ev.sha256,crop:[750,450,540,360],sourceFrameReceipt:video.name,method:'CROP_AND_SCALE_ACTUAL_NATIVE_SCREENSHOTS_NO_GENERATED_FRAMES'});fs.rmSync(dir,{recursive:true,force:true});console.log('PB_CAPTURE_COMPLETE:'+variant+':'+turn+':180');}
 if(variant==='repaired'){pbMakeComparisons(out,receipt,manifest);await pbCaptureEncounter(page,errors,out,receipt,manifest,ready.duration);}
 }finally{await context.close();}}

async function pbCaptureEncounter(page,errors,out,receipt,manifest,duration){
 check(duration===600,'PB_FULL_DURATION');const count=duration*PB_FPS,chunk=180,group=1800;
 const full={head:PB_HEAD,seed:PB_SEED,sceneWindow:[0,duration],sourceViewport:[PB_WIDTH,PB_HEIGHT],outputViewport:[PB_WIDTH,PB_HEIGHT],fps:PB_FPS,encoding:'H264_CRF18_NATIVE_RESOLUTION',expectedFrames:count,coveredFrameCount:0,coveredSceneEnd:0,complete:false,segments:[],frames:[],terminalState:null,method:'NATIVE_FIXED_TIME_SAMPLING_30FPS_CONTIGUOUS_NO_INTERPOLATION'};
 receipt.fullEncounter=full;manifest.fullEncounter=full;
 const frame=async(t,index,terminal=false)=>{const state=await page.evaluate(async ({t,terminal})=>{const p=window.__pbPlayer;p.pause();const sample=p.draw(t);await new Promise(requestAnimationFrame);const s=p.inspect();return {time:s.time,backend:s.backend,playing:s.playing,glError:s.glError,canvas:s.canvas,...(terminal?{sample}: {})};},{t,terminal});check(Math.abs(state.time-t)<1e-7&&state.backend==='WEBGL2'&&!state.playing&&state.glError===0,'PB_FULL_FRAME_STATE:'+index);const png=await page.screenshot({type:'png',timeout:120000});check(png.readUInt32BE(16)===PB_WIDTH&&png.readUInt32BE(20)===PB_HEIGHT&&png.length>1500,'PB_FULL_FRAME_RASTER:'+index);const post=await page.evaluate(()=>window.__pbPlayer.inspect().glError);check(post===0&&errors.length===0,'PB_FULL_FRAME_ERROR:'+errors.join('|'));return {png,state,post};};
 // Verify the separate inclusive endpoint before the exclusive 0..17999 sampling grid. It is not an extra video frame.
 const terminal=await frame(duration,count,true);check(terminal.state.sample?.autonomy?.action==='REST'&&Math.abs(terminal.state.sample.time-duration)<1e-7,'PB_TERMINAL_NOT_REST');
 const terminalData=terminal.png.toString('base64');check(Buffer.from(terminalData,'base64').equals(terminal.png),'PB_TERMINAL_ROUNDTRIP');
 full.terminalState={sceneTime:duration,action:terminal.state.sample.autonomy.action,sample:terminal.state.sample,glError:terminal.state.glError,postCaptureGlError:terminal.post,pngSha256:sha(terminal.png),bytes:terminal.png.length,notVideoFrame:true};
 manifest.terminalEndpoint={name:'repaired-terminal-600s.png',encoding:'base64',data:terminalData,...full.terminalState};
 const frameReserve=n=>n*256+PB_GUARD;
 const before=pbBudget(manifest,frameReserve(count));full.capacityPlan={limitBytes:PB_MANIFEST_LIMIT,perVideoLimitBytes:PB_VIDEO_LIMIT,knownManifestBytesBeforeFull:before,reservedFrameReceiptAndOverheadBytes:frameReserve(count),availableBase64Bytes:PB_MANIFEST_LIMIT-before-frameReserve(count),historicalProbeBytes:87134751,historicalProbeNotPrediction:true,chunkFrames:chunk,segmentFrames:group,quality:'CRF18_1440x810_NO_DOWNSCALE',onExcess:'FAIL_CLOSED_RETAIN_RETURNED_SEGMENTS_NO_QUALITY_SUBSTITUTION'};
 pbBudget(manifest,frameReserve(count));
 for(let start=0;start<count;start+=group){
  const stop=Math.min(count,start+group),parts=[],pendingFrames=[];
  // Only one six-second native screenshot spool is retained at a time.
  for(let offset=start;offset<stop;offset+=chunk){const n=Math.min(chunk,stop-offset),dir=path.join(out,'full-frames');fs.mkdirSync(dir);
   for(let i=0;i<n;i++){const index=offset+i,t=index/PB_FPS,{png,state,post}=await frame(t,index);fs.writeFileSync(path.join(dir,String(i).padStart(4,'0')+'.png'),png);pendingFrames.push({index,sceneTime:t,pngSha256:sha(png),glError:state.glError,postCaptureGlError:post});}
   const part=path.join(out,'full-part-'+String(offset).padStart(5,'0')+'.mp4');pbEncode(['-framerate','30','-start_number','0','-i',path.join(dir,'%04d.png'),'-frames:v',String(n)],part);pbProbe(part,PB_WIDTH,PB_HEIGHT,n);parts.push({file:part,start:offset,count:n});fs.rmSync(dir,{recursive:true,force:true});
  }
  const list=path.join(out,'full-concat.txt');fs.writeFileSync(list,parts.map(p=>"file '"+path.basename(p.file)+"'").join('\n')+'\n');
  const file=path.join(out,'repaired-full-'+String(start).padStart(5,'0')+'.mp4');run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',file],out,360000);
  // Keep the original quality; if a 60-second segment exceeds the per-video limit, return its contiguous six-second parts instead.
  const chosen=fs.statSync(file).size<=PB_VIDEO_LIMIT?[{file,start,count:stop-start}]:parts;
  const pendingVideos=chosen.map(p=>pbVideo(p.file,PB_WIDTH,PB_HEIGHT,p.count));
  const pendingSegments=chosen.map((p,i)=>({file:pendingVideos[i].name,sha256:pendingVideos[i].sha256,bytes:pendingVideos[i].bytes,startFrame:p.start,endFrameExclusive:p.start+p.count,sceneWindow:[p.start/PB_FPS,(p.start+p.count)/PB_FPS],frames:p.count,video:pendingVideos[i].video}));
  const oldVideos=manifest.videos.length,oldSegments=full.segments.length,oldFrames=full.frames.length;
  manifest.videos.push(...pendingVideos);full.segments.push(...pendingSegments);full.frames.push(...pendingFrames);full.coveredFrameCount=full.frames.length;full.coveredSceneEnd=stop/PB_FPS;
  try{pbBudget(manifest,frameReserve(count-stop));}catch(e){manifest.videos.length=oldVideos;full.segments.length=oldSegments;full.frames.length=oldFrames;full.coveredFrameCount=oldFrames;full.coveredSceneEnd=start/PB_FPS;full.unreturnedCapture={startFrame:start,endFrameExclusive:stop,bytes:pendingVideos.reduce((a,v)=>a+v.bytes,0)};throw e;}
  for(const p of parts)fs.rmSync(p.file,{force:true});fs.rmSync(file,{force:true});console.log('PB_FULL_CAPTURE_PROGRESS:'+stop+'/'+count);
 }
 let next=0;for(const v of full.segments){check(v.startFrame===next&&v.endFrameExclusive-v.startFrame===v.frames&&v.sceneWindow[0]===next/PB_FPS&&v.sceneWindow[1]===v.endFrameExclusive/PB_FPS,'PB_FULL_SEGMENT_ORDER');next=v.endFrameExclusive;}
 check(next===count&&full.frames.length===count&&full.frames.every((f,i)=>f.index===i&&f.sceneTime===i/PB_FPS)&&new Set(full.frames.map(f=>f.pngSha256)).size>1,'PB_FULL_FRAME_CENSUS');full.complete=true;pbBudget(manifest);
}

function pbSelfTest(){check(PB_COUNT===PB_FPS*6&&Object.values(PB_WINDOWS).every(([s,e])=>Math.round((e-s)*PB_FPS)===PB_COUNT),'PB_TIME_GRID');check(PB_HEAD!==PB_PREVIOUS&&PB_DELTA.length===5,'PB_HEAD_ISOLATION');const fake=['--candidate-head',PB_HEAD,'--execution-holder','PB_SELF_TEST','--output','/tmp/pb-a.json','--manifest-output','/tmp/pb-b.json'];check(pbArgs(fake)['--candidate-head']===PB_HEAD,'PB_ARGS_TEST');let rejected=false;try{pbArgs(fake.map(x=>x===PB_HEAD?PB_PREVIOUS:x));}catch{rejected=true;}check(rejected,'PB_NEGATIVE_HEAD');const temp=fs.mkdtempSync(path.join(os.tmpdir(),'pb-self-'));try{const file=path.join(temp,'synthetic-transport-test.mp4');pbEncode(['-f','lavfi','-i','testsrc2=size=64x64:rate=30','-frames:v','180'],file);const v=pbVideo(file,64,64);const part=path.join(temp,'native.mp4');pbEncode(['-f','lavfi','-i','testsrc2=size=1440x810:rate=30','-frames:v','30'],part);pbProbe(part,1440,810,30);const list=path.join(temp,'concat.txt');fs.writeFileSync(list,"file 'native.mp4'\nfile 'native.mp4'\n");const combined=path.join(temp,'combined.mp4');run('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',combined],temp);pbVideo(combined,1440,810,60);check(PB_DESCRIPTOR_OPERATION!==PB_OPERATION&&600*PB_FPS===18000,'PB_SUCCESSOR_AND_FULL_GRID');let capRejected=false;try{pbBudget({videos:[]},PB_MANIFEST_LIMIT);}catch{capRejected=true;}check(capRejected,'PB_CAPACITY_NEGATIVE');pbFinalizerSelfTest(temp);const round=JSON.parse(JSON.stringify(v));check(sha(Buffer.from(round.data,'base64'))===v.sha256&&round.video.nb_read_frames==='180','PB_MANIFEST_ROUNDTRIP');}finally{fs.rmSync(temp,{recursive:true,force:true});}console.log('HARVEST_GEN3521_PLAYBACK_SELF_TEST_PASS_SYNTHETIC_TRANSPORT_ONLY');}
async function mainPlayback(){const opts=pbArgs(process.argv.slice(2));const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dgb-gen3522-playback-'));const receipt={schema:PB_SCHEMA,operationId:PB_OPERATION,descriptorOperationId:PB_DESCRIPTOR_OPERATION,executionHolder:opts['--execution-holder'],candidateHead:PB_HEAD,predecessorHead:PB_PREVIOUS,governingHead:PB_GOVERNING,status:'INCOMPLETE',seed:PB_SEED,fps:PB_FPS,viewport:[PB_WIDTH,PB_HEIGHT],variants:{},clips:[],comparisons:[],enlarged:[],fullEncounter:null,sourceMutationPerformed:false,productMutationPerformed:false,workflowMutationPerformed:false,branchCreated:false,mergePerformed:false,deploymentPerformed:false,releasePerformed:false,publicationPerformed:false,originalPrivateAssetInCI:false,artisticC1Accepted:false,physicalDeviceAccepted:false,qualificationCeiling:'EXACT_PUBLIC_SOURCE_RENDERED_PLAYBACK_NOT_PHYSICAL_PERFORMANCE_OR_ARTISTIC_KEEP'};const manifest={schema:'HARVEST_GEN3521_PLAYBACK_VIDEO_MANIFEST_v1',candidateHead:PB_HEAD,predecessorHead:PB_PREVIOUS,videos:[],frameEvidence:receipt.clips,comparisons:receipt.comparisons,enlarged:receipt.enlarged,fullEncounter:null,historicalReuse:{run:46580022883,artifact:15455575254,archiveSha256:'a2c391d6fe2300c99a178afe5c7a3b78debe5f4d8d3df46c5f46964a2cf921e0',heads:['504a084793cc58c6a56565003cb3fe4f87ce0013','a872faf665cebe602ad11f5c42d521dfc0d67348'],rerendered:false}};let browser=null,server=null;try{const keyFile=path.join(tmp,'loopback.key'),certFile=path.join(tmp,'loopback.crt');run('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1','-keyout',keyFile,'-out',certFile],tmp);const key=fs.readFileSync(keyFile),cert=fs.readFileSync(certFile);const deps=path.join(tmp,'browser-deps');fs.mkdirSync(deps);run('npm',['install','--prefix',deps,'--no-save','--no-package-lock','--no-audit','playwright@1.56.1'],tmp,400000);run(process.execPath,[path.join(deps,'node_modules/playwright/cli.js'),'install','--with-deps','chromium'],tmp,400000);const {chromium}=createRequire(path.join(deps,'package.json'))('playwright');browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});receipt.browserVersion=browser.version();for(const [variant,v] of Object.entries(PB_VARIANTS)){const root=path.join(tmp,variant);const checkout=pbCheckout(root,v);receipt.variants[variant]={head:v.head,closure:checkout.records,reviewSha256:checkout.reviewSha256};server=await pbServer(checkout.files,key,cert);await pbCapture(browser,'https://127.0.0.1:'+server.address().port,variant,v,tmp,receipt,manifest);await new Promise(resolve=>server.close(resolve));server=null;check(run('git',['status','--porcelain','--untracked-files=no'],root)==='','PB_POST_CAPTURE_DIRTY');}check(receipt.clips.length===4&&receipt.comparisons.length===2&&receipt.enlarged.length===4&&receipt.fullEncounter?.complete===true&&receipt.fullEncounter.frames.length===18000&&manifest.videos.length===10+receipt.fullEncounter.segments.length&&receipt.clips.reduce((a,b)=>a+b.frames.length,0)===720,'PB_FINAL_CENSUS');receipt.status='PASS_CLOSED';}catch(e){receipt.status='FAIL_CLOSED';receipt.error=String(e.stack||e).slice(0,3000);}finally{if(browser)await browser.close().catch(()=>{});if(server)await new Promise(resolve=>server.close(resolve));manifest.status=receipt.status;manifest.frameEvidence=receipt.clips;manifest.comparisons=receipt.comparisons;manifest.enlarged=receipt.enlarged;manifest.fullEncounter=receipt.fullEncounter;pbWriteFinal(receipt,manifest,opts['--output'],opts['--manifest-output']);fs.rmSync(tmp,{recursive:true,force:true});}console.log(JSON.stringify({status:receipt.status,clips:receipt.clips.length,comparisons:receipt.comparisons.length,error:receipt.error??null}));if(receipt.status!=='PASS_CLOSED')process.exitCode=1;}

async function main(){
  if(process.argv.length===3&&process.argv[2]==='--self-test-harvest-gen3521-playback')return pbSelfTest();
  if(process.argv.includes('--candidate-head')&&process.argv[process.argv.indexOf('--candidate-head')+1]===PB_HEAD)return mainPlayback();
  if(process.argv.length===3&&process.argv[2]==='--self-test-harvest'){
    check(Object.keys(HARVEST_BLOBS).length===6&&HARVEST_HEAD!==HEAD&&HARVEST_HEAD!==GEN3430_HEAD,'HARVEST_MODE_ISOLATION');
    check(HARVEST_CASES.length===3&&HARVEST_BASE.length===40,'HARVEST_EXACT_BINDINGS');
    console.log('HARVEST_GEN3450_FIXED_HTTP_WEBGL12_QUALIFIER_SELF_TEST_PASS');return;
  }
  if(process.argv.includes('--candidate-head')&&process.argv[process.argv.indexOf('--candidate-head')+1]===HARVEST_HEAD)return mainHarvest();

  if(process.argv.includes('--candidate-head')&&process.argv[process.argv.indexOf('--candidate-head')+1]===GEN3430_HEAD)return mainGen3430();
  if(process.argv.length===3&&process.argv[2]==='--self-test-gen3430'){
    check(Object.keys(GEN3430_BLOBS).length===5&&GEN3430_HEAD!==HEAD,'GEN3430_ISOLATION_SELF_TEST');
    console.log('GEN3430_FIXED_QUALIFIER_SELF_TEST_PASS');return;
  }
  if(process.argv.length===3&&process.argv[2]==='--self-test'){
    check(blob(Buffer.from('hello\n'))==='ce013625030ba8dba906f756967f9e9ca394464a','GIT_BLOB_HASH_TEST');
    check(Object.keys(blobs).length===5&&Object.keys(protectedBlobs).length===10,'GEN3310_FROZEN_SOURCE_POPULATION_TEST');
    check(HEAD.length===40&&cases.length===3,'TEST_IDENTITY_FAILURE');
    console.log('GRAPHICS_GEN3310_HTTP_WEBGL12_QUALIFIER_SELF_TEST_PASS');return;
  }
  const opts=args(process.argv.slice(2));
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dgb-gen3310-http-'));
  const root=path.join(tmp,'candidate'),deps=path.join(tmp,'browser-deps');
  const receipt={schema:SCHEMA,operationId:OPERATION,executionHolder:opts['--execution-holder'],candidateHead:HEAD,governingHead:GOVERNING,status:'INCOMPLETE',cases:[],sourceMutationPerformed:false,productMutationPerformed:false,originalGen3273RunnerUntouched:true,originalGen3298RunnerUntouched:true,originalGen3302RunnerUntouched:true,workflowMutationPerformed:false,branchCreated:false,mergePerformed:false,deploymentPerformed:false,releasePerformed:false,publicationPerformed:false,physicalDeviceAccepted:false,rabbitArtAccepted:false,originalPrivateM13HttpAccepted:false,originalPrivateAssetInCI:false,qualificationCeiling:'PUBLIC_SOURCE_NEUTRAL_SERVED_HTTP_ONLY'};
  const manifest={schema:'DGB_GRAPHICS_GEN3310_HTTP_SCREENSHOT_MANIFEST_v1',candidateHead:HEAD,images:[]};
  let browser=null,server=null;
  try{
    receipt.changedPaths=checkout(root);receipt.sourceBlobs={...blobs,...protectedBlobs};
    receipt.native=nativeTests(root);
    check(receipt.native.exitStatus===0&&receipt.native.processError===null,
      'NATIVE_PROCESS_FAILED:'+receipt.native.exitStatus+':'+receipt.native.signal);
    check(receipt.native.fail===0,'NATIVE_ASSERTION_FAILURE:'+receipt.native.firstFailure);
    check(receipt.native.pass!==null&&receipt.native.pass>=100,'NATIVE_TEST_POPULATION_INCOMPLETE');
    fs.mkdirSync(deps,{recursive:true});
    run('npm',['install','--prefix',deps,'--no-save','--no-package-lock','--no-audit','playwright@1.56.1'],tmp,400000);
    run(process.execPath,[path.join(deps,'node_modules/playwright/cli.js'),'install','--with-deps','chromium'],tmp,400000);
    const {chromium}=createRequire(path.join(deps,'package.json'))('playwright');
    server=serverFor(root);
    await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
    browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
    receipt.browserVersion=browser.version();receipt.transport='ACTUAL_HTTP_ORIGINAL_MODULE_URLS';
    const base='http://127.0.0.1:'+server.address().port;
    for(const cfg of cases)receipt.cases.push(await oneCase(browser,base,cfg,manifest.images));
    receipt.cases.push(await webgl1FallbackCase(browser,base,manifest.images));
    receipt.status=receipt.cases.length===4&&receipt.cases.every(v=>v.pass)&&manifest.images.length===172?'PASS_CLOSED':'FAIL_CLOSED';
  }catch(e){receipt.status='FAIL_CLOSED';receipt.errorCode='FIXED_QUALIFICATION_FAILED';receipt.error=String(e.stack||e).slice(0,1900);}
  finally{
    if(browser)await browser.close().catch(()=>{});
    if(server)await new Promise(ok=>server.close(ok));
    try{receipt.checkoutClean=run('git',['status','--porcelain','--untracked-files=no'],root)==='';}catch{receipt.checkoutClean=false;}
    if(!receipt.checkoutClean){receipt.status='FAIL_CLOSED';receipt.errorCode=receipt.errorCode||'WORKTREE_CLEANLINESS_UNVERIFIED';}
    manifest.imageCount=manifest.images.length;
    fs.mkdirSync(path.dirname(opts['--output']),{recursive:true});fs.mkdirSync(path.dirname(opts['--manifest-output']),{recursive:true});
    fs.writeFileSync(opts['--output'],JSON.stringify(receipt,null,2)+'\n');
    fs.writeFileSync(opts['--manifest-output'],JSON.stringify(manifest)+'\n');
    fs.rmSync(tmp,{recursive:true,force:true});
  }
  console.log(JSON.stringify({status:receipt.status,head:HEAD,cases:receipt.cases.map(x=>({id:x.id,pass:x.pass,error:x.error?.slice(0,250)})),images:manifest.images.length}));
  if(receipt.status!=='PASS_CLOSED')process.exitCode=1;
}
main().catch(e=>{console.error(String(e.stack||e));process.exitCode=1;});
