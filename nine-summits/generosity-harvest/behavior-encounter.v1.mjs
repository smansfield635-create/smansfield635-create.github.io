// Gen3506 P5: production opportunity stream for the existing qualified HOME graph.
import {planAutonomy} from './behavior-autonomy.v1.mjs';
export const ENCOUNTER_VERSION='harvest-encounter-v1';
export const ENCOUNTER_MS=600000;
export function createEncounterConfig(seed,durationMs=ENCOUNTER_MS){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(durationMs)||durationMs<1200||durationMs>ENCOUNTER_MS)throw Error('HARVEST_ENCOUNTER_CONFIG');
 let rng=(seed^0x9e3779b9)>>>0;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
 const events=[];const opportunity=(at,action)=>{const strength=.94+.06*random();if(at<durationMs)events.push({at,type:'opportunity',action,strength});};
 random();random();let at=Math.round(random()*8400);
 while(at<durationMs){
  opportunity(at,'ROUTE');
  const actions=random()<.5?['INVESTIGATE','DEEP_REST']:['DEEP_REST','INVESTIGATE'];
  opportunity(at+Math.round(41000+random()*3000),actions[0]);
  opportunity(at+Math.round(59000+random()*2000),actions[1]);
  at+=Math.round(76000+random()*8000);
 }
 return Object.freeze({seed,durationMs,repertoire:'P4',events:Object.freeze(events.map(Object.freeze))});
}
export function productionPlacement(placement,seed){
 if(!placement||placement.behaviorMode!=='P4_AUTONOMY')throw Error('HARVEST_ENCOUNTER_MODE');
 const autonomy=createEncounterConfig(seed);planAutonomy(autonomy);return Object.freeze({...placement,autonomy});
}
export function referencePlacement(placement){const {behaviorMode,autonomy,...base}=placement;return Object.freeze(base);}
