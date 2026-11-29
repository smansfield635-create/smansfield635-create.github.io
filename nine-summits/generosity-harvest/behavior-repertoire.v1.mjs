// P4 qualified supported low rest; rejected grooming exists only in evidence custody.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const q=(p,y=0)=>[Math.cos(y/2)*Math.sin(p/2),Math.sin(y/2)*Math.cos(p/2),-Math.sin(y/2)*Math.sin(p/2),Math.cos(y/2)*Math.cos(p/2)];
export const SPECIMENS=Object.freeze({DEEP_REST:{duration:8,markers:[0,1.8,6,8]}});
export function createRepertoireSpecimen(cycle,skeleton,sole,id){const spec=SPECIMENS[id];if(!spec)throw Error('P4_SPECIMEN');const base=cycle.sample(0);function resolve(t){t=Math.max(0,Math.min(spec.duration,t));const i=spec.markers.findIndex((v,i)=>i>0&&t<v),index=i<0?spec.markers.length-2:i-1,start=spec.markers[index],end=spec.markers[index+1],localTime=t-start;return {action:{id:id+'_'+index,kind:id},localTime,cacheKey:null,signalTime:localTime,microMask:[0,0,0,0]};}
 function sample(t){t=Math.max(0,Math.min(spec.duration,t));if(t===0||t===spec.duration)return {...base,phase:id+'_REST_BOUNDARY'};const plan={legs:base.plan.legs.map(l=>({...l,target:[...l.target]}))};let a=0,shift=0,lift=0,controls,rootY;
 if(id==='DEEP_REST'){a=t<1.8?ease(t/1.8):t<=6?1:1-ease((t-6)/2);rootY=-.165-.045*a;controls={pelvis:q(-.16-.015*a),spine:.10+.035*a,chest:.055+.015*a,neck:.11+.10*a,head:q(.075+.22*a),earL:q(.12-.28*a),earR:q(.10-.25*a),earTipL:.055+.07*a,earTipR:.045+.06*a,tail:-.035};}
 const body={position:[0,0,0],yaw:0,rootY},pose=skeleton.samplePose({controls,rootTranslation:[.085*shift,rootY,0]}),r=sole.sample(pose,plan,18);return {phase:resolve(t).action.id,body,plan,r,p:r.p};}
 return Object.freeze({duration:spec.duration,resolve,sample,fallback:cycle});}
