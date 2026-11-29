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
