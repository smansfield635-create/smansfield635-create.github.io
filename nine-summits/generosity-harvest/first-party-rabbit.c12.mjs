function buildRabbit(step=0.075){
  // Coordinates: x lateral, y up, z forward; all authored normalized units.
  const parts=[
    [0,1.01,-.43,.53,.65,.79],[0,1.02,.23,.40,.62,.61],
    [0,1.30,.53,.315,.41,.40],[0,1.58,.77,.35,.36,.43],
    [0,1.46,1.12,.205,.165,.245],[0,1.34,1.06,.17,.115,.19],
    [0,.87,-1.16,.22,.23,.24]
  ];
  for(const side of [-1,1]){
    parts.push([side*.39,.69,-.52,.255,.43,.41],[side*.39,.30,-.64,.155,.235,.20],[side*.39,.10,-.44,.155,.105,.40],
      [side*.25,.55,.40,.125,.43,.165],[side*.25,.105,.56,.108,.105,.225]);
    for(let i=0;i<7;i++){const t=i/6;parts.push([side*(.22+.10*t),1.76+.46*t,.65-.34*t,.133*(1-.40*t),.18,.105*(1-.35*t)]);}
  }
  function sdf(x,y,z){
    let d=100;
    for(const [cx,cy,cz,rx,ry,rz] of parts){
      const q=(Math.hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz)-1)*Math.min(rx,ry,rz);
      const h=Math.max(.09-Math.abs(d-q),0)/.09;d=Math.min(d,q)-h*h*.09*.25;
    }return d;
  }
  const lo=[-1.15,-.18,-1.55],hi=[1.15,2.90,1.65],n=hi.map((v,i)=>Math.ceil((v-lo[i])/step)+1);
  const values=new Float64Array(n[0]*n[1]*n[2]), id=(i,j,k)=>(k*n[1]+j)*n[0]+i;
  const point=(v)=>{const i=v%n[0],j=Math.floor(v/n[0])%n[1],k=Math.floor(v/(n[0]*n[1]));return [lo[0]+step*i,lo[1]+step*j,lo[2]+step*k];};
  for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){const v=id(i,j,k);values[v]=sdf(...point(v));}
  const positions=[],triangles=[],weld=new Map();
  const edge=(a,b)=>{const key=a<b?`${a}:${b}`:`${b}:${a}`;if(weld.has(key))return weld.get(key);const p=point(a),q=point(b),t=Math.max(0.003,Math.min(0.997,values[a]/(values[a]-values[b]))),v=positions.length/3;positions.push(...p.map((x,i)=>x+t*(q[i]-x)));weld.set(key,v);return v;};
  const xyz=v=>positions.slice(v*3,v*3+3);
  function face(a,b,c){
    const p=xyz(a),q=xyz(b),r=xyz(c),u=q.map((v,i)=>v-p[i]),w=r.map((v,i)=>v-p[i]);
    const normal=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    const m=p.map((v,i)=>(v+q[i]+r[i])/3),e=.0001,grad=m.map((v,i)=>{const x=m.slice(),y=m.slice();x[i]+=e;y[i]-=e;return sdf(...x)-sdf(...y);});
    if(normal.reduce((s,v,i)=>s+v*grad[i],0)<0)triangles.push(a,c,b);else triangles.push(a,b,c);
  }
  const ts=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
  for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){
    const cube=[id(i,j,k),id(i+1,j,k),id(i,j+1,k),id(i+1,j+1,k),id(i,j,k+1),id(i+1,j,k+1),id(i,j+1,k+1),id(i+1,j+1,k+1)];
    for(const t of ts){const v=t.map(i=>cube[i]),a=v.filter(i=>values[i]<0),b=v.filter(i=>values[i]>=0);
      if(a.length===1)face(...b.map(i=>edge(a[0],i)));
      else if(b.length===1)face(...a.map(i=>edge(i,b[0])));
      else if(a.length===2){const p=edge(a[0],b[0]),q=edge(a[0],b[1]),r=edge(a[1],b[0]),s=edge(a[1],b[1]);face(p,q,r);face(q,s,r);}
    }
  }
  // A7: compact-support anatomical sculpt on the existing closed mesh; no topology or sole patch change.
  const S=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);},G=v=>Math.exp(-v*v);
  for(let i=0;i<positions.length;i+=3){
    const x=positions[i],y=positions[i+1],z=positions[i+2],ax=Math.abs(x);
    const mask=S((y-.14)/.16)*S((.99-y)/.20)*S((-.12-z)/.22)*S((ax-.23)/.16);
    const thigh=G((y-.66)/.23)*G((z+.50)/.30),hock=G((y-.33)/.15)*G((z+.65)/.24),fold=G((y-.45)/.16)*G((z+.27)/.17);
    positions[i]+=Math.sign(x)*mask*(.022*thigh-.033*hock-.016*fold);
    positions[i+2]-=mask*.019*fold;
  }
  return {positions,triangles,parts:parts.length};
}

function edgeMap(t){
 const e=new Map();
 for(let f=0;f<t.length/3;f++)for(let k=0;k<3;k++){
  const a=t[3*f+k],b=t[3*f+(k+1)%3],key=a<b?`${a}:${b}`:`${b}:${a}`;
  if(!e.has(key))e.set(key,[]);e.get(key).push([f,a<b?1:-1]);
 }
 return e;
}

function volume(p,t){let v=0;for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;v+=(p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]))/6;}return v;}

function orient(mesh){
 const t=mesh.triangles.slice(),p=mesh.positions,adj=Array.from({length:t.length/3},()=>[]);
 for(const e of edgeMap(t).values()){
  if(e.length!==2)throw Error("NOT_CLOSED_EDGE");
  const [[a,s],[b,r]]=e;adj[a].push([b,s===r?1:0]);adj[b].push([a,s===r?1:0]);
 }
 const flip=new Int8Array(adj.length).fill(-1);let components=0;
 for(let i=0;i<adj.length;i++)if(flip[i]<0){components++;flip[i]=0;const q=[i];for(let h=0;h<q.length;h++){const a=q[h];for(const [b,x] of adj[a]){const v=flip[a]^x;if(flip[b]<0){flip[b]=v;q.push(b);}else if(flip[b]!==v)throw Error("ORIENTATION_CONTRADICTION");}}}
 if(components!==1)throw Error("NOT_SINGLE_SURFACE");
 for(let f=0;f<flip.length;f++)if(flip[f])[t[3*f+1],t[3*f+2]]=[t[3*f+2],t[3*f+1]];
 if(volume(p,t)<0)for(let f=0;f<flip.length;f++)[t[3*f+1],t[3*f+2]]=[t[3*f+2],t[3*f+1]];
 const flipped=[];for(let f=0;f<flip.length;f++)if(t[3*f+1]!==mesh.triangles[3*f+1])flipped.push(f);
 return {...mesh,triangles:t,flipped};
}

function inspect(m){
 const p=m.positions,t=m.triangles,e=edgeMap(t);let degenerate=0,duplicates=0;const faces=new Set(),verts=new Set();
 for(let i=0;i<p.length;i+=3)verts.add(p.slice(i,i+3).join(","));
 for(let i=0;i<t.length;i+=3){const ids=t.slice(i,i+3),key=ids.slice().sort((a,b)=>a-b).join(",");if(faces.has(key))duplicates++;faces.add(key);const [a,b,c]=ids.map(x=>p.slice(x*3,x*3+3)),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])<1e-12)degenerate++;}
 return {vertices:p.length/3,triangles:t.length/3,boundaryEdges:[...e.values()].filter(v=>v.length===1).length,nonmanifoldEdges:[...e.values()].filter(v=>v.length>2).length,inconsistentWinding:[...e.values()].filter(v=>v.length===2&&v[0][1]===v[1][1]).length,degenerate,duplicateFaces:duplicates,duplicatePositions:p.length/3-verts.size,finite:p.every(Number.isFinite),validIndices:t.every(i=>Number.isInteger(i)&&i>=0&&i<p.length/3),volume:volume(p,t),euler:p.length/3-e.size+t.length/3};
}

