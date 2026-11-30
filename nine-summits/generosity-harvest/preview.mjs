// Gen3501 composition; frozen module and art authenticated before binding.
import {createHarvestScene} from './harvest.motion.js?v=harvest-gen3506-p5-v1';
const REFERENCE_DURATION=30.8;
export async function mountPreview({rabbitModule,artBytes,backend='AUTO',placement,recording=false,onEnded=()=>{}}){
 const view=document.querySelector('#view'),canvas=view.querySelector('canvas'),art=view.querySelector('img'),button=document.querySelector('#play'),reset=document.querySelector('#reset');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 art.src=URL.createObjectURL(new Blob([artBytes],{type:'image/png'}));await art.decode();if(art.naturalWidth!==1672||art.naturalHeight!==941)throw Error('ART_DIMENSIONS');
 // Gen3511: one analytic foreground daylight layer, in original artwork coordinates.
 const foliageDaylight=document.createElement('div');
 foliageDaylight.setAttribute('aria-hidden','true');foliageDaylight.dataset.harvestFoliageDaylight='true';foliageDaylight.hidden=true;
 foliageDaylight.style.cssText=`position:absolute;left:${1340/1672*100}%;top:${665/941*100}%;width:${220/1672*100}%;height:${105/941*100}%;pointer-events:none;opacity:0;background:radial-gradient(ellipse closest-side at 50% 50%,rgba(255,218,151,.85) 0%,rgba(255,218,151,.45) 48%,rgba(255,218,151,0) 92%)`;
 view.insertBefore(foliageDaylight,canvas);
 const scene=createHarvestScene(canvas,{backend,reducedMotion:true,illustrationMode:true});
 const size=()=>{if(document.documentElement.classList.contains('harvest-encounter')){scene.resize(1672,941,1);return;}let r=view.getBoundingClientRect();scene.resize(r.width,r.height,1)};size();const bound=scene.attachFirstPartyRabbit(rabbitModule,placement);const p3=['P3_AUTONOMY','P4_AUTONOMY'].includes(placement.behaviorMode),DURATION=p3?placement.autonomy.durationMs/1000:placement.behaviorMode==='P2_FORCED'?10:REFERENCE_DURATION;if(p3&&bound.p3Binding?.sampler!=='createAutonomousProgram')throw Error('HARVEST_P3_BINDING');if(placement.behaviorMode==='P2_FORCED'&&bound.p2Binding?.sampler!=='createVerticalProgram')throw Error('HARVEST_P2_BINDING');if(bound.duration!==DURATION||bound.candidate!=='A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1')throw Error('HARVEST_FIRST_PARTY_BINDING');
 const gl=canvas.getContext(scene.backend==='WEBGL2'?'webgl2':'webgl');let t=0,playing=false,raf=0,start=0,last=null,previousFrame=null;
 let lastLightTime=0,lightOpacity=0;
 const smoothLightRamp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const updateFoliageDaylight=()=>{
  if(t===0){foliageDaylight.hidden=true;lastLightTime=0;return;}
  if(media.matches||document.hidden||(!playing&&!recording)||t>=DURATION)return;
  const elapsed=t>=lastLightTime?t-lastLightTime:(p3?0:DURATION-lastLightTime+t);
  if(elapsed<.25)return;
  // Slow, nonuniform variation; no independent clock, timer, or animation.
  const envelope=smoothLightRamp(t/8)*(p3?1:smoothLightRamp((DURATION-t)/8));
  const opacity=envelope*Math.max(0,Math.min(.16,.075+.042*Math.sin(.13*t+.7)+.025*Math.sin(.071*t+2.1)+.012*Math.sin(.031*t+1.2)));
  if(opacity!==lightOpacity){foliageDaylight.style.opacity=String(opacity);lightOpacity=opacity;}
  foliageDaylight.hidden=false;lastLightTime=t;
 };
 const draw=(v)=>{t=Math.max(0,Math.min(DURATION,v));last=scene.drawFirstPartyRabbit(t);updateFoliageDaylight();return last};
 const pause=()=>{playing=false;cancelAnimationFrame(raf);raf=0;if(button)button.textContent='Play cycle'};
 const play=()=>{if(playing||media.matches||document.hidden)return;if(t>=DURATION){if(p3)return;draw(0);}playing=true;previousFrame=null;start=performance.now()-t*1000;if(button)button.textContent='Pause';const tick=now=>{if(!playing)return;if(p3){if(document.hidden||media.matches){pause();return;}const dt=previousFrame===null?0:Math.max(0,Math.min(.1,(now-previousFrame)/1000));previousFrame=now;draw(Math.min(DURATION,t+dt));if(t>=DURATION){pause();onEnded();return;}}else draw(((now-start)/1000)%DURATION);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
 if(button)button.onclick=()=>playing?pause():play();if(reset)reset.onclick=()=>{draw(0);pause()};media.addEventListener('change',e=>{if(e.matches){foliageDaylight.hidden=true;pause()}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});if(!recording)new ResizeObserver(()=>{size();draw(t)}).observe(view);
 const inspect=()=>({time:t,playing,frame:Math.round(t*120),backend:scene.backend,scene:scene.status(),reduced:media.matches,canvas:[canvas.width,canvas.height],art:[art.naturalWidth,art.naturalHeight],glError:gl.getError()});
 function raster(v){const r=draw(v);let p=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let nonzero=0,minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;for(let y=0,i=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++,i+=4){if(p[i+3]>32){nonzero++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}return {r,nonzero,bounds:[minX,canvas.height-1-maxY,maxX,canvas.height-1-minY],glError:gl.getError()};}
 draw(0);return {bound,draw,raster,play,pause,inspect,scene};
}
