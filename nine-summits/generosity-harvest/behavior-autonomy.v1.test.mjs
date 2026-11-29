import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {planAutonomy,resolveAutonomy,GRAPH,createAutonomousProgram} from './behavior-autonomy.v1.mjs';
const fixtures=JSON.parse(readFileSync(new URL('./behavior-autonomy.scenarios.v1.json',import.meta.url),'utf8'));
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const evidence=[];
for(const s of fixtures.scenarios){const p=planAutonomy(s);const decisions=p.trace.filter(e=>e.kind==='DECISION'),enters=p.trace.filter(e=>e.kind==='ENTER'),exits=p.trace.filter(e=>e.kind==='EXIT');
 for(const seg of p.segments)assert.ok(GRAPH.edges.some(e=>e.id===seg.edge));
 for(const d of decisions)for(const id of Object.keys(d.veto))assert.ok(!(id in d.scores),'vetoed action scored');
 assert.equal(p.segments[0].start,0);assert.equal(p.segments.at(-1).end,s.durationMs);for(let i=1;i<p.segments.length;i++)assert.equal(p.segments[i-1].end,p.segments[i].start);
 assert.equal(enters.length,exits.length);
 if(s.id.startsWith('S02')){assert.equal(enters.length,0);assert.ok(decisions.length>=3);}
 if(s.id.startsWith('S04')){assert.equal(enters.length,0);assert.ok(decisions.some(d=>d.veto.INVESTIGATE?.includes('UNREACHABLE_PROXY')));}
 if(s.id.startsWith('S05')){assert.equal(enters.length,0);assert.ok(decisions.some(d=>Object.keys(d.scores).length===0&&d.reason==='NO_ELIGIBLE_CONTINUE_SAFE_REST'));}
 const cadence={};if(s.id.startsWith('S06')){assert.ok(enters.some(e=>e.action==='INVESTIGATE'));assert.ok(enters.some(e=>e.action==='ROUTE'));assert.ok(decisions.some(d=>d.veto.INVESTIGATE?.includes('COOLDOWN')));
 for(const fps of [24,30,60,'jittered']){const replay=planAutonomy(s);let t=0,n=0;const visited=new Set();while(t<s.durationMs/1000){const r=resolveAutonomy(replay,t);visited.add(r.segment.start);t+=fps==='jittered'?[.011,.047,.022,.063,.019][n%5]:1/fps;n++;}assert.equal(hash(replay.trace),hash(p.trace));assert.equal(visited.size,p.segments.length);cadence[fps]={samples:n,traceSHA256:hash(replay.trace),segments:visited.size};}}
 if(s.id.startsWith('S07')){assert.equal(enters.length,1);const route=enters[0];assert.equal(route.action,'ROUTE');const requests=p.trace.filter(e=>e.kind==='EVENT'&&e.event.type==='interrupt');assert.equal(requests[0].disposition,'DEFER_TO_QUALIFIED_HOME_EXIT');assert.ok(requests[0].at-route.at>5500&&requests[0].at-route.at<6300);assert.equal(requests[1].at,route.exit);assert.ok(decisions.some(d=>d.at===route.exit&&d.selected==='REST'&&d.reason==='INTERRUPTION_AT_QUALIFIED_EXIT'));}
 const occupancy={};for(const seg of p.segments)occupancy[seg.id]=(occupancy[seg.id]??0)+seg.end-seg.start;
 evidence.push({id:s.id,seed:s.seed,disposition:'PASS_DECISION_CONTRACT',traceSHA256:hash(p.trace),occupancy,decisions:decisions.length,enters,exits,cadence,plan:p});
}
// REST at an exact terminal boundary must not inherit ATTEND's label or pose.
const stubCycle={duration:30.8,sample(t){return {phase:'reference',plan:{legs:[{phase:'STANCE'}]},body:{position:[0,0,0],yaw:0}};}};
const terminal=createAutonomousProgram(stubCycle,{samplePose(){throw Error('REST_MUST_NOT_SOLVE_ATTENTION');}},{sample(){throw Error('REST_MUST_NOT_SOLVE_ATTENTION');}},fixtures.scenarios[0]);
assert.equal(terminal.resolve(36).action.kind,'REST');assert.equal(terminal.sample(36).phase,'P2_rest_initial');assert.deepEqual(terminal.resolve(36).microMask,[0,0,0,0]);
// Distinct seeded bounded variety: same events, different seeds, immutable traces and no forced action on empty input.
const quiet=planAutonomy({seed:350601,durationMs:60000});assert.equal(quiet.trace.filter(e=>e.kind==='ENTER').length,0);
for(const seed of [350601,350602,350603,350604]){const p=planAutonomy({...fixtures.scenarios[3],seed});assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.trace));}
console.log(JSON.stringify({schema:'GEN3506_P3_DECISION_EVIDENCE_V1',fixtures:evidence,additional:{emptyInputQuiet:true,allFrozenSeedsImmutable:true,restExactEndpointClassification:true}},null,2));
