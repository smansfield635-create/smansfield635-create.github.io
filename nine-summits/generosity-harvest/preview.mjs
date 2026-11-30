// Gen3501 composition; frozen module and art authenticated before binding.
import {createHarvestScene} from './harvest.motion.js?v=harvest-gen3506-p5-v1';
const REFERENCE_DURATION=30.8;
// Foreground foliage daylight, independent of rejected wheat: source support [1340,1560)x[665,770).
function createFoliageDaylight(view,canvas){
 const layer=document.createElement('div');layer.setAttribute('aria-hidden','true');layer.setAttribute('data-harvest-foliage-daylight','v1');
 Object.assign(layer.style,{position:'absolute',left:`${1342/1672*100}%`,top:`${667/941*100}%`,width:`${216/1672*100}%`,height:`${101/941*100}%`,pointerEvents:'none',opacity:'0',background:'radial-gradient(ellipse closest-side at center,rgba(255,224,158,1) 0%,rgba(255,224,158,.58) 46%,rgba(255,224,158,.14) 75%,transparent 94%,transparent 100%)'});
 view.insertBefore(layer,canvas);let previousStep=-1,previousOpacity=0;
 return (seconds,enabled)=>{
  if(!enabled||seconds===0){if(previousOpacity!==0)layer.style.opacity='0';previousOpacity=0;previousStep=-1;return;}
  const step=Math.floor(seconds*4);if(step===previousStep)return;previousStep=step;const t=step/4;
  const opacity=Math.round(1000*Math.min(1,t/3)*(.08+.035*Math.sin(.27*t)+.025*Math.sin(.13*t+1.2)))/1000;
  if(opacity!==previousOpacity){layer.style.opacity=String(opacity);previousOpacity=opacity;}
 };
}
export async function mountPreview({rabbitModule,artBytes,backend='AUTO',placement,recording=false,onEnded=()=>{}}){
 const view=document.querySelector('#view'),canvas=view.querySelector('canvas'),art=view.querySelector('img'),button=document.querySelector('#play'),reset=document.querySelector('#reset');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 art.src=URL.createObjectURL(new Blob([artBytes],{type:'image/png'}));await art.decode();if(art.naturalWidth!==1672||art.naturalHeight!==941)throw Error('ART_DIMENSIONS');
 const scene=createHarvestScene(canvas,{backend,reducedMotion:true,illustrationMode:true});
 const size=()=>{if(document.documentElement.classList.contains('harvest-encounter')){scene.resize(1672,941,1);return;}let r=view.getBoundingClientRect();scene.resize(r.width,r.height,1)};size();const bound=scene.attachFirstPartyRabbit(rabbitModule,placement);const p3=['P3_AUTONOMY','P4_AUTONOMY'].includes(placement.behaviorMode),DURATION=p3?placement.autonomy.durationMs/1000:placement.behaviorMode==='P2_FORCED'?10:REFERENCE_DURATION;if(p3&&bound.p3Binding?.sampler!=='createAutonomousProgram')throw Error('HARVEST_P3_BINDING');if(placement.behaviorMode==='P2_FORCED'&&bound.p2Binding?.sampler!=='createVerticalProgram')throw Error('HARVEST_P2_BINDING');if(bound.duration!==DURATION||bound.candidate!=='A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1')throw Error('HARVEST_FIRST_PARTY_BINDING');
 const gl=canvas.getContext(scene.backend==='WEBGL2'?'webgl2':'webgl');let t=0,playing=false,raf=0,start=0,last=null,previousFrame=null;
 const daylight=p3?createFoliageDaylight(view,canvas):null;
 const draw=(v)=>{t=Math.max(0,Math.min(DURATION,v));if(daylight)daylight(t,!media.matches);last=scene.drawFirstPartyRabbit(t);return last};
 const pause=()=>{playing=false;cancelAnimationFrame(raf);raf=0;if(button)button.textContent='Play cycle'};
 const play=()=>{if(playing||media.matches||document.hidden)return;if(t>=DURATION){if(p3)return;draw(0);}playing=true;previousFrame=null;start=performance.now()-t*1000;if(button)button.textContent='Pause';const tick=now=>{if(!playing)return;if(p3){if(document.hidden||media.matches){pause();return;}const dt=previousFrame===null?0:Math.max(0,Math.min(.1,(now-previousFrame)/1000));previousFrame=now;draw(Math.min(DURATION,t+dt));if(t>=DURATION){pause();onEnded();return;}}else draw(((now-start)/1000)%DURATION);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
 if(button)button.onclick=()=>playing?pause():play();if(reset)reset.onclick=()=>{draw(0);pause()};media.addEventListener('change',e=>{if(e.matches){pause();if(daylight)daylight(t,false)}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});if(!recording)new ResizeObserver(()=>{size();draw(t)}).observe(view);
 const inspect=()=>({time:t,playing,frame:Math.round(t*120),backend:scene.backend,scene:scene.status(),reduced:media.matches,canvas:[canvas.width,canvas.height],art:[art.naturalWidth,art.naturalHeight],glError:gl.getError()});
 function raster(v){const r=draw(v);let p=new Uint8Array(canvas.width*canvas.height*4);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);let nonzero=0,minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;for(let y=0,i=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++,i+=4){if(p[i+3]>32){nonzero++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}}return {r,nonzero,bounds:[minX,canvas.height-1-maxY,maxX,canvas.height-1-minY],glError:gl.getError()};}
 draw(0);return {bound,draw,raster,play,pause,inspect,scene};
}
