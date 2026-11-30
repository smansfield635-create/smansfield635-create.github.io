// Gen3501 composition; frozen module and art authenticated before binding.
import {createHarvestScene} from './harvest.motion.js?v=harvest-gen3506-p5-v1';
const REFERENCE_DURATION=30.8;
// Gen3510: source-derived local wheat band; the original art and native rabbit renderer stay untouched.
// Frozen source coordinates: x=[1045,1280], y=[380,439], horizontal |dx| <= 3px, base y=439.
// Three feathered sections of one region, each sheared about the same fixed base (not a translated crop).
function createWheatMotion(view,art,canvas){
 const ns='http://www.w3.org/2000/svg', make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
 const layer=make('svg',{viewBox:'0 0 1672 941',preserveAspectRatio:'none','aria-hidden':'true','data-harvest-wheat':'v1',focusable:'false'});
 Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',overflow:'hidden',visibility:'hidden'});
 const defs=make('defs',{});layer.append(defs);
 const source=make('image',{id:'harvest-wheat-original-v1',href:art.src,x:0,y:0,width:1672,height:941,preserveAspectRatio:'none'});defs.append(source);
 const fade=make('radialGradient',{id:'harvest-wheat-feather-v1',cx:'50%',cy:'50%',r:'50%'});
 for(const [offset,opacity] of [[0,1],[.64,1],[.83,.55],[1,0]])fade.append(make('stop',{offset,'stop-color':'white','stop-opacity':opacity}));defs.append(fade);
 const sections=[[1045,1124,2.7,0],[1124,1201,3,1.7],[1201,1280,2.4,3.2]];
 const uses=sections.map(([left,right,amplitude,phase],i)=>{
  const id='harvest-wheat-mask-v1-'+i,mask=make('mask',{id,maskUnits:'userSpaceOnUse',maskContentUnits:'userSpaceOnUse',x:left,y:380,width:right-left,height:59,'mask-type':'alpha'});
  mask.append(make('rect',{x:left,y:380,width:right-left,height:59,fill:'url(#harvest-wheat-feather-v1)'}));defs.append(mask);
  const group=make('g',{mask:'url(#'+id+')'}),use=make('use',{href:'#harvest-wheat-original-v1'});group.append(use);layer.append(group);return {use,amplitude,phase};
 });
 view.insertBefore(layer,canvas);
 let previous=-1,visible=false;
 return (seconds,enabled)=>{
  const show=enabled&&seconds>0;
  if(show!==visible){layer.style.visibility=show?'visible':'hidden';visible=show;}
  if(!show||seconds===previous)return;
  previous=seconds;
  // Two low-frequency waves with different phase per section; the onset is continuous at t=0.
  const onset=Math.min(1,seconds/1.5);
  for(const {use,amplitude,phase} of uses){const dx=amplitude*onset*(.72*Math.sin(1.48*seconds+phase)+.28*Math.sin(.69*seconds+phase*.53));const shear=-dx/59;use.setAttribute('transform',`matrix(1 0 ${shear} 1 ${-439*shear} 0)`);}
 };
}

export async function mountPreview({rabbitModule,artBytes,backend='AUTO',placement,recording=false,onEnded=()=>{}}){
 const view=document.querySelector('#view'),canvas=view.querySelector('canvas'),art=view.querySelector('img'),button=document.querySelector('#play'),reset=document.querySelector('#reset');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 art.src=URL.createObjectURL(new Blob([artBytes],{type:'image/png'}));await art.decode();if(art.naturalWidth!==1672||art.naturalHeight!==941)throw Error('ART_DIMENSIONS');
 const scene=createHarvestScene(canvas,{backend,reducedMotion:true,illustrationMode:true});
 const size=()=>{if(document.documentElement.classList.contains('harvest-encounter')){scene.resize(1672,941,1);return;}let r=view.getBoundingClientRect();scene.resize(r.width,r.height,1)};size();const bound=scene.attachFirstPartyRabbit(rabbitModule,placement);const p3=['P3_AUTONOMY','P4_AUTONOMY'].includes(placement.behaviorMode),DURATION=p3?placement.autonomy.durationMs/1000:placement.behaviorMode==='P2_FORCED'?10:REFERENCE_DURATION;if(p3&&bound.p3Binding?.sampler!=='createAutonomousProgram')throw Error('HARVEST_P3_BINDING');if(placement.behaviorMode==='P2_FORCED'&&bound.p2Binding?.sampler!=='createVerticalProgram')throw Error('HARVEST_P2_BINDING');if(bound.duration!==DURATION||bound.candidate!=='A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1')throw Error('HARVEST_FIRST_PARTY_BINDING');
 const gl=canvas.getContext(scene.backend==='WEBGL2'?'webgl2':'webgl');let t=0,playing=false,raf=0,start=0,last=null,previousFrame=null;
 const wheat=p3?createWheatMotion(view,art,canvas):null;
 const draw=(v)=>{t=Math.max(0,Math.min(DURATION,v));if(wheat)wheat(t,!media.matches);last=scene.drawFirstPartyRabbit(t);return last};
 const pause=()=>{playing=false;cancelAnimationFrame(raf);raf=0;if(button)button.textContent='Play cycle'};
 const play=()=>{if(playing||media.matches||document.hidden)return;if(t>=DURATION){if(p3)return;draw(0);}playing=true;previousFrame=null;start=performance.now()-t*1000;if(button)button.textContent='Pause';const tick=now=>{if(!playing)return;if(p3){if(document.hidden||media.matches){pause();return;}const dt=previousFrame===null?0:Math.max(0,Math.min(.1,(now-previousFrame)/1000));previousFrame=now;draw(Math.min(DURATION,t+dt));if(t>=DURATION){pause();onEnded();return;}}else draw(((now-start)/1000)%DURATION);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
 if(button)button.onclick=()=>playing?pause():play();if(reset)reset.onclick=()=>{draw(0);pause()};media.addEventListener('change',e=>{if(e.matches)pause();if(wheat)wheat(t,!e.matches)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});if(!recording)new ResizeObserver(()=>{size();draw(t)}).observe(view);
 const inspect=()=>({time:t,playing,frame:Math.round(t*120),backend:scene.backend,scene:scene.status(),reduced:media.matches,canvas:[canvas.width,canvas.height],art:[art.naturalWidth,art.naturalHeight],glError:gl.getError()});
 function raster(v){const r=draw(v);let p=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let nonzero=0,minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;for(let y=0,i=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++,i+=4){if(p[i+3]>32){nonzero++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}return {r,nonzero,bounds:[minX,canvas.height-1-maxY,maxX,canvas.height-1-minY],glError:gl.getError()};}
 draw(0);return {bound,draw,raster,play,pause,inspect,scene};
}
