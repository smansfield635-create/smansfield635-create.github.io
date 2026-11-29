// Harvest Biological Behavior Program v1.0 — P1, reference action contracts.
// All source samplers refer to the accepted Gen3505 cycle, not new motion.
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
export const REFERENCE_DURATION=30.8;
export const BASELINE_RECEIPT=7260880308;
const D=[-.15918126332774435,0,-.7879286816007789], B=[0,0,1.18], C=B.map((v,i)=>v+D[i]), A=[0,0,0];
const anchors={A:{position:A,yaw:0},B:{position:B,yaw:0},C:{position:C,yaw:Math.PI},D:{position:D,yaw:Math.PI},Z:{position:A,yaw:2*Math.PI}};
const rows=[
 ['rest_home_start',0,4.6,'A','rest','A','rest','REST'],
 ['prepare_out',4.6,5.5,'A','rest','A','neutral','PREPARE'],
 ['hop_out',5.5,6.3,'A','neutral','B','neutral','HOP'],
 ['settle_out',6.3,7.15,'B','neutral','B','rest','SETTLE'],
 ['rest_far',7.15,13.65,'B','rest','B','rest','REST'],
 ['unrest_far',13.65,14.4,'B','rest','B','neutral','UNREST'],
 ['turn_out',14.4,18.9,'B','neutral','C','neutral','TURN'],
 ['settle_after_turn',18.9,19.35,'C','neutral','C','rest','SETTLE'],
 ['rest_before_home',19.35,19.65,'C','rest','C','rest','REST'],
 ['prepare_home',19.65,20.35,'C','rest','C','neutral','PREPARE'],
 ['hop_home',20.35,21.15,'C','neutral','D','neutral','HOP'],
 ['settle_home',21.15,21.9,'D','neutral','D','rest','SETTLE'],
 ['rest_near',21.9,22.15,'D','rest','D','rest','REST'],
 ['unrest_near',22.15,22.8,'D','rest','D','neutral','UNREST'],
 ['turn_home',22.8,27.3,'D','neutral','Z','neutral','TURN'],
 ['settle_final',27.3,28.15,'Z','neutral','Z','rest','SETTLE'],
 ['rest_home_end',28.15,30.8,'Z','rest','Z','rest','REST']
];
const posture=(anchor,pose)=>({anchor,pose,support:'FOUR_STANCE',...anchors[anchor]});
export const REFERENCE_ACTIONS=freeze(rows.map(([id,start,end,from,entry,to,exit,kind])=>({id,version:'Gen3505-reference-v1',kind,start,end,entryPosture:posture(from,entry),exitPosture:posture(to,exit),support:'Existing sole adapter; phase-specific stance/swing',headingCompatibility:[anchors[from].yaw,anchors[to].yaw],durationRange:[end-start,end-start],interruptMarkers:[end-start],rootTrajectory:{source:'makeCycle.sample',start,end},endpointTransform:anchors[to],jointControlsAndLimits:'Existing exact rig and strict sole adapter',contactSchedule:kind==='HOP'?{foreSwing:[.105,.43],hindSwing:[.18,.5]}:kind==='TURN'?{source:'cycle.turnLegs',duration:4.5}: {allPaws:'STANCE'},requiredProxyAndReachability:{id:kind==='HOP'||kind==='TURN'?'ACCEPTED_CORRIDOR':'ACCEPTED_SUPPORT',status:'BASELINE_ACCEPTED'},microMotionMasks:kind==='REST'?[1,1,1,1]:[0,0,0,0],cacheClass:kind==='REST'?'STATIONARY':'DYNAMIC',fallbackExit:'Complete committed reference action; qualified next edge only',reference:'Gen3505 6b3df1b9',qualificationReceipt:BASELINE_RECEIPT})));
export const REFERENCE_EDGES=freeze(REFERENCE_ACTIONS.map((a,i)=>({id:a.id+'->'+REFERENCE_ACTIONS[(i+1)%REFERENCE_ACTIONS.length].id,from:a.id,to:REFERENCE_ACTIONS[(i+1)%REFERENCE_ACTIONS.length].id,guard:'Matching posture, support, location and heading modulo 2pi',seam:i===REFERENCE_ACTIONS.length-1,qualificationReceipt:BASELINE_RECEIPT})));
export function referenceAt(t){if(!Number.isFinite(t))throw Error('REFERENCE_TIME_INVALID');const time=Math.max(0,Math.min(REFERENCE_DURATION,t));const action=REFERENCE_ACTIONS.find(a=>time<a.end)??REFERENCE_ACTIONS.at(-1);return {action,time,localTime:time-action.start,cacheKey:action.cacheClass==='STATIONARY'?action.id:null};}
export function createReferenceProgram(cycle){if(cycle.duration!==REFERENCE_DURATION||typeof cycle.sample!=='function')throw Error('REFERENCE_BASELINE_MISMATCH');const byId=new Map(REFERENCE_ACTIONS.map(a=>[a.id,a]));return Object.freeze({duration:REFERENCE_DURATION,actions:REFERENCE_ACTIONS,edges:REFERENCE_EDGES,resolve:referenceAt,sample(t){return cycle.sample(referenceAt(t).time);},sampleAction(id,localTime){const a=byId.get(id);if(!a||!Number.isFinite(localTime)||localTime<0||localTime>a.end-a.start)throw Error('ACTION_DOMAIN_INVALID');return cycle.sample(localTime===a.end-a.start?a.end:a.start+localTime);},fallback:cycle});}
// Four support anchors form the two accepted sites: small turn offsets are not new destinations.
export const ENVIRONMENT=freeze({version:'P1-local-proxies-v1',coordinateFrame:'Gen3505 normalized +Z forward, +Y up; attachment maps +Z to world +X and +X to world -Z',sites:{HOME:['A','D','Z'],FAR:['B','C']},anchors,corridor:{id:'ACCEPTED_CORRIDOR',segments:[['A','B'],['B','C'],['C','D'],['D','Z']],status:'BASELINE_ACCEPTED'},sniff:{id:'HOME_LOW_SNIFF',anchor:'A',position:[.009885732698187107,.251185170589525,.7598955508539212],radius:.06,kind:'AIR_NEAR_GRASS_NOSE_TARGET',status:'STATIC_REACH_WITNESS_ONLY',witness:{pelvis:0,spine:.3,chest:.25,neck:.4,head:.8,rootY:-.165},note:'Not a blade of grass or a consumption target; action path not qualified until P2.'},observation:{id:'DISTANT_FORWARD_SIDE',direction:[.32,.05,1],kind:'AUTHORED_DIRECTION_NOT_SENSOR'}});
export function bindEnvironment({scale,offsetX,offsetY,offsetZ,soleOffset,terrain}){if(![scale,offsetX,offsetY,offsetZ,soleOffset].every(Number.isFinite)||scale<=0||typeof terrain!=='function')throw Error('ENVIRONMENT_TRANSFORM_INVALID');const toWorld=([x,y,z])=>[offsetX+z*scale,offsetY+(y+soleOffset)*scale,offsetZ-x*scale],toGround=p=>{const v=toWorld(p);return [v[0],terrain(v[0],v[2]),v[2]];};return Object.freeze({schema:ENVIRONMENT.version,toWorld,toGround,sniffWorld:toWorld(ENVIRONMENT.sniff.position),sniffGround:toGround(ENVIRONMENT.sniff.position),anchors:Object.fromEntries(Object.entries(anchors).map(([k,v])=>[k,toGround(v.position)]))});}

