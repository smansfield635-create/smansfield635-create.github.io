// Gen3506 P5: production opportunity stream for the existing qualified HOME graph.
import {planAutonomy} from './behavior-autonomy.v1.mjs';
export const ENCOUNTER_VERSION='harvest-encounter-v1';
export const ENCOUNTER_MS=600000;
export function createEncounterConfig(seed,durationMs=ENCOUNTER_MS){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Number.isInteger(durationMs)||durationMs<1200||durationMs>ENCOUNTER_MS)throw Error('HARVEST_ENCOUNTER_CONFIG');
 let rng=(seed^0x9e3779b9)>>>0;const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};
 // A seeded authored proxy opportunity stream. No claimed live sensors or physiological state.
 // Initial quiet dwell, then occasional opportunities; weak opportunities may lose to quiet rest.
 const events=[];let at=0;while(at<durationMs){const choice=random(),strength=.18+.82*random();
  events.push({at,type:'opportunity',action:choice<.48?'INVESTIGATE':choice<.82?'DEEP_REST':'ROUTE',strength});
  at+=Math.round(18000+random()*32000);
 }
 return Object.freeze({seed,durationMs,repertoire:'P4',events:Object.freeze(events.map(Object.freeze))});
}
export function productionPlacement(placement,seed){
 if(!placement||placement.behaviorMode!=='P4_AUTONOMY')throw Error('HARVEST_ENCOUNTER_MODE');
 const autonomy=createEncounterConfig(seed);planAutonomy(autonomy);return Object.freeze({...placement,autonomy});
}
export function referencePlacement(placement){const {behaviorMode,autonomy,...base}=placement;return Object.freeze(base);}