function makeRabbitRig(mesh,createSkeleton,createSkinnedMesh){
const specs=[],world=new Map(),add=(id,parent,p,end,r,kind="HINGE",axis=[1,0,0],min=-.7,max=.7)=>{specs.push({id,parent,p,end,r,kind,axis,min,max});world.set(id,p);};
add("pelvis",null,[0,.78,-.52],[0,1.02,-.20],.44,"FREE");
add("spine","pelvis",[0,1.02,-.20],[0,1.15,.25],.37,"HINGE",[1,0,0],-.35,.35);
add("chest","spine",[0,1.15,.25],[0,1.30,.53],.29,"HINGE",[1,0,0],-.3,.3);
add("neck","chest",[0,1.30,.53],[0,1.58,.77],.22,"HINGE",[1,0,0],-.45,.45);
add("head","neck",[0,1.58,.77],[0,1.43,1.10],.27,"FREE");
add("tail","pelvis",[0,.87,-1.02],[0,.87,-1.32],.18,"HINGE",[1,0,0],-.45,.45);
for(const s of [-1,1]){
 const x=s<0?"L":"R";
 add("ear"+x,"head",[s*.22,1.76,.65],[s*.27,1.99,.48],.10,"FREE");
 add("earTip"+x,"ear"+x,[s*.27,1.99,.48],[s*.32,2.22,.31],.085,"HINGE",[1,0,0],-.45,.45);
 add("shoulder"+x,"chest",[s*.25,.90,.40],[s*.25,.48,.38],.16,"HINGE",[1,0,0],-.85,.85);
 add("elbow"+x,"shoulder"+x,[s*.25,.48,.38],[s*.25,.16,.50],.11,"HINGE",[1,0,0],-1.2,.65);
 add("forePaw"+x,"elbow"+x,[s*.25,.16,.50],[s*.25,.13,.69],.10,"HINGE",[1,0,0],-.7,.7);
 add("hip"+x,"pelvis",[s*.39,.77,-.50],[s*.39,.47,-.19],.23,"HINGE",[1,0,0],-1.0,1.0);
 add("knee"+x,"hip"+x,[s*.39,.47,-.19],[s*.39,.16,-.68],.16,"HINGE",[1,0,0],-1.0,1.0);
 add("hindPaw"+x,"knee"+x,[s*.39,.16,-.68],[s*.39,.13,-.16],.13,"HINGE",[1,0,0],-.7,.7);
}
const joints=specs.map(o=>({id:o.id,parent:o.parent,bindPosition:o.p.map((x,i)=>x-(o.parent?world.get(o.parent)[i]:0)),constraint:o.kind==="HINGE"?{kind:o.kind,axis:o.axis,min:o.min,max:o.max}:{kind:o.kind}}));
const skeleton=createSkeleton(joints),vertices=Array.from({length:mesh.positions.length/3},(_,i)=>mesh.positions.slice(3*i,3*i+3));
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},dist2=(p,a,b)=>{const d=b.map((x,i)=>x-a[i]),q=p.map((x,i)=>x-a[i]),t=clamp(q.reduce((s,x,i)=>s+x*d[i],0)/d.reduce((s,x)=>s+x*x,0));return q.reduce((s,x,i)=>s+(x-t*d[i])**2,0);};
const influences=vertices.map(p=>{
 const [x,y,z]=p,side=x<0?"L":"R";
 const scores=specs.map(o=>{
 const isLimb=/^(shoulder|elbow|forePaw|hip|knee|hindPaw)/.test(o.id),isEar=/^ear/.test(o.id);
 let gate=1;
 if(isLimb||isEar){const same=o.id.endsWith(side);if(!same)gate*=smooth((.075-Math.abs(x))/.075)*.15;}
 if(isEar)gate*=smooth((y-1.55)/.32);
 if(isLimb)gate*=smooth((1.25-y)/.5);
 if(o.id==="tail")gate*=smooth((-z-.80)/.25);
 if(["pelvis","spine","chest","neck","head"].includes(o.id))gate*=1-.88*smooth((.45-y)/.32);
 return {joint:o.id,weight:gate*Math.exp(-dist2(p,o.p,o.end)/(2*o.r*o.r))/(o.r**.65)};
 }).filter(o=>o.weight>1e-12).sort((a,b)=>b.weight-a.weight||a.joint.localeCompare(b.joint)).slice(0,4);
 const sum=scores.reduce((s,o)=>s+o.weight,0);return scores.map(o=>({joint:o.joint,weight:o.weight/sum}));
});
const skin=createSkinnedMesh(skeleton,{vertices,influences});
return {joints,specs,vertices,influences,skeleton,skin};
}

function continuousInfluences(vertices){
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 function chain(v,knots){if(v<=knots[0][0])return [{joint:knots[0][1],weight:1}];for(let i=1;i<knots.length;i++)if(v<knots[i][0]){const a=knots[i-1],b=knots[i],t=smooth((v-a[0])/(b[0]-a[0]));return [{joint:a[1],weight:1-t},{joint:b[1],weight:t}];}return [{joint:knots.at(-1)[1],weight:1}];}
 function blend(a,b,g){return [...a.map(o=>({joint:o.joint,weight:o.weight*(1-g)})),...b.map(o=>({joint:o.joint,weight:o.weight*g}))].filter(o=>o.weight>0);}
 return vertices.map(([x,y,z])=>{
 const ax=Math.abs(x),s=x<0?"L":"R";
 const base=chain(z+.50*y,[[-.12,"pelvis"],[.36,"spine"],[.85,"chest"],[1.20,"neck"],[1.54,"head"]]);
 const ear=smooth((y-1.70)/.25)*smooth((ax-.07)/.12);
 if(ear>0)return blend(base,chain(y,[[1.87,"ear"+s],[2.16,"earTip"+s]]),ear);
 const tail=smooth((-z-.92)/.39)*(1-smooth((ax-.08)/.34))*smooth((y-.25)/.45)*(1-smooth((y-1.05)/.20));
 const side=smooth((ax-.12)/.16);
 const upper=smooth((y-.27)/.30),frontSide=smooth(ax/(.10+.19*upper));
 const front=frontSide*smooth((z-.08)/(.10+.13*upper))*smooth((1.03-y)/.60),hind=side*smooth((.08-z)/.30)*smooth((1.10-y)/.56);
 let core=base.filter(o=>o.weight>0);
 if(front>0){
  // R8a local correction: reduce the influence gradient only around the diagnosed forelimb sliver.
  const radius=Math.hypot((ax-.326)/.052,(y-.270)/.062,(z-.324)/.052),flatten=1-smooth((radius-.32)/.68);
  const localY=y+(.270-y)*flatten;
  core=blend(base,chain(localY,[[.16,"forePaw"+s],[.43,"elbow"+s],[.80,"shoulder"+s]]),front);
 }
 if(hind>0)core=blend(base,chain(y,[[.14,"hindPaw"+s],[.40,"knee"+s],[.77,"hip"+s]]),hind);
 if(tail>0)core=blend(core,[{joint:"tail",weight:1}],tail);
 return core;
 });
}