// P2 target revision: supported seated head lowering, not ground grazing.
// P1 proxy/witness is retained as negative historical evidence; never selected by P2.
export const P2_INVESTIGATION_TARGET=freeze({id:'HOME_FORWARD_AIR_SNIFF_V2',anchor:'A',position:[.009885732698187107,.8498051816466676,.9709446685600176],radius:.06,kind:'AUTHORED_FORWARD_AIR_INVESTIGATION',supersedes:'HOME_LOW_SNIFF',scope:'P2_FORCED_ONLY',note:'Derived from planted, collision-screened posture; not grass, bite or consumption.'});
export function bindP2Investigation(environment){return Object.freeze({target:P2_INVESTIGATION_TARGET,world:environment.toWorld(P2_INVESTIGATION_TARGET.position),ground:environment.toGround(P2_INVESTIGATION_TARGET.position)});}
const P2_REST=[-.16,.10,.055,.11,.075,0,.12,.10,0,0,.055,.045,-.035];
const P2_ATTEND=[-.16,.10,.055,.06,.025,.29,.06,.13,.28,.13,.055,.045,-.035];
const P2_LOW=[-.16,.10,.055,.33,.775,0,-.43,-.38,0,0,.055,.045,-.035];
const P2_SCAN=[-.16,.10,.055,.035,-.035,-.17,.08,.04,-.10,-.25,.055,.045,-.035];
const p2Ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
const p2Blend=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*p2Ease(u));
const p2Q=(p,y=0)=>[Math.cos(y/2)*Math.sin(p/2),Math.sin(y/2)*Math.cos(p/2),-Math.sin(y/2)*Math.sin(p/2),Math.cos(y/2)*Math.cos(p/2)];
const p2Controls=w=>({pelvis:p2Q(w[0]),spine:w[1],chest:w[2],neck:w[3],head:p2Q(w[4],w[5]),earL:p2Q(w[6],w[8]),earR:p2Q(w[7],w[9]),earTipL:w[10],earTipR:w[11],tail:w[12]});
const p2Rows=[['rest_initial',0,1.2,'rest','rest','REST'],['attend',1.2,2.9,'rest','attentive','ATTEND'],['investigate_down',2.9,4.2,'attentive','forward_sniff','INVESTIGATE'],['sniff_hold',4.2,5.6,'forward_sniff','forward_sniff','INVESTIGATE'],['vigilance_raise',5.6,7,'forward_sniff','survey','VIGILANCE'],['survey_hold',7,7.7,'survey','survey','VIGILANCE'],['relax',7.7,8.8,'survey','rest','RELAX'],['rest_final',8.8,10,'rest','rest','REST']];
export const VERTICAL_ACTIONS=freeze(p2Rows.map(([id,start,end,entry,exit,kind])=>({id:'P2_'+id,version:'P2-target-revision-v2',kind,start,end,entryPosture:posture('A',entry),exitPosture:posture('A',exit),support:'FOUR_STANCE',headingCompatibility:[0],durationRange:[end-start,end-start],interruptMarkers:[end-start],rootTrajectory:{position:A,yaw:0,rootY:-.165,rootZ:0},endpointTransform:anchors.A,jointControlsAndLimits:'Existing strict rig and sole adapter; torso/pelvis unchanged',contactSchedule:{allPaws:'STANCE'},requiredProxyAndReachability:{id:kind==='INVESTIGATE'?P2_INVESTIGATION_TARGET.id:kind==='ATTEND'||kind==='VIGILANCE'?'DISTANT_FORWARD_SIDE':'ACCEPTED_SUPPORT',status:'FORCED_QUALIFICATION_ONLY'},microMotionMasks:id==='sniff_hold'?[.25,.5,0,0]:kind==='REST'?[1,1,1,1]:[0,0,0,0],cacheClass:entry===exit?'STATIONARY':'DYNAMIC',fallbackExit:'Finish forced phrase to exact HOME rest; no autonomous admission',reference:'Gen3506 P2 owner-authorized target revision at dd39aea8',qualificationReceipt:null})));
export const VERTICAL_EDGES=freeze(VERTICAL_ACTIONS.slice(0,-1).map((a,i)=>({id:a.id+'->'+VERTICAL_ACTIONS[i+1].id,from:a.id,to:VERTICAL_ACTIONS[i+1].id,guard:'Exact pose boundary at HOME A; four-paw support',qualificationReceipt:null})));
export function verticalAt(t){if(!Number.isFinite(t))throw Error('P2_TIME_INVALID');t=Math.max(0,Math.min(10,t));const action=VERTICAL_ACTIONS.find(a=>t<a.end)??VERTICAL_ACTIONS.at(-1);const localTime=t-action.start;return {action,time:t,localTime,cacheKey:action.cacheClass==='STATIONARY'?action.id:null,signalTime:action.kind==='REST'?localTime:action.id==='P2_sniff_hold'?.45+localTime:0,microMask:action.microMotionMasks.map(v=>v*Math.sin(Math.PI*localTime/(action.end-action.start))**2)};}
export function verticalPose(t){const r=verticalAt(t),a=r.action,u=r.localTime/(a.end-a.start);let w;
 switch(a.id){case 'P2_rest_initial':case 'P2_rest_final':w=P2_REST;break;
 case 'P2_attend':w=p2Blend(P2_REST,P2_ATTEND,u);for(const k of [6,7,8,9])w[k]=P2_REST[k]+(P2_ATTEND[k]-P2_REST[k])*p2Ease(u/.68);w[5]=P2_ATTEND[5]*p2Ease((u-.18)/.82);break;
 case 'P2_investigate_down':w=p2Blend(P2_ATTEND,P2_LOW,u);break;
 case 'P2_sniff_hold':w=P2_LOW;break;
 case 'P2_vigilance_raise':w=p2Blend(P2_LOW,P2_SCAN,u);break;
 case 'P2_survey_hold':w=P2_SCAN;break;
 case 'P2_relax':w=p2Blend(P2_SCAN,P2_REST,u);break;
 default:throw Error('P2_ACTION_INVALID');}
 return {phase:a.id,body:{position:[0,0,0],yaw:0,rootY:-.165},controls:p2Controls(w)};
}
// Explicit opt-in sampler only: production reference program remains unmodified.
// Reuse existing skeleton, sole solver, and accepted contact plan; no new joint.
export function createVerticalProgram(cycle,skeleton,sole){if(cycle.duration!==REFERENCE_DURATION||typeof skeleton?.samplePose!=='function'||typeof sole?.sample!=='function')throw Error('P2_SUPPORTED_SAMPLER_REQUIRED');const base=cycle.sample(0);if(base.plan.legs.some(l=>l.phase!=='STANCE'))throw Error('P2_STANCE_REQUIRED');return Object.freeze({duration:10,actions:VERTICAL_ACTIONS,edges:VERTICAL_EDGES,resolve:verticalAt,sample(t){const r=verticalAt(t),v=verticalPose(t);if(r.action.kind==='REST')return {...base,phase:v.phase};const pose=skeleton.samplePose({controls:v.controls,rootTranslation:[0,v.body.rootY,0]}),s=sole.sample(pose,base.plan,18);return {phase:v.phase,body:v.body,plan:base.plan,r:s,p:s.p};},fallback:cycle});}