function buildGaitBind(rig,createSkeleton,createSkinnedMesh,createTwoBoneIK,IKMath){
 const {qMul,qRotate}=IKMath,conj=q=>[-q[0],-q[1],-q[2],q[3]],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),scale=(v,s)=>v.map(x=>x*s);
 const pose=rig.skeleton.samplePose(),rotations=new Map(pose.joints.map(j=>[j.id,[0,0,0,1]])),constraints=new Map(),legs=[];
 for(const s of ["L","R"])for(const part of ["fore","hind"]){
  const ids=part==="fore"?["shoulder"+s,"elbow"+s,"forePaw"+s]:["hip"+s,"knee"+s,"hindPaw"+s];
  const [h,k,f]=ids.map(id=>pose.joint(id).world.position),dir=sub(f,h),toK=sub(k,h),pole=sub(toK,scale(dir,dot(toK,dir)/dot(dir,dir)));
  const ik=createTwoBoneIK({upperLength:Math.hypot(...sub(k,h)),lowerLength:Math.hypot(...sub(f,k)),pole});
  const sol=ik.solve({hip:h,target:f});rotations.set(ids[0],sol.upperRotation);rotations.set(ids[1],qMul(sol.upperRotation,sol.kneeRotation));rotations.set(ids[2],[0,0,0,1]);
  constraints.set(ids[0],{kind:"FREE"});constraints.set(ids[1],{kind:"FREE"});constraints.set(ids[2],{kind:"FIXED"});
  legs.push({id:part+s,hipJoint:ids[0],kneeJoint:ids[1],footJoint:ids[2],ik,anchor:[...f]});
 }
 const joints=rig.joints.map(j=>{const p=pose.joint(j.id).world.position,parent=j.parent?pose.joint(j.parent).world.position:[0,0,0],pr=j.parent?rotations.get(j.parent):[0,0,0,1],wr=rotations.get(j.id);return {...j,bindPosition:qRotate(conj(pr),sub(p,parent)),bindRotation:qMul(conj(pr),wr),constraint:constraints.get(j.id)??j.constraint};});
 // Canonical exact downward axes replace only numerical roundoff in the two relative positions.
 for(const l of legs){joints.find(j=>j.id===l.kneeJoint).bindPosition=[0,-l.ik.upperLength,0];joints.find(j=>j.id===l.footJoint).bindPosition=[0,-l.ik.lowerLength,0];}
 const skeleton=createSkeleton(joints),skin=createSkinnedMesh(skeleton,{vertices:rig.vertices,influences:rig.influences});
 return {skeleton,skin,joints,legs};
}

function makeSoleAdapter(orig,r4,createSkeleton,createSkinnedMesh,IKMath){
 const {qMul}=IKMath,conj=q=>[-q[0],-q[1],-q[2],q[3]],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const paws=new Set(r4.legs.map(l=>l.footJoint)),jointDefs=r4.joints.map(j=>paws.has(j.id)?{...j,constraint:{kind:"FREE"}}:j),skeleton=createSkeleton(jointDefs),skin=createSkinnedMesh(skeleton,{vertices:orig.vertices,influences:orig.influences}),defs=new Map(jointDefs.map(j=>[j.id,j]));
 const patch=Object.fromEntries(r4.legs.map(l=>[l.id,orig.vertices.map((p,i)=>({p,i})).filter(({p})=>(l.id.endsWith("L")?p[0]<-.12:p[0]>.12)&&(l.id.startsWith("fore")?p[2]>.13:p[2]<.08)&&p[1]<.09).map(x=>x.i)]));
 const offset=-Math.min(...orig.vertices.map(p=>p[1]));
 const patchIndices=[...new Set(Object.values(patch).flat())], patchIndex=new Map(patchIndices.map((k,i)=>[k,i]));
 const patchSkin=createSkinnedMesh(skeleton,{vertices:patchIndices.map(k=>orig.vertices[k]),influences:patchIndices.map(k=>orig.influences[k])});
 function measure(p,id,isPatch=false){let min=Infinity,c=[0,0,0];for(const k of patch[id]){const q=p[isPatch?patchIndex.get(k):k];min=Math.min(min,q[1]+offset);for(let j=0;j<3;j++)c[j]+=q[j]/patch[id].length;}return {min,c};}
 const bind=Object.fromEntries(r4.legs.map(l=>[l.id,measure(orig.vertices,l.id)]));
 function sample(base,plan,maxIter=7){
  const controls={},targets={},desired={};
  for(const j of jointDefs){
   const delta=qMul(conj(j.bindRotation),base.joint(j.id).local.rotation);
   if(j.constraint.kind==="HINGE")controls[j.id]=2*Math.atan2(dot(delta.slice(0,3),j.constraint.axis),delta[3]);
   else if(j.constraint.kind==="FREE")controls[j.id]=delta;
  }
  for(const l of plan.legs){const leg=r4.legs.find(q=>q.id===l.id),a=leg.anchor,d=sub(l.target,a);targets[l.id]=[...l.target];desired[l.id]={x:bind[l.id].c[0]+d[0],z:bind[l.id].c[2]+d[2],y:l.phase==="STANCE"?0:Math.max(0,l.target[1]-.16)};}
  let p,pose,measures={};
  for(let it=0;it<=maxIter;it++){
   for(const l of r4.legs){
    const hip=base.joint(l.hipJoint).world,hipDef=defs.get(l.hipJoint),kneeDef=defs.get(l.kneeJoint),footDef=defs.get(l.footJoint),parent=base.joint(hipDef.parent).world.rotation;
    const sol=l.ik.solve({hip:hip.position,target:targets[l.id]});
    controls[l.hipJoint]=qMul(conj(hipDef.bindRotation),qMul(conj(parent),sol.upperRotation));
    controls[l.kneeJoint]=qMul(conj(kneeDef.bindRotation),sol.kneeRotation);
    const kneeWorld=qMul(sol.upperRotation,sol.kneeRotation);
    const footPlan=plan.legs.find(q=>q.id===l.id),footPitch=footPlan.footPitch||0,pitchWorld=[Math.sin(footPitch/2),0,0,Math.cos(footPitch/2)],footWorld=footPlan.footYaw===undefined?pitchWorld:qMul([0,Math.sin(footPlan.footYaw/2),0,Math.cos(footPlan.footYaw/2)],pitchWorld);
    controls[l.footJoint]=qMul(conj(footDef.bindRotation),qMul(conj(kneeWorld),footWorld));
   }
   pose=skeleton.samplePose({controls,rootTranslation:base.rootTranslation});p=patchSkin.deform(pose);
   for(const l of r4.legs){const m=measure(p,l.id,true),d=desired[l.id];measures[l.id]={...m,desired:d,error:[d.x-m.c[0],d.y-m.min,d.z-m.c[2]]};}
   if(it===maxIter||Object.values(measures).every(x=>Math.hypot(...x.error)<1e-5))break;
   for(const l of r4.legs)targets[l.id]=targets[l.id].map((v,i)=>v+.8*measures[l.id].error[i]);
  }
  return {pose,p:skin.deform(pose),measures,targets};
 }
 return {skeleton,skin,patch,offset,bind,sample};
}

function makeCycle(r4,a,createHingeClip,createGaitCoordinator,turnLower=.025){
const D=[-.15918126332774435,0,-.7879286816007789],distance=1.18,T=30.8,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(x,y,f)=>x+(y-x)*f,rot=(p,yaw)=>[p[0]*Math.cos(yaw)+p[2]*Math.sin(yaw),p[1],-p[0]*Math.sin(yaw)+p[2]*Math.cos(yaw)],add=(p,q)=>p.map((v,i)=>v+q[i]),sub=(p,q)=>p.map((v,i)=>v-q[i]),scl=(p,f)=>p.map(v=>v*f);
const B=[0,0,distance],C=add(B,D);
// Gen3529 private contact-pivot sequence: fore support remains anchored; brief rear contacts
// use actual deformed-patch minimax pose solutions, with continuous yaw and weight transfer.
const turnStart=.32,turnEnd=4.10,turnPulse=(t,s,e)=>Math.sin(Math.PI*clamp((t-s)/(e-s)))**2;
const turnQYaw=x=>[0,Math.sin(x/2),0,Math.cos(x/2)],turnQPitch=x=>[Math.sin(x/2),0,0,Math.cos(x/2)],turnQRoll=x=>[0,0,Math.sin(x/2),Math.cos(x/2)];
const turnQMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const turnRearAngle=3,turnRearDuration=0.24,turnRearSlots=Array.from({length:8},(_,k)=>({id:k%2?'hindR':'hindL',s:0.46+k*0.44,e:0.46+k*0.44+turnRearDuration}));
const turnTables={"hindL":[[0,[0,0,-0.025,0,0,0,0,0,0]],[0.5,[0.018721445036091584,0.015069424353740077,-0.038,0.025,-0.023658416785394744,0.01769540379145465,-0.02,-0.0005747825934553627,-0.0009943180190137854]],[1,[0.02167681806972427,0.011671969729585629,-0.038,0.025,-0.025,0.02,-0.02,-0.0012445024743157134,-0.002136980601347608]],[1.5,[0.023611188903337847,0.008176937340919796,-0.038,0.025,-0.025,0.02,-0.02,-0.0018802213746779305,-0.003321742995039419]],[2,[0.02557032854615041,0.0046729037855630816,-0.038,0.025,-0.025,0.02,-0.02,-0.00255550273595122,-0.004547540599528523]],[3,[0.02940602507951421,-0.002351255815926884,-0.038,0.025,-0.025,0.02,-0.02,-0.003910305047143374,-0.007035841796523163]],[4,[0.03312842490198654,-0.009394541563173753,-0.038,0.025,-0.025,0.02,-0.02,-0.005269005284870212,-0.009572433024217952]],[5,[0.036736347862635965,-0.016454337814658215,-0.038,0.025,-0.025,0.02,-0.02,-0.006631182322498747,-0.012159361509831355]]],"hindR":[[0,[0,0,-0.025,0,0,0,0,0,0]],[0.5,[0.013928843520532789,0.014554593944611187,-0.038,0.01594831590417855,-0.017175834270646246,0.000293821558456991,-0.02,-0.000834032019502221,-0.0007286790766439457]],[1,[0.021570141981255272,0.024187610205519485,-0.038,0.025,-0.025,-0.0004721664059311439,-0.02,-0.0016618069541031169,-0.0013348189096256307]],[1.5,[0.023667336610751783,0.027699468799298403,-0.038,0.025,-0.025,0.0010726526886316904,-0.02,-0.0025765645909436494,-0.0016895552484160674]],[2,[0.02579159937141293,0.031160496550246004,-0.038,0.025,-0.025,0.002045219379477107,-0.02,-0.0034881075301492035,-0.0020630858780042415]],[3,[0.030117036825330217,0.03793052051489152,-0.038,0.025,-0.025,0.0022930962505271608,-0.02,-0.0053018549727389935,-0.002866945216236912]],[4,[0.03453793000891784,0.04449863452966478,-0.038,0.025,-0.025,0.0003070631616147585,-0.02,-0.007103648939571408,-0.0037472930043196337]],[5,[0.03900862583071132,0.0508342127646471,-0.038,0.025,-0.025,-0.004340809856579711,-0.02,-0.00885904459885557,-0.004726665603711379]]]},turnZero=[0,0,-.025,0,0,0,0,0,0];
const turnGapSpeed=(180-turnRearAngle*turnRearSlots.length)/(turnEnd-turnStart-turnRearSlots.length*turnRearDuration),turnRearSpeed=turnRearAngle/turnRearDuration;
const turnYawKnots=[{t:turnStart,y:0,v:0}];let turnPrevTime=turnStart,turnPrevDeg=0;
for(const slot of turnRearSlots){slot.startDeg=turnPrevDeg+(slot.s-turnPrevTime)*turnGapSpeed;slot.endDeg=slot.startDeg+turnRearAngle;turnYawKnots.push({t:slot.s,y:slot.startDeg,v:turnRearSpeed},{t:slot.e,y:slot.endDeg,v:turnRearSpeed});turnPrevTime=slot.e;turnPrevDeg=slot.endDeg;}turnYawKnots.push({t:turnEnd,y:180,v:0});
function turnYawDeg(t){if(t<=turnStart)return 0;if(t>=turnEnd)return 180;let k=1;while(t>turnYawKnots[k].t)k++;const a=turnYawKnots[k-1],b=turnYawKnots[k],d=b.t-a.t,u=(t-a.t)/d,u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*a.y+(u3-2*u2+u)*d*a.v+(-2*u3+3*u2)*b.y+(u3-u2)*d*b.v;}
function turnOpt(id,deg){const q=turnTables[id];if(deg<=0)return turnZero;let k=1;while(k<q.length-1&&deg>q[k][0])k++;const f=clamp((deg-q[k-1][0])/(q[k][0]-q[k-1][0]));return q[k-1][1].map((v,j)=>mix(v,q[k][1][j],f));}
for(const slot of turnRearSlots){slot.startPos=add(scl(D,slot.startDeg/180),slot.id==='hindL'&&Math.abs(slot.s-2.22)<1e-7?[.07,0,-.105]:[0,0,0]);slot.endOpt=turnOpt(slot.id,turnRearAngle);slot.endPos=add(slot.startPos,rot([slot.endOpt[0],0,slot.endOpt[1]],slot.startDeg*Math.PI/180));}
function turnState(t){const yawDeg=turnYawDeg(t),yaw=yawDeg*Math.PI/180;let prev={e:turnStart,endPos:[0,0,0],endOpt:turnZero},next={s:turnEnd,startPos:D};for(const slot of turnRearSlots){if(t>=slot.s&&t<=slot.e){const x=turnOpt(slot.id,yawDeg-slot.startDeg);return {body:{position:add(slot.startPos,rot([x[0],0,x[1]],slot.startDeg*Math.PI/180)),yaw,rootY:x[2]},x,slot};}if(slot.e<t)prev=slot;else if(t<slot.s){next=slot;break;}}
 const f=smooth((t-prev.e)/(next.s-prev.e)),x=prev.endOpt.map((v,i)=>mix(v,turnZero[i],f));return {body:{position:prev.endPos.map((v,i)=>mix(v,next.startPos[i],f)),yaw,rootY:x[2]},x,slot:null};}
const turnWorld=(body,id)=>add(body.position,rot([a.bind[id].c[0],.16,a.bind[id].c[2]],body.yaw));
const turnContacts=Object.fromEntries(r4.legs.map(l=>{const id=l.id,fore=id.startsWith('fore');let records=[];if(fore){const first=id.endsWith('R')?.17:.43,steps=Array.from({length:8},(_,k)=>({off:first+.52*k,on:first+.52*k+.20}));records=Array.from({length:steps.length+1},(_,k)=>({s:k===0?0:steps[k-1].on,e:k===steps.length?4.5:steps[k].off,bodyTime:k===0?0:k===steps.length?4.5:(steps[k-1].on+steps[k].off)/2}));}else{records=[{s:0,e:id==='hindL'?.13:.21,bodyTime:0},...turnRearSlots.filter(q=>q.id===id).map(q=>({s:q.s,e:q.e,bodyTime:q.s,slot:q})),{s:id==='hindL'?4.23:4.32,e:4.5,bodyTime:4.5}];}return [id,records.map(r=>{const b=turnState(r.bodyTime).body;const shift=id==='foreR'&&Math.abs(r.s-1.93)<1e-7?[.07*0.85,0,-.105*0.85]:[0,0,0];return {...r,target:add(turnWorld(b,id),shift),yaw:b.yaw};})];}));
function turnContactEnd(r){const x=r.slot?r.slot.endOpt:turnZero;return {yaw:r.yaw+x[7],pitch:x[8]};}
function turnBody(t){const state=turnState(t),body=state.body,x=state.x,look=turnPulse(t,.05,.85),env=turnPulse(t,.3,4.2),plan={legs:r4.legs.map(l=>{const records=turnContacts[l.id];let k=0;while(k<records.length-1&&t>=records[k+1].s)k++;const r=records[k],next=records[Math.min(k+1,records.length-1)],swing=t>r.e&&k<records.length-1,v=swing?clamp((t-r.e)/(next.s-r.e)):0,f=smooth(v),arc=Math.sin(Math.PI*v)**2,from=turnContactEnd(r),w=r.target.map((p,i)=>mix(p,next.target[i],f)),local=rot(sub([w[0],0,w[2]],body.position),-body.yaw),center=a.bind[l.id].c;
 let footYaw=r.yaw,footPitch=0;if(swing){footYaw=mix(from.yaw,next.yaw,f);footPitch=mix(from.pitch,0,f)+.035*arc;}else if(r.slot){const op=turnOpt(l.id,turnYawDeg(t)-r.slot.startDeg);footYaw+=op[7];footPitch=op[8];}
 return {id:l.id,phase:swing?'SWING':'STANCE',target:[local[0]+l.anchor[0]-center[0],.16+(l.id.startsWith('fore')?.058:0.055)*arc,local[2]+l.anchor[2]-center[2]],footYaw:footYaw-body.yaw,footPitch};})};
 const controls={pelvis:turnQMul(turnQRoll(x[4]),turnQPitch(x[3])),spine:x[5],chest:x[6],neck:.028*look+.012*env,head:turnQYaw(.24*look+.08*env),earL:turnQYaw(.12*look+.035*env),earR:turnQYaw(.09*look+.025*env)};return {body,plan,controls};}
const turnLegs=r4.legs.map(l=>({...l,clearance:l.id.startsWith('fore')?.058:0.055,contacts:turnContacts[l.id].map(r=>({start:r.s,end:r.e,target:r.target}))}));
function staticPlan(){return {legs:r4.legs.map(l=>({id:l.id,phase:"STANCE",target:[l.anchor[0],.16,l.anchor[2]]}))};}
function hop(t){
 const launch=0.18000,land=0.43000,end=0.80000,foreOff=0.10500,hindOn=0.50000,accel=0.07500,brake=0.56000,H=0.12;
 const u=clamp((t-launch)/(land-launch)),flight=t>=launch&&t<land,span=land-launch+(launch-accel)/2+(brake-land)/2;
 const vel=distance/span;
 function progress(s){if(s<=accel)return 0;if(s<launch)return vel*(s-accel)**2/(2*(launch-accel));if(s<land)return vel*((launch-accel)/2+s-launch);if(s<brake){const d=s-land;return vel*((launch-accel)/2+land-launch+d-d*d/(2*(brake-land)));}return distance;}
 const travel=progress(t),rise=flight?H*4*u*(1-u):0;
 let rootY=-.025;
 if(t<launch){const w=clamp(t/launch);rootY=-.025-.085*Math.sin(Math.PI*w)**2-.018*smooth(w);}
 else if(t<land)rootY=-.043+rise-.020*u;
 else if(t<end){const w=clamp((t-land)/(.66-land));rootY=-.063+.038*smooth(w)-.055*Math.sin(Math.PI*w)**2;}
 const arc=flight?Math.sin(Math.PI*u):0,tuck=arc*arc,pitch=flight?-.065*Math.sin(2*Math.PI*u)*arc:0;
 const plan={legs:r4.legs.map(l=>{const fore=l.id.startsWith('fore'),side=l.id.endsWith('L')?-1:1,off=fore?foreOff:launch,on=fore?land:hindOn,s=clamp((t-off)/(on-off)),swing=t>off&&t<on;
  // Preserve planted world anchors; smoothly transfer swing from launch to landing anchor.
  const rel=swing?mix(-progress(off),distance-progress(on),smooth(s)):t>=on?distance-travel:-travel,arch=swing?Math.sin(Math.PI*s):0,fold=arch*arch;
  const clearance=swing?Math.max(0,rise-.028)*Math.min(1,arch*4)+(.042+(fore?.016:.035))*fold:0;
  const extend=swing?(fore?.035:-.055)*fold:0;
  return {id:l.id,phase:swing?'SWING':'STANCE',footPitch:swing?(fore?.18:.27)*fold:0,target:[l.anchor[0]+side*(fore?.028:.018)*fold,.16+clearance,l.anchor[2]+rel+extend]};})};
 const g=1.5,pulse=(a,b)=>t>a&&t<b?Math.sin(Math.PI*(t-a)/(b-a))**2:0;
 const crouch=pulse(0,.13),absorb=pulse(.43,.64),gather=pulse(.27,.43),push=pulse(.095,.235),follow=pulse(.18,.43),earLag=pulse(.25,.61);
 const q=x=>[Math.sin(x/2),0,0,Math.cos(x/2)];
 const flex=pulse(.23,.43),bodyFlex=0.18*flex,chestFlex=-0.11*flex,pelvisFlex=0*flex;
 return {body:{position:[0,0,travel],yaw:0,rootY},plan,controls:{pelvis:q(pitch+pelvisFlex),spine:bodyFlex-.035*tuck+g*(.045*crouch+.03*gather+.045*absorb),chest:chestFlex+.032*tuck+g*(-.035*crouch+.025*gather-.035*absorb),neck:.055*tuck+g*(.055*crouch+.095*push-.12*gather+.08*absorb),head:q(g*(-.075*push+.075*gather-.05*absorb)),earL:q(g*(.24*follow-.10*earLag)),earR:q(g*(.21*follow-.09*earLag)),earTipL:g*(.16*earLag-.07*absorb),earTipR:g*(.14*earLag-.065*absorb),tail:g*(.10*push-.075*gather)}};
}
// Rest is a seated, weight-supported pose, not the standing bind pose.
function restingPose(amount,preparation=0){
 const q=x=>[Math.sin(x/2),0,0,Math.cos(x/2)];
 return {rootY:-.025-.14*amount-.035*preparation,rootZ:-.065*preparation,
  controls:{pelvis:q(-.16*amount-.07*preparation),spine:.10*amount+.055*preparation,chest:.055*amount,neck:.11*amount+.045*preparation,head:q(.075*amount),earL:q(.12*amount),earR:q(.10*amount),earTipL:.055*amount,earTipR:.045*amount,tail:-.035*amount}};
}
function sample(t){
 t=Math.max(0,Math.min(T,t));let body={position:[0,0,0],yaw:0,rootY:-.025},plan=staticPlan(),phase="rest",controls={},rootZ=0;
 function pose(amount,prep=0){const r=restingPose(amount,prep);body.rootY=r.rootY;rootZ=r.rootZ;controls=r.controls;}
 function prepare(u){const f=smooth(u);pose(1-f,Math.sin(Math.PI*clamp(u))**2);}
 if(t<4.6){phase="rest_home";pose(1);}
 else if(t<5.5){phase="prepare_out";prepare((t-4.6)/.9);}
 else if(t<6.3){phase=t<5.68?"push_out":t<5.93?"hop_out":"land_out";({body,plan,controls}=hop(t-5.5));}
 else if(t<14.4){body.position=B;if(t<7.15){phase="settle_out";pose(smooth((t-6.3)/.85));}else if(t<13.65){phase="rest_far";pose(1);}else{phase="unrest_for_turn";pose(1-smooth((t-13.65)/.75));}}
 else if(t<18.9){phase="turn_out";const l=turnBody(t-14.4);({plan,controls}=l);body={...l.body,position:add(B,l.body.position)};}
 else if(t<20.35){body={...body,position:C,yaw:Math.PI};if(t<19.35){phase="settle_after_turn";pose(smooth((t-18.9)/.45));}else if(t<19.65){phase="rest_before_home";pose(1);}else{phase="prepare_home";prepare((t-19.65)/.70);}}
 else if(t<21.15){phase=t<20.53?"push_home":t<20.78?"hop_home":"land_home";({body,plan,controls}=hop(t-20.35));body={...body,position:add(C,rot(body.position,Math.PI)),yaw:Math.PI};}
 else if(t<22.8){body={...body,position:D,yaw:Math.PI};if(t<21.9){phase="settle_home";pose(smooth((t-21.15)/.75));}else if(t<22.15){phase="rest_near";pose(1);}else{phase="unrest_for_turn";pose(1-smooth((t-22.15)/.65));}}
 else if(t<27.3){phase="turn_home";const l=turnBody(t-22.8);({plan,controls}=l);body={...l.body,position:add(D,rot(l.body.position,Math.PI)),yaw:Math.PI+l.body.yaw};}
 else{body.yaw=2*Math.PI;if(t<28.15){phase="settle_final";pose(smooth((t-27.3)/.85));}else{phase="rest_home";pose(1);}}
 const base=r4.skeleton.samplePose({controls,rootTranslation:[0,body.rootY,rootZ]});
 const r=a.sample(base,plan,18),p=r.p.map(v=>add(rot(v,body.yaw),body.position));return {phase,body,plan,r,p};
}
return {duration:T,sample,turnLegs:turnLegs.map(l=>({id:l.id,contacts:l.contacts,clearance:l.clearance}))};
}

function buildRabbitAppearance(mesh){
 const p=mesh.positions,t=mesh.triangles,faceCount=t.length/3,W=1024,H=1024,tile=7,cols=Math.floor(W/tile);
 if(faceCount>cols*Math.floor(H/tile)||faceCount*3>65535)throw Error('ATLAS_BUDGET');
 const pixels=new Uint8Array(W*H*4),uvs=new Float32Array(faceCount*6),renderToMaster=new Uint32Array(t),indices=Uint16Array.from({length:t.length},(_,i)=>i);
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),ellipse=(u,v)=>Math.hypot(u,v);
 function color([x,y,z]){
  const ax=Math.abs(x),grain=.50*Math.sin(117*x+19*Math.sin(23*z)+11*y)+.30*Math.sin(169*z+31*y+9*Math.sin(37*x))+.20*Math.sin(233*y+55*x+14*z);
  const low=.55*Math.sin(8*x+5*z+3*y)+.45*Math.sin(11*z-8*y+2*x);
  let c=mix([.31,.19,.105],[.63,.45,.28],clamp(.52+.13*low+.12*grain));
  const underside=(1-smooth((y-.28)/.64))*(1-smooth((ax-.18)/.29));c=mix(c,[.76,.65,.47],.8*underside);
  const chin=smooth((z-.84)/.25)*(1-smooth((y-1.30)/.20));c=mix(c,[.73,.60,.43],.65*chin);
  const tail=smooth((-z-1.06)/.26);c=mix(c,[.70,.61,.44],tail*(.42+.25*(1-smooth((y-.75)/.3))));
  const earCenter=.22+.10*clamp((y-1.76)/.46),earZ=.65-.34*clamp((y-1.76)/.46);
  const inner=smooth((y-1.81)/.12)*(1-smooth((y-2.23)/.12))*(1-smooth((Math.abs(ax-earCenter)-.035)/.045))*smooth((z-earZ-.025)/.06);
  c=mix(c,[.56,.31,.30],.86*inner);
  const eye=ellipse((y-1.66)/.091,(z-.95)/.103),visible=smooth((ax-.22)/.075),ring=(1-smooth((eye-1.0)/.22))*visible;
  c=mix(c,[.77,.61,.40],.85*ring);
  const dark=(1-smooth((eye-.76)/.16))*visible;c=mix(c,[.075,.047,.033],dark);
  const pupil=(1-smooth((ellipse((y-1.66)/.059,(z-.96)/.061)-.8)/.20))*visible;c=mix(c,[.012,.009,.007],pupil);
  const glint=(1-smooth((ellipse((y-1.688)/.017,(z-.985)/.016)-.55)/.45))*visible;c=mix(c,[.90,.88,.83],glint);
  const nose=(1-smooth((ellipse(x/.080,(y-1.45)/.057)-.80)/.24))*smooth((z-1.22)/.09);c=mix(c,[.15,.075,.071],nose);
  const mouth=(1-smooth((ax-.012)/.018))*(1-smooth((Math.abs(y-1.395)-.025)/.025))*smooth((z-1.25)/.06);c=mix(c,[.22,.11,.085],.7*mouth);
  return [...c.map(v=>Math.round(255*clamp(v))),255];
 }
 for(let f=0;f<faceCount;f++){
  const bx=(f%cols)*tile,by=Math.floor(f/cols)*tile,a=t[3*f],b=t[3*f+1],c=t[3*f+2];
  const A=p.slice(3*a,3*a+3),B=p.slice(3*b,3*b+3),C=p.slice(3*c,3*c+3);
  const uv=[[1.5,1.5],[5.5,1.5],[1.5,5.5]];for(let k=0;k<3;k++){uvs[6*f+2*k]=(bx+uv[k][0])/W;uvs[6*f+2*k+1]=(by+uv[k][1])/H;}
  for(let yy=0;yy<tile;yy++)for(let xx=0;xx<tile;xx++){
   let u=Math.max(0,(xx+.5-1.5)/4),v=Math.max(0,(yy+.5-1.5)/4);if(u+v>1){const sum=u+v;u/=sum;v/=sum;}
   const xyz=A.map((q,i)=>q+(B[i]-q)*u+(C[i]-q)*v);pixels.set(color(xyz),4*((by+yy)*W+bx+xx));
  }
 }
 return {width:W,height:H,pixels,uvs,renderToMaster,indices};
}


// M2 independent construction. Generic atlas and ocular topology; parameters are specimen-specific.
const clamp01=x=>Math.max(0,Math.min(1,x)),smooth01=x=>{x=clamp01(x);return x*x*(3-2*x)},mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const vadd=(a,b)=>a.map((v,i)=>v+b[i]),vsub=(a,b)=>a.map((v,i)=>v-b[i]),vscale=(a,s)=>a.map(v=>v*s),vdot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vunit=a=>vscale(a,1/Math.hypot(...a));
const eyeParameters={surface:[.3064582141382121,1.66,.95],normal:vunit([1,.23,.40]),inset:.050,depth:.076,width:.104,height:.083,segments:32,rings:20};
function ocularFrame(side,p=eyeParameters){const normal=[side*p.normal[0],p.normal[1],p.normal[2]],surface=[side*p.surface[0],p.surface[1],p.surface[2]],u=vunit(vcross([0,1,0],normal)),v=vcross(normal,u);return {normal,u,v,surface,center:vsub(surface,vscale(normal,p.inset))};}
function buildOcularGlobe(side,p=eyeParameters){
 const {normal,u,v,center}=ocularFrame(side,p),positions=[],triangles=[],coords=[];
 const add=(a,b,c)=>{const w=vadd(center,vadd(vscale(normal,a*p.depth),vadd(vscale(u,b*p.width),vscale(v,c*p.height))));positions.push(...w);coords.push([a,b,c]);return positions.length/3-1;};
 const tip=add(1,0,0);for(let j=1;j<p.rings;j++){const th=Math.PI*j/p.rings;for(let i=0;i<p.segments;i++){const ph=2*Math.PI*i/p.segments;add(Math.cos(th),Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph));}}
 const end=add(-1,0,0),at=(j,i)=>1+(j-1)*p.segments+(i+p.segments)%p.segments;
 for(let i=0;i<p.segments;i++){triangles.push(tip,at(1,i),at(1,i+1));for(let j=1;j<p.rings-1;j++)triangles.push(at(j,i),at(j+1,i),at(j,i+1),at(j,i+1),at(j+1,i),at(j+1,i+1));triangles.push(at(p.rings-1,i),end,at(p.rings-1,i+1));}
 if(volume(positions,triangles)<0)for(let i=0;i<triangles.length;i+=3)[triangles[i+1],triangles[i+2]]=[triangles[i+2],triangles[i+1]];
 return {positions,triangles,coords,side,center,normal,u,v};
}
function hash3(x,y,z){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function noise3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=smooth01(x-X),v=smooth01(y-Y),w=smooth01(z-Z);let n=0;for(let k=0;k<2;k++)for(let j=0;j<2;j++)for(let i=0;i<2;i++)n+=hash3(X+i,Y+j,Z+k)*(i?u:1-u)*(j?v:1-v)*(k?w:1-w);return n;}
function bodyPigment([x,y,z]){
 const ax=Math.abs(x),n=noise3(x*13,y*13,z*13),f=noise3(x*102,y*74,z*19),tip=noise3(x*235,y*175,z*42),soft=noise3(x*4,y*4,z*4);
 const grain=noise3(x*180+9*y,y*150+8*z,z*31+8*y),guard=noise3(x*290,y*245,z*46),underfur=noise3(x*68,y*52,z*22);
 let c=mix3([.38,.23,.12],[.88,.62,.36],clamp01(.55+.26*(soft-.5)+.24*(n-.5)+.18*(f-.5)+.12*(tip-.5)+.32*(grain-.5)+.14*(underfur-.5)));
 const band=smooth01((grain-.44)/.38)*smooth01((guard-.32)/.56);c=mix3(c,[.87,.69,.48],.20*band);
 const agouti=smooth01((f-.43)/.3)*smooth01((tip-.36)/.5);c=mix3(c,[.83,.67,.44],.32*agouti);
 const back=smooth01((y-.73)/.56)*(1-smooth01((z-.55)/.50));c=mix3(c,[.43,.255,.125],.20*back);
 const flank=smooth01((ax-.27)/.20)*smooth01((y-.38)/.40)*(1-smooth01((z-.30)/.45));c=mix3(c,[.79,.50,.26],.26*flank);
 const shoulder=smooth01((z-.13)/.35)*(1-smooth01((z-.58)/.34))*smooth01((y-.55)/.45);c=mix3(c,[.72,.44,.23],.18*shoulder);
 const belly=(1-smooth01((y-.25)/.63))*(1-smooth01((ax-.15)/.25));c=mix3(c,[.83,.72,.54],(.60+.20*grain)*belly);
 const chin=smooth01((z-.81)/.26)*(1-smooth01((y-1.29)/.20));c=mix3(c,[.87,.73,.51],(.56+.15*grain)*chin);
 const cheek=smooth01((z-.75)/.24)*(1-smooth01((y-1.47)/.23))*smooth01((ax-.10)/.13);c=mix3(c,[.84,.64,.40],(.40+.12*f)*cheek);
 const tail=smooth01((-z-1.03)/.32);c=mix3(c,[.75,.68,.54],tail*(.36+.46*(1-smooth01((y-.76)/.28))));
 // M7: anatomical coat transitions; ocular and facial pigments preserved.
 const bodyMask=1-smooth01((z-.44)/.23),lower=1-smooth01((y-1.03)/.26),sideMask=smooth01((ax-.18)/.28),g=(v)=>Math.exp(-v*v);
 const haunch=bodyMask*sideMask*g((y-.66)/.34)*g((z+.52)/.43);
 const hock=bodyMask*sideMask*g((y-.29)/.14)*g((z+.64)/.22);
 const kneeFold=bodyMask*sideMask*g((y-.43-.32*(z+.48))/.09)*g((z+.38)/.29);
 const hair=noise3(x*59+13*y,y*39+9*z,z*12),hairFine=noise3(x*122+31*y,y*93,z*22);
 const mantle=bodyMask*smooth01((y-.91)/.40);
 c=mix3(c,[.39,.22,.115],.27*mantle);
 c=mix3(c,[.78,.52,.30],haunch*(.28+.11*hair));
 c=mix3(c,[.36,.22,.13],.28*kneeFold);
 c=mix3(c,[.60,.42,.25],.24*hock);
 const chestFur=(1-smooth01((Math.abs(z-.30)-.12)/.34))*lower*(1-smooth01((ax-.22)/.20));
 c=mix3(c,[.85,.69,.48],.28*chestFur);
 const coat=(1-smooth01((y-1.30)/.32))*bodyMask;
 c=c.map((v,i)=>v+coat*(.105*(hair-.5)+.13*(hairFine-.5))*[1,.84,.62][i]);
 const e=clamp01((y-1.76)/.46),ec=.22+.10*e,ez=.65-.34*e;
 const inner=smooth01((y-1.83)/.10)*(1-smooth01((y-2.21)/.14))*(1-smooth01((Math.abs(ax-ec)-.025)/.05))*smooth01((z-ez-.02)/.055);
 c=mix3(c,mix3([.45,.26,.20],[.82,.59,.45],.48+.32*(n-.5)),.83*inner);
 const eye=ocularFrame(x<0?-1:1),q=vsub([x,y,z],eye.surface),r=Math.hypot(vdot(q,eye.u)/.084,vdot(q,eye.v)/.073),vis=smooth01((ax-.20)/.10);
 const lid=(1-smooth01((r-.87)/.32))*vis*smooth01((vdot(q,eye.normal)+.045)/.04);c=mix3(c,[.25,.16,.105],.30*lid);const eyeRing=smooth01((r-.76)/.18)*(1-smooth01((r-1.03)/.22))*vis*smooth01((vdot(q,eye.normal)+.10)/.07);c=mix3(c,[.70,.49,.28],.28*eyeRing);
 const brow=smooth01((r-1.05)/.25)*(1-smooth01((r-1.65)/.45))*vis*smooth01((vdot(q,eye.v)+.02)/.11);c=mix3(c,[.86,.65,.39],.28*brow);
 // M8 candidate: soft, anatomically located coat contrast, no ocular or fiber geometry change.
 const halo=smooth01((r-.87)/.23)*(1-smooth01((r-1.35)/.48))*vis*smooth01((vdot(q,eye.normal)+.085)/.07);
 c=mix3(c,[.88,.76,.59],halo*(.47+.10*grain));
 const innerCore=inner*smooth01((y-1.90)/.17);c=mix3(c,[.73,.55,.45],.34*innerCore);
 const throat=smooth01((z-.43)/.24)*(1-smooth01((y-1.25)/.16))*smooth01((y-.62)/.22)*(1-smooth01((ax-.19)/.18))*(1-smooth01((z-.96)/.22));
 c=mix3(c,[.86,.74,.57],throat*(.33+.13*grain));
 const innerLeg=bodyMask*(1-smooth01((ax-.20)/.17))*smooth01((y-.13)/.13)*(1-smooth01((y-.55)/.26));
 c=mix3(c,[.84,.72,.54],.25*innerLeg);
 const nw=.018+.055*smooth01((y-1.411)/.053);const nose=(1-smooth01((ax/nw-.75)/.25))*smooth01((y-1.407)/.018)*(1-smooth01((y-1.464)/.019))*smooth01((z-1.20)/.07);c=mix3(c,[.24,.13,.105],.92*nose);
 const nostril=(1-smooth01((Math.hypot((ax-.034)/.014,(y-1.454)/.010)-.55)/.45))*smooth01((z-1.20)/.07);c=mix3(c,[.10,.055,.045],.7*nostril);
 const philtrum=(1-smooth01((ax-.007)/.012))*smooth01((y-1.36)/.026)*(1-smooth01((y-1.435)/.025))*smooth01((z-1.20)/.07);c=mix3(c,[.27,.16,.11],.55*philtrum);
 const paw=(1-smooth01((y-.08)/.13))*smooth01((ax-.15)/.10);c=mix3(c,[.47,.34,.22],.32*paw);
 const toes=(1-smooth01((Math.abs(ax-.235)-.005)/.008))*smooth01((z-.65)/.09)*(1-smooth01((y-.15)/.04))*smooth01((y-.05)/.04);c=mix3(c,[.29,.19,.12],.32*toes);
 return [...c.map(v=>Math.round(255*clamp01(v))),255];
}
function eyePigment(p,globe){const q=vsub(p,globe.center),a=vdot(q,globe.normal)/eyeParameters.depth,b=vdot(q,globe.u)/eyeParameters.width,c=vdot(q,globe.v)/eyeParameters.height,r=Math.hypot(b,c);let col=mix3([.035,.023,.018],[.16,.085,.044],smooth01((r-.44)/.33));col=mix3(col,[.024,.017,.014],smooth01((r-.73)/.2));const glint=1-smooth01((Math.hypot((b-.18)/.095,(c-.30)/.11)-.4)/.6);if(a>.4)col=mix3(col,[.78,.77,.72],.78*glint);return [...col.map(v=>Math.round(255*clamp01(v))),255];}
function buildSurfaceAtlas(mesh,pigment,{size=2048,tile=10}={}){
 const p=mesh.positions,t=mesh.triangles,faceCount=t.length/3,W=size,H=size,cols=Math.floor(W/tile),span=tile-3;
 if(faceCount>cols*Math.floor(H/tile)||faceCount*3>65535)throw Error('ATLAS_BUDGET');
 const pixels=new Uint8Array(W*H*4),uvs=new Float32Array(faceCount*6),renderToMaster=new Uint32Array(t),indices=Uint16Array.from({length:t.length},(_,i)=>i);
 for(let f=0;f<faceCount;f++){
  const bx=(f%cols)*tile,by=Math.floor(f/cols)*tile,[a,b,c]=t.slice(f*3,f*3+3),A=p.slice(3*a,3*a+3),B=p.slice(3*b,3*b+3),C=p.slice(3*c,3*c+3);
  const uv=[[1.5,1.5],[1.5+span,1.5],[1.5,1.5+span]];for(let k=0;k<3;k++){uvs[6*f+2*k]=(bx+uv[k][0])/W;uvs[6*f+2*k+1]=(by+uv[k][1])/H;}
  for(let yy=0;yy<tile;yy++)for(let xx=0;xx<tile;xx++){let u=Math.max(0,(xx+.5-1.5)/span),v=Math.max(0,(yy+.5-1.5)/span);if(u+v>1){const s=u+v;u/=s;v/=s;}const xyz=A.map((q,i)=>q+(B[i]-q)*u+(C[i]-q)*v);pixels.set(pigment(xyz),4*((by+yy)*W+bx+xx));}
 }
 return {width:W,height:H,pixels,uvs,renderToMaster,indices};
}

// First-party reusable tapered curved fiber geometry. Biological recipe below.
function buildTaperedFiber({root,bend,tip,radius=.0036,tipRadius=.0011,steps=9,sides=6}){
 const positions=[],triangles=[],path=t=>root.map((p,k)=>(1-t)**2*p+2*(1-t)*t*bend[k]+t*t*tip[k]),tangent=t=>vunit(root.map((p,k)=>2*(1-t)*(bend[k]-p)+2*t*(tip[k]-bend[k])));
 for(let j=0;j<=steps;j++){const t=j/steps,p=path(t),n=tangent(t),u=vunit(vcross(n,[0,0,1])),v=vcross(n,u),r=tipRadius+(radius-tipRadius)*(1-t)**1.5;for(let i=0;i<sides;i++){const theta=2*Math.PI*i/sides;positions.push(...vadd(p,vadd(vscale(u,r*Math.cos(theta)),vscale(v,r*Math.sin(theta)))));}}
 for(let j=0;j<steps;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides,c=(j+1)*sides+i,d=(j+1)*sides+(i+1)%sides;triangles.push(a,c,b,b,c,d);}
 const start=positions.length/3;positions.push(...root);const end=positions.length/3;positions.push(...tip);for(let i=0;i<sides;i++)triangles.push(start,i,(i+1)%sides,end,steps*sides+(i+1)%sides,steps*sides+i);
 if(volume(positions,triangles)<0)for(let i=0;i<triangles.length;i+=3)[triangles[i+1],triangles[i+2]]=[triangles[i+2],triangles[i+1]];
 return {positions,triangles,root,tip};
}
function buildRabbitVibrissae(){
 const positions=[],triangles=[],anchors=[];
 for(const side of [-1,1])for(const k of [0,1,2,3]){
  const root=[side*(.075+.008*k),1.47-.030*k,1.259+.005*k],bend=[side*(.28+.015*k),1.49-.045*k,1.37-.019*k],tip=[side*(.53+.022*(k%2)),1.53-.082*k,1.36-.030*k];
  const f=buildTaperedFiber({root,bend,tip,radius:.0031-.00012*k,tipRadius:.0011,steps:9,sides:6}),n=positions.length/3;
  positions.push(...f.positions);triangles.push(...f.triangles.map(i=>i+n));anchors.push({root,tip});
 }
 return {positions,triangles,anchors};
}
function vibrissaPigment([x,y,z]){const t=smooth01((Math.abs(x)-.12)/.42),c=mix3([.33,.24,.17],[.69,.61,.49],t);return [...c.map(v=>Math.round(v*255)),255];}

export { orient, buildRabbit, makeRabbitRig, continuousInfluences, buildGaitBind, makeSoleAdapter, makeCycle, buildOcularGlobe, buildRabbitVibrissae, buildSurfaceAtlas, bodyPigment, eyePigment, vibrissaPigment };
