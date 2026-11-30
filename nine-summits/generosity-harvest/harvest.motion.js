import {createReferenceProgram,createVerticalProgram,bindEnvironment,bindP2Investigation} from './behavior-program.v1.mjs';
import {createAutonomousProgram} from './behavior-autonomy.v1.mjs';
import {createSkeleton} from '../../assets/engine/dgb.native-character-skeleton.v1.mjs';
import {createSkinnedMesh} from '../../assets/engine/dgb.native-character-skinning.v1.mjs';
import {createHingeClip} from '../../assets/engine/dgb.native-character-clips.v1.mjs';
import {createTwoBoneIK,IKMath} from '../../assets/engine/dgb.native-character-ik-contact.v1.mjs';
import {createGaitCoordinator} from '../../assets/engine/dgb.native-character-gait-coordinator.v1.mjs';
import {createArticulated284} from './articulated284-adapter.refined.private.mjs';
/**
 * Generosity Harvest / Gen3442: HELD V2 composition-first geometry reconciliation.
 * E1 owns the only WebGL context; E2 submits; E3 owns scene/camera; E4 owns materials.
 * No original illustration, rabbit atlas, rabbit geometry or private evidence is embedded.
 * This scene is a procedural spatial construction for evaluation, NOT an accepted
 * replacement for the 1672x941 original pastoral artwork. Artistic C1 remains HOLD.
 */
import {createNativeWebGLDevice} from '../../assets/engine/dgb.native-webgl-device.v1.mjs';
import {createNativeFramePipeline} from '../../assets/engine/dgb.native-frame-pipeline.v1.mjs';
import {createNativeSpatialScene} from '../../assets/engine/dgb.native-scene-spatial.v1.mjs';
import {createNativeMaterialLibrary} from '../../assets/engine/dgb.native-material-light.v1.mjs';

const ID = new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const PALETTE = Object.freeze({
  grass:[.27,.46,.24,1], grassLight:[.37,.56,.32,1], grassDeep:[.17,.34,.24,1],
  bank:[.54,.60,.31,1], path:[.64,.49,.33,1], pathLight:[.80,.65,.43,1],
  water:[.22,.54,.57,1], waterLight:[.44,.73,.70,1],
  bridge:[.49,.31,.20,1], bridgeLight:[.76,.53,.31,1],
  bark:[.35,.23,.16,1], leaves:[.21,.42,.26,1], leavesLight:[.40,.56,.28,1],
  blossom:[.91,.63,.72,1], blossomLight:[.99,.85,.81,1],
  flowerWhite:[.96,.92,.76,1], flowerGold:[.98,.72,.31,1],
  fruit:[.77,.26,.19,1], fruitGold:[.94,.61,.22,1],
  stone:[.48,.52,.44,1], hill:[.26,.41,.36,1],
  wings:[.88,.80,.63,1]
});
const finite = n=>typeof n==='number'&&Number.isFinite(n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function seeded(seed=7163){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function vector(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function unit(v){const l=Math.hypot(...v)||1;return v.map(x=>x/l);}
function geometryBuilder(){
  const batches=new Map();
  function batch(name){if(!PALETTE[name])throw Error('UNKNOWN_HARVEST_MATERIAL');if(!batches.has(name))batches.set(name,{p:[],n:[],uv:[],i:[]});return batches.get(name);}
  function tri(name,a,b,c){
    const data=batch(name),normal=unit(cross(vector(b,a),vector(c,a))),start=data.p.length/3;
    for(const v of [a,b,c]){data.p.push(...v);data.n.push(...normal);data.uv.push(0,0);}
    data.i.push(start,start+1,start+2);
  }
  function quad(name,a,b,c,d){
    const n=cross(vector(b,a),vector(c,a));
    if(['grass','grassLight','water','waterLight','path','pathLight','bank'].includes(name)&&n[1]<0){tri(name,a,d,c);tri(name,a,c,b);}
    else {tri(name,a,b,c);tri(name,a,c,d);}
  }
  function box(name,c,s){
    const [x,y,z]=c,[w,h,d]=s,lo=[x-w/2,y-h/2,z-d/2],hi=[x+w/2,y+h/2,z+d/2];
    const p=(X,Y,Z)=>[X?hi[0]:lo[0],Y?hi[1]:lo[1],Z?hi[2]:lo[2]];
    quad(name,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1));
    quad(name,p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0));
    quad(name,p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0));
    quad(name,p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1));
    quad(name,p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0));
    quad(name,p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1));
  }
  function ellipsoid(name,c,r,lat=6,lon=9){
    for(let j=0;j<lat;j++){
      const t0=-Math.PI/2+j*Math.PI/lat,t1=-Math.PI/2+(j+1)*Math.PI/lat;
      for(let k=0;k<lon;k++){
        const p0=k*2*Math.PI/lon,p1=(k+1)*2*Math.PI/lon;
        const at=(t,p)=>[c[0]+r[0]*Math.cos(t)*Math.cos(p),c[1]+r[1]*Math.sin(t),c[2]+r[2]*Math.cos(t)*Math.sin(p)];
        quad(name,at(t0,p0),at(t1,p0),at(t1,p1),at(t0,p1));
      }
    }
  }
  function rod(name,a,b,r0,r1=r0,sides=7){
    const dir=unit(vector(b,a));let across=unit(cross(dir,[0,0,1]));
    if(Math.hypot(...across)<.01)across=[1,0,0];
    const other=unit(cross(dir,across));
    const ring=(c,r,t)=>[c[0]+r*(Math.cos(t)*across[0]+Math.sin(t)*other[0]),c[1]+r*(Math.cos(t)*across[1]+Math.sin(t)*other[1]),c[2]+r*(Math.cos(t)*across[2]+Math.sin(t)*other[2])];
    for(let i=0;i<sides;i++){const t=i*2*Math.PI/sides,u=(i+1)*2*Math.PI/sides;
      quad(name,ring(a,r0,t),ring(a,r0,u),ring(b,r1,u),ring(b,r1,t));
    }
  }
  return {batches,tri,quad,box,ellipsoid,rod};
}
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const length3 = (v) => Math.hypot(v[0], v[1], v[2]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const hash = (n) => { const v = Math.sin(n * 127.1 + 78.233) * 43758.5453; return v - Math.floor(v); };
/* Gen3426 V2 - art-directed first-party native landscape. True world geometry. */
const riverAt = (x) => -1.45 + .61 * Math.sin(x * .24 + .63);
const pathAt = (z) => .32 + 3.00 / (1 + Math.exp(-.62 * (z - 1.3))) + .16 * Math.sin(z * .47);
const waterLevel = (x) => -.24 + .15 * Math.tanh((x + 3.1)*1.8) + .15 * Math.tanh((x + 8.7)*2.1);
function ground(x,z) {
  const rolling=.03+.16*Math.sin(x*.22+z*.1)*Math.cos(z*.24)+.07*Math.sin(x*.71-z*.46);
  const waterCut=.70*clamp((2.65-Math.abs(z-riverAt(x)))/1.85,0,1);
  const midSlope=.06*clamp((-z-4)/14,0,1);
  return rolling+midSlope-waterCut;
}
function pathHeight(z) {
  const base=ground(pathAt(z),z)+.115;
  const dist=Math.abs(z+.87);
  const rise=clamp((4.9-dist)/3.25,0,1);
  return mix(base,1.61+.10*Math.cos(dist*.68),rise*rise*(3-2*rise));
}
function buildWorld(){
  const positions=[], normals=[], colors=[], roles=[];
  const tint=(base,seed,degree=.1)=>{let t=(hash(seed)*2-1)*degree;return base.map(v=>clamp(v+t,0,1));};
  const pal={grass:[.30,.43,.20],moss:[.32,.43,.22],stone:[.53,.49,.43],ivory:[.79,.74,.62],wood:[.45,.30,.20],leaf:[.26,.39,.19],wheat:[.76,.57,.20],water:[.22,.44,.47],pink:[.77,.37,.39],floral:[.88,.50,.54]};
  function triangle(a,b,c,rgb,role=0){
    const v=cross(sub(b,a),sub(c,a));const l=length3(v);
    if(l<1e-9) return;
    const n=[v[0]/l,v[1]/l,v[2]/l];
    for(const p of [a,b,c]){positions.push(p[0],p[1],p[2]);normals.push(...n);colors.push(...rgb);roles.push(role);}
  }
  function quad(a,b,c,d,rgb,role=0){triangle(a,b,c,rgb,role);triangle(a,c,d,rgb,role);}
  function box(x,y,z,sx,sy,sz,col,role=0){
    const x0=x-sx/2,x1=x+sx/2,y0=y-sy/2,y1=y+sy/2,z0=z-sz/2,z1=z+sz/2;
    const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],d=[x0,y0,z1];
    const e=[x0,y1,z0],f=[x1,y1,z0],g=[x1,y1,z1],h=[x0,y1,z1];
    quad(e,f,b,a,col,role);quad(f,g,c,b,col,role);quad(g,h,d,c,col,role);
    quad(h,e,a,d,col,role);quad(h,g,f,e,col,role);quad(a,b,c,d,col,role);
  }
  function beam(a,b,r,col,sides=6,role=0){
    const axis=unit(sub(b,a)),right=unit(cross(axis,Math.abs(axis[1])>.93?[1,0,0]:[0,1,0])),up=unit(cross(axis,right));
    const ring=(p,t)=>[p[0]+r*(right[0]*Math.cos(t)+up[0]*Math.sin(t)),p[1]+r*(right[1]*Math.cos(t)+up[1]*Math.sin(t)),p[2]+r*(right[2]*Math.cos(t)+up[2]*Math.sin(t))];
    for(let k=0;k<sides;k++){const a0=k*TAU/sides,a1=(k+1)*TAU/sides;quad(ring(a,a0),ring(a,a1),ring(b,a1),ring(b,a0),col,role);}
  }
  function ellipsoid(c,rx,ry,rz,col,lat=6,lon=9,role=0){
    const p=(v,u)=>[c[0]+rx*Math.cos(v)*Math.cos(u),c[1]+ry*Math.sin(v),c[2]+rz*Math.cos(v)*Math.sin(u)];
    for(let j=0;j<lat;j++)for(let k=0;k<lon;k++){
      const v0=-Math.PI/2+j*Math.PI/lat,v1=v0+Math.PI/lat,u0=k*TAU/lon,u1=(k+1)*TAU/lon;
      quad(p(v1,u0),p(v1,u1),p(v0,u1),p(v0,u0),col,role);
    }
  }
  function rock(x,y,z,r,seed){
    const shade=tint([.49,.46,.40],seed,.13);
    ellipsoid([x,y+r*.36,z],r*(.76+.5*hash(seed+1)),r*(.47+.25*hash(seed+2)),r*(.75+.40*hash(seed+3)),shade,5,8);
    if(hash(seed*2)>.74)ellipsoid([x-r*.28,y+r*.58,z+.11*r],r*.49,r*.26,r*.55,[.39,.47,.31],4,7,1);
  }
  function conifer(x,z,h,seed){
    const y=ground(x,z);beam([x,y,z],[x,y+h*.98,z],h*.065,[.37,.27,.19],6);
    for(let j=0;j<5;j++){const r=h*(.18-j*.028),cy=y+h*(.33+j*.14);
      for(let k=0;k<7;k++){const a=k*TAU/7,rp=[x+Math.cos(a)*r,cy,z+Math.sin(a)*r],rn=[x+Math.cos(a+TAU/7)*r,cy,z+Math.sin(a+TAU/7)*r];triangle(rp,rn,[x,cy+h*.25,z],tint([.19,.33,.25],seed+j+k,.07),1);}
    }
  }
  // Landscape is genuine sculpted depth, not a screen-aligned photograph or skybox.
  const NX=86,NZ=63,minX=-25,maxX=26,minZ=-21,maxZ=16;
  for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){
    const x=minX+(maxX-minX)*i/NX,z=minZ+(maxZ-minZ)*j/NZ;
    const dx=(maxX-minX)/NX,dz=(maxZ-minZ)/NZ;
    // Low-frequency terrain color continuity: avoid per-cell randomized checkerboards.
    // Keep the exact sculpted mesh, positions, normals and E1-E4 material ownership.
    const meadowWave=.60*Math.sin(x*.31+z*.13)+.40*Math.sin(x*.47-z*.16);
    const col=[.34+.07*meadowWave,.46+.06*meadowWave,.25+.04*meadowWave];
    quad([x,ground(x,z),z],[x,ground(x,z+dz),z+dz],[x+dx,ground(x+dx,z+dz),z+dz],[x+dx,ground(x+dx,z),z],col,1);
  }
  // The valley continues behind the near-field terrace, with no transparent
  // void between terrain and mountains. These are real undulating hill cells.
  for(let j=0;j<40;j++)for(let i=0;i<65;i++){
    const z=-83+j*62/40,x=-71+i*142/65,dx=142/65,dz=62/40;
    const h=(xx,zz)=>{const t=clamp((-zz-21)/62,0,1);return (1-t)*ground(xx,-21)+t*(2.1+.65*Math.sin(xx*.16+zz*.13)*Math.cos(zz*.09));};
    // The far valley is continuous rather than recurring one-row color stripes.
    const valleyWave=.60*Math.sin(x*.09+z*.10)+.40*Math.cos(x*.13-z*.07);
    const c=[.35+.04*valleyWave,.47+.035*valleyWave,.29+.025*valleyWave];
    quad([x,h(x,z),z],[x,h(x,z+dz),z+dz],[x+dx,h(x+dx,z+dz),z+dz],[x+dx,h(x+dx,z),z],c);
  }
  // Atmospheric, physically separated mountain strata and luminous snow ridges.
  function ridge(z,peaks,base,width,col,snow){
    const count=peaks.length-1;
    for(let i=0;i<count;i++){
      const x0=-66+i*132/count,x1=-66+(i+1)*132/count;
      const a=[x0,base,z],b=[x1,base,z],u=[x0,peaks[i],z],v=[x1,peaks[i+1],z];
      quad(a,b,v,u,tint(col,i+z*.2,.025));
      const h0=Math.max(base,peaks[i]-width),h1=Math.max(base,peaks[i+1]-width);
      quad([x0,h0,z+.06],[x1,h1,z+.06],v,u,tint(snow,i+17,.035));
      // Add a real facet offset toward the viewer for dimensional rock shading.
      if(i%2===0)triangle([x0,base,z+1.1],[x1,base,z+.6],[x1,peaks[i+1],z],tint(col,i*17,.09));
    }
  }
  ridge(-133,[6,7,6,8,11,9,11,15,12,18,15,12,13,10,12,8,7],2,2,[.40,.47,.54],[.83,.84,.81]);
  ridge(-108,[4,5,5,7,9,8,9,11,10,12,10,11,8,7,9,6,5],1.8,2,[.35,.45,.46],[.65,.73,.72]);
  ridge(-85,[3,4,4,5,6,7,6,8,7,8,7,6,7,6,5,4,3],2.0,1.8,[.32,.43,.33],[.49,.56,.46]);
  // Real hill terraces, alternating lines of vines and orchard beyond the water.
  for(let row=0;row<11;row++){
    const z=-18+row*.9;
    for(let k=0;k<39;k++){
      const x=-23+k*.52+(row%2)*.28;if(x>2&&x<7)continue;
      const y=ground(x,z);const h=.14+.06*hash(row*12+k);
      beam([x,y,z],[x,y+h,z],.025,hash(k)> .4?[.36,.51,.25]:[.45,.58,.29],4,1);
    }
  }
  for(let i=0;i<27;i++){const x=-20+i*1.5;conifer(x,-24-(i%3)*1.1,.75+hash(i)*2,i*31);}
  // Tiny hilltop architecture is actual 3D tower geometry and curved viaduct spans.
  const castleX=22,castleZ=-77,castleY=6.0;
  box(castleX,castleY,castleZ,10,1.4,3,[.70,.66,.54]);
  for(let i=0;i<5;i++){
    const x=castleX-4+i*2;
    box(x,castleY+2.6,castleZ,1.3,4.4,1.25,tint([.81,.73,.61],i,.055));
    box(x,castleY+5.1,castleZ,1.6,.3,1.6,[.65,.59,.50]);
    ellipsoid([x,castleY+5.7,castleZ],.70,.95,.70,[.52,.58,.54],4,7);
  }
  box(castleX,castleY+1.6,castleZ-1.65,7,2.7,.9,[.77,.72,.62]);
  for(let i=0;i<4;i++){
    const x=castleX-6+i*4;
    for(const p of [0,1])beam([x,-.5,castleZ+3+p*.9],[x,castleY,castleZ+3+p*.9],.17,[.62,.60,.50],6);
    beam([x,castleY,castleZ+3],[x+3.5,castleY,castleZ+3],.16,[.75,.69,.60],6);
  }
  // Cloud strata occupy distant spatial depth, with pink crests at golden hour.
  for(let j=0;j<8;j++){
    const cx=-28+j*9.5,cz=-71+hash(j+55)*5,cy=23+hash(j*11)*7;
    for(let k=0;k<3;k++)ellipsoid([cx+k*2.4,cy+.3*k,cz],3.5, .47+.15*k,1.15,
      k%2?[.85,.73,.68]:[.84,.78,.72],4,8);
  }
  // Layered stream: genuinely descending surfaces, cut banks and rock-backed falls.
  for(let i=0;i<132;i++){
    const x=-24+i*50/132,n=-24+(i+1)*50/132;
    const p=(xx,side,yOffset=0)=>[xx,waterLevel(xx)+yOffset,riverAt(xx)+side*(1.02+.24*Math.sin(xx*.41))];
    quad(p(x,-1),p(x,1),p(n,1),p(n,-1),tint(pal.water,i*.19,.018),2);
    if(i%2===0){const zz=riverAt(x)+.34*Math.sin(i*1.35),y=waterLevel(x)+.013;
      beam([x,y,zz],[x+.12,y+.005,zz+.11],.011,[.76,.81,.72],4,2);}
    if(i%9===0){for(const side of [-1,1])rock(x,ground(x,riverAt(x)+side*1.55),riverAt(x)+side*1.55,.28+hash(i*5)*.42,i*19);}
  }
  for(const [cx,fall] of [[-3.1,.25],[-8.7,.26]]){
    const zc=riverAt(cx),width=1.18;
    for(let i=0;i<25;i++){
      const z=zc-width+i*2*width/25,z1=zc-width+(i+1)*2*width/25;
      const hi=waterLevel(cx+.19),lo=waterLevel(cx-.21),col=i%3===0?[.83,.88,.81]:[.68,.81,.79];
      quad([cx,lo-.07,z],[cx,hi+.08,z],[cx,hi+.08,z1],[cx,lo-.07,z1],col,2);
      if(i%3===0)ellipsoid([cx-.20,lo,z],.26,.034,.14,[.87,.91,.84],3,6,2);
    }
  }
  // Flowering masonry bridge, built stone by stone around a genuine open arch.
  const BRIDGE_Z=-.88,bridgeX=pathAt(BRIDGE_Z);
  const bridgeStart=-4.30,bridgeEnd=2.65;
  for(let j=0;j<63;j++){
    const z=bridgeStart+(bridgeEnd-bridgeStart)*j/63,z1=bridgeStart+(bridgeEnd-bridgeStart)*(j+1)/63;
    const cy=pathHeight(z)-.16;
    const p=(zz,side,yoff=0)=>[pathAt(zz)+side*1.30,pathHeight(zz)+yoff,zz];
    quad(p(z,-1),p(z1,-1),p(z1,1),p(z,1),tint([.65,.59,.49],j*1.7,.07));
    for(const side of [-1,1]){
      const zmid=(z+z1)/2,x=pathAt(zmid)+side*1.35;
      if(j%3===0)box(x,cy-.38,zmid,.42,.72,.43,tint(pal.stone,j*1.1,.1));
    }
  }
  function archSegment(x0,zc,ybase,Rz,Ry,angle0,angle1,thick,col){
    const inner=a=>[zc+Rz*Math.cos(a),ybase+Ry*Math.sin(a)];
    const outer=a=>[zc+(Rz+thick)*Math.cos(a),ybase+(Ry+thick)*Math.sin(a)];
    const a=inner(angle0),b=inner(angle1),c=outer(angle1),d=outer(angle0),x1=x0+.44;
    const A=[x0,a[1],a[0]],B=[x0,b[1],b[0]],C=[x0,c[1],c[0]],D=[x0,d[1],d[0]];
    const E=[x1,a[1],a[0]],F=[x1,b[1],b[0]],G=[x1,c[1],c[0]],H=[x1,d[1],d[0]];
    quad(A,B,C,D,col);quad(H,G,F,E,col);
    quad(B,F,G,C,col);quad(D,C,G,H,col);quad(A,D,H,E,col);quad(E,F,B,A,col);
  }
  for(const side of [-1,1]){
    const x=bridgeX+side*1.25,ringX=x-.22;
    for(let j=0;j<19;j++){
      const a=j*Math.PI/19,b=(j+1)*Math.PI/19;
      archSegment(ringX,BRIDGE_Z,-.42,1.64,1.54,a,b,.42,tint([.59,.54,.46],j*2+side*31,.11));
    }
    for(const z of [BRIDGE_Z-2.12,BRIDGE_Z+2.12]){
      const cy=pathHeight(z);
      box(x,(cy-.40)/2,z,.58,Math.max(.80,cy+.35),.79,tint([.55,.52,.44],z*4+side,.07));
      for(let k=0;k<4;k++)box(x,cy+.24+k*.28,z,.65,.24,.76,tint(pal.stone,z*19+k,.07));
    }
    // Ornate stone parapet, pier caps and a planted vine rail.
    for(let k=0;k<24;k++){
      const z=bridgeStart+(bridgeEnd-bridgeStart)*(k+.5)/24;
      const x0=pathAt(z)+side*1.42, top=pathHeight(z);
      box(x0,top+.19,z,.33,.40,(bridgeEnd-bridgeStart)/25,tint([.68,.63,.54],k+side*9,.055));
      if(k%4===0){box(x0,top+.53,z,.52,.24,.36,[.79,.72,.59]);
        ellipsoid([x0,top+.69,z],.19,.15,.19,[.54,.61,.32],4,7,1);}
    }
  }
  // Actual irregular individually bedded flagstones, not a smooth tan ribbon.
  for(let j=0;j<160;j++){
    const z=-19+j*35/160,z1=-19+(j+1)*35/160;
    const xm=pathAt((z+z1)/2), onBridge=(z>bridgeStart&&z<bridgeEnd);
    const left=xm-(onBridge?1.20:1.09),right=xm+(onBridge?1.20:1.09);
    const y=(onBridge?pathHeight((z+z1)/2):pathHeight((z+z1)/2))+.035;
    if(!onBridge){quad([left,y-.05,z],[left,y-.05,z1],[right,y-.05,z1],[right,y-.05,z],[.33,.36,.25]);}
    const segments=3;
    for(let k=0;k<segments;k++){
      const x0=mix(left,right,k/segments),x1=mix(left,right,(k+1)/segments);
      const jitter=(hash(j*41+k*5)-.5)*.12;
      const h=y+.012*hash(j+k);
      const zlo=z+.021+hash(k+j*13)*.018,zhi=z1-.024-hash(k+j*19)*.012;
      quad([x0+.035,h,zlo+jitter*.17],[x0+.025,h,zhi+jitter*.16],
           [x1-.037,h,zhi+jitter*.17],[x1-.033,h,zlo+jitter*.13],tint(pal.stone,j*7+k*13,.105));
    }
  }
  // Crooked wooden fence follows both garden edges, rooted in actual terrain.
  for(const side of [-1,1]){
    for(let j=0;j<29;j++){
      const z=-17+j*1.08;
      if(z>=bridgeStart-1.7&&z<=bridgeEnd+1.0)continue;
      const xx=pathAt(z)+side*2.15,yy=ground(xx,z),height=1.45+(j%4)*.06;
      beam([xx,yy,z],[xx+.05,yy+height,z],.105,tint(pal.wood,j+side*8,.07),7);
      if(j%2===0)ellipsoid([xx+.04,yy+height,z],.115,.075,.115,[.57,.42,.26],4,6);
      const next=z+1.08;
      if(next>=bridgeStart-1.7&&z<=bridgeEnd+1.0)continue;
      const xn=pathAt(next)+side*2.15,yn=ground(xn,next);
      for(const offset of [.52,1.10])beam([xx,yy+offset,z],[xn,yn+offset,next],.072,tint([.55,.39,.25],j*7,.06),6);
    }
  }
  // Orchard canopies with real radial branches, separate leaves, fruit and trunks.
  function tree(x,z,s,seed,blossom=false){
    const y=ground(x,z),trunkTop=y+2.8*s;
    beam([x,y,z],[x-.12*s,trunkTop,z+.13*s],.19*s,tint([.36,.25,.17],seed,.055),9);
    for(let k=0;k<7;k++){
      const a=k*TAU/7+.12,rad=(.9+.35*hash(seed+k))*s;
      beam([x-.10*s,trunkTop-.8*s,z],[x+Math.cos(a)*rad,trunkTop+.35*s,z+Math.sin(a)*rad],.064*s,[.37,.27,.18],5);
    }
    for(let k=0;k<12;k++){
      const ang=k*TAU/12+.15*hash(k+seed),reach=(.42+.8*hash(seed+k*9))*s;
      const cx=x+Math.cos(ang)*reach,cy=trunkTop+(.14+.54*hash(k*11+seed))*s,cz=z+Math.sin(ang)*reach;
      const leaf=blossom?(k%3?[.65,.39,.44]:[.77,.57,.62]):tint([.30,.43,.21],k*7+seed,.07);
      ellipsoid([cx,cy,cz],.76*s,.66*s,.77*s,leaf,5,8,1);
    }
    if(!blossom)for(let k=0;k<22;k++){
      const a=k*TAU/22,r=(.55+hash(k*27+seed)*1.15)*s;
      ellipsoid([x+Math.cos(a)*r,trunkTop-.05*s+hash(k*3+seed)*.70*s,z+Math.sin(a)*r],.11*s,.12*s,.105*s,
        k%3===0?[.83,.28,.18]:[.81,.49,.14],4,5,1);
    }
  }
  const orchards=[[-10,9,1.7,13,false],[-16,7,1.20,20,false],[-9,0,1.08,25,true],[-12,-7,.88,42,false],[-17,-13,.85,76,false],[-2,-15,1.1,45,true],[9,-10,1.10,31,false],[12,-4,1.22,87,false],[15,-12,.9,88,true],[17,6,1.05,78,false],[-20,-3,1.2,64,true]];
  for(const args of orchards)tree(...args);
  // Top-left frame is a real arching tree branch suspended above the garden.
  beam([-11,ground(-11,12),12],[-10,7.7,12],.46,[.34,.22,.14],10);
  beam([-10,7.5,12],[-6,9.0,7],.27,[.32,.23,.16],9);
  beam([-8,8.3,9.6],[-3,9.5,5.7],.11,[.34,.24,.14],7);
  for(let i=0;i<32;i++){
    const t=hash(i*4.1),x=-11+hash(i*18.6)*9,z=6+hash(i*7.1)*7;
    ellipsoid([x,7.0+hash(i*9.3)*2,z],.55+.5*t,.31+.23*t,.65+.4*t,tint(pal.leaf,i*13,.085),4,7,1);
    if(i%4===0)ellipsoid([x,6.5+hash(i*3)*2,z],.16,.19,.16,[.75,.33,.16],4,6,1);
  }
  // Broad wheat hills behind the right fence, with thousands of stalks and heads.
  for(let i=0;i<2150;i++){
    const x=6+hash(i*3.17)*19,z=-15.8+hash(i*7.13+8)*20;
    if(Math.abs(z-riverAt(x))<1.5||Math.abs(x-pathAt(z))<2.6)continue;
    const y=ground(x,z),h=.42+hash(i*5.7)*.53;
    const tip=[x+.045,y+h,z+.035];
    triangle([x-.026,y,z],[x+.032,y,z],[...tip],tint(pal.wheat,i*13,.085),1);
    if(i%3===0){beam(tip,[x+.07,y+h+.18,z+.05],.024,[.84,.66,.26],4,1);}
  }
  // Dense near flowers, lavender and sunflower patches preserve warm foreground richness.
  for(let i=0;i<480;i++){
    const x=-21+hash(i*11.73)*44,z=-6+hash(i*23.91+6)*22;
    if(Math.abs(z-riverAt(x))<2.0 || Math.abs(x-pathAt(z))<1.55)continue;
    const y=ground(x,z),h=.20+hash(i*2.3)*.55;
    beam([x,y,z],[x+.027,y+h,z],.012,[.29,.46,.23],4,1);
    const floral=i%5===0?[.82,.38,.43]:i%5===1?[.84,.62,.35]:i%5===2?[.75,.58,.72]:i%5===3?[.90,.71,.48]:[.91,.47,.61];
    for(let k=0;k<5;k++){const a=k*TAU/5;
      ellipsoid([x+.027+Math.cos(a)*.10,y+h,z+Math.sin(a)*.10],.077,.035,.064,floral,3,5,1);}
    ellipsoid([x+.027,y+h+.017,z],.052,.045,.052,[.71,.46,.20],3,5,1);
  }
  // Riverbank flowers, moss-covered stones and berrying shrubs.
  for(let i=0;i<95;i++){
    const x=-23+hash(i*3.7)*48,side=i%2?1:-1;
    const z=riverAt(x)+side*(1.45+hash(i*11)*.65),y=ground(x,z);
    if(i%3===0)rock(x,y,z,.28+hash(i*7)*.70,i*73);
    else ellipsoid([x,y+.25,z],.35,.34,.32,tint([.30,.44,.23],i*8,.06),5,7,1);
  }
  // Harvest baskets, independent 3D apples and grapes near stone path foreground.
  for(const [x,z] of [[-4.5,12],[-6.2,13.8]]){
    const y=ground(x,z);
    for(let j=0;j<10;j++){const a=j*TAU/10;
      beam([x+Math.cos(a)*.69,y,z+Math.sin(a)*.69],[x+Math.cos(a)*.82,y+.75,z+Math.sin(a)*.82],.055,[.48,.34,.20],5);}
    for(const hh of [.15,.72])for(let k=0;k<24;k++){
      const a=k*TAU/24,b=(k+1)*TAU/24;
      beam([x+Math.cos(a)*(.70+hh*.15),y+hh,z+Math.sin(a)*(.70+hh*.15)],
           [x+Math.cos(b)*(.70+hh*.15),y+hh,z+Math.sin(b)*(.70+hh*.15)],.045,[.55,.38,.22],5);
    }
    for(let k=0;k<13;k++){
      const a=k*TAU/13,rad=.2+.39*hash(k*5),cy=y+.8+.15*hash(k*17);
      ellipsoid([x+Math.cos(a)*rad,cy,z+Math.sin(a)*rad],.20,.18,.19,k%2?[.80,.26,.15]:[.82,.57,.20],5,7);
    }
  }
  // Perched blue songbird on right fence and far aerial flock.
  const bz=5.1,bx=pathAt(bz)+2.15,by=ground(bx,bz)+1.61;
  ellipsoid([bx,by,bz],.28,.17,.17,[.22,.45,.71],6,9);
  ellipsoid([bx-.19,by+.13,bz+.01],.14,.13,.13,[.28,.54,.77],5,8);
  ellipsoid([bx+.07,by+.02,bz+.14],.17,.085,.045,[.14,.33,.55],4,7);
  triangle([bx-.29,by+.13,bz],[bx-.46,by+.08,bz-.04],[bx-.28,by+.075,bz-.12],[.94,.66,.30]);
  ellipsoid([bx-.24,by+.15,bz+.105],.018,.019,.019,[.06,.09,.12],3,5);
  for(let i=0;i<7;i++){
    const x=-13+i*2.45,y=11+hash(i*13)*3,z=-21+hash(i*9)*4;
    beam([x,y,z],[x-.46,y+.17,z-.04],.035,[.27,.32,.32],5,3);
    beam([x,y,z],[x+.46,y+.17,z+.04],.035,[.27,.32,.32],5,3);
  }
  // Real distant sky-dome triangles, not an image, sprite, backdrop texture or
  // screenshot plane. Depth means these never obscure nearer scene geometry.
  ellipsoid([0,-18,-12],145,115,145,[.64,.74,.84],15,30,4);
  ellipsoid([-53,33,-94],3.6,3.6,3.6,[1.0,.86,.57],9,14,5);
  return {positions:new Float32Array(positions),normals:new Float32Array(normals),colors:new Float32Array(colors),roles:new Float32Array(roles),triangleCount:positions.length/9};
}
/**
 * Gen3426 V2 public world geometry -> Gen3442 first-party material batches.
 * Reuse already-authored scene topology; retain separate private A4 injection.
 * Only per-triangle RGB is discretized to 0.1 material levels. No image planes.
 */
function buildPastoral(){
  const world=buildWorld(), batches=new Map();
  for(let i=0;i<world.positions.length;i+=9){
    const role=world.roles[i/3],rgb=[world.colors[i],world.colors[i+1],world.colors[i+2]];
    const bins=rgb.map(v=>Math.round(clamp(v,0,1)*10));
    const key='v2_'+role+'_'+bins.join('_');
    let b=batches.get(key);
    if(!b){b={p:[],n:[],i:[],color:bins.map(x=>x/10).concat(1),role};batches.set(key,b);}
    const start=b.p.length/3;
    for(let j=0;j<9;j++){b.p.push(world.positions[i+j]);b.n.push(world.normals[i+j]);}
    b.i.push(start,start+1,start+2);
  }
  return batches;
}

function typed(v,Type,label,max=4000000){
  if(!(v instanceof Type)||v.length===0||v.length>max)throw new TypeError(label+'_INVALID');
  if(Type===Float32Array)for(const n of v)if(!finite(n))throw new TypeError(label+'_NONFINITE');
  return v;
}
function bounds(positions){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<positions.length;i+=3)for(let k=0;k<3;k++){
    lo[k]=Math.min(lo[k],positions[i+k]);hi[k]=Math.max(hi[k],positions[i+k]);
  }
  const center=lo.map((v,i)=>(v+hi[i])/2);
  let radius=0;
  for(let i=0;i<positions.length;i+=3)radius=Math.max(radius,Math.hypot(positions[i]-center[0],positions[i+1]-center[1],positions[i+2]-center[2]));
  return {center,radius:radius+.01,lo,hi};
}
function createPrivateRabbit(device,library,scene,data){
  if(!data||data.schema!=='PRIVATE_A4_M13_17_FRAME_BINDING_V1')throw Error('PRIVATE_RABBIT_CONTRACT_REQUIRED');
  if(!Array.isArray(data.frames)||data.frames.length!==17||!Array.isArray(data.normalFrames)||data.normalFrames.length!==17)
    throw Error('PRIVATE_A4_EXACT_17_FRAMES_REQUIRED');
  const p=typed(data.frames[0],Float32Array,'A4_POSITIONS'),n=typed(data.normalFrames[0],Float32Array,'A4_NORMALS');
  const vertexCount=p.length/3;
  if(!Number.isInteger(vertexCount)||vertexCount<3||n.length!==p.length)throw Error('PRIVATE_A4_TOPOLOGY_INVALID');
  const uv=typed(data.uvs,Float32Array,'A4_UV'),indices=typed(data.indices,Uint16Array,'A4_INDICES');
  if(uv.length!==vertexCount*2||indices.length%3)throw Error('PRIVATE_A4_ATTRIBUTE_COUNTS_INVALID');
  if([...indices].some(v=>v>=vertexCount))throw Error('PRIVATE_A4_INDEX_OUT_OF_RANGE');
  for(let i=0;i<17;i++){
    if(typed(data.frames[i],Float32Array,'A4_FRAME').length!==p.length||
      typed(data.normalFrames[i],Float32Array,'A4_NORMAL_FRAME').length!==n.length)throw Error('PRIVATE_A4_FRAME_TOPOLOGY_DRIFT');
  }
  const atlas=data.coatAtlas;
  if(!atlas||!Number.isSafeInteger(atlas.width)||!Number.isSafeInteger(atlas.height)||atlas.width<1||atlas.height<1)
    throw Error('PRIVATE_A4_COAT_REQUIRED');
  typed(atlas.pixels,Uint8Array,'A4_COAT_RGBA8',16000000);
  if(atlas.pixels.length!==atlas.width*atlas.height*4)throw Error('PRIVATE_A4_COAT_BYTES_INVALID');
  // Memory-only injection: no private URL, fetch, file upload, logging or persistence.
  const texture=library.createTexture2D({width:atlas.width,height:atlas.height,pixels:atlas.pixels,filter:'LINEAR'});
  const material=library.createMaterial({kind:'TEXTURED',texture,baseColor:[1,1,1,1]});
  const mesh=device.createMesh({vertexCount,indices,attributes:[
    {name:'aPosition',size:3,data:p,dynamic:true},
    {name:'aNormal',size:3,data:n,dynamic:true},
    {name:'aUV',size:2,data:uv}
  ]});
  const range=bounds(p),height=range.hi[1]-range.lo[1];
  if(height<.01||height>1000)throw Error('PRIVATE_A4_HEIGHT_INVALID');
  const s=2.15/height,footX=pathAt(7.6)+2.9,footZ=7.6,footY=ground(footX,footZ);
  const node=scene.createNode({position:[footX-range.center[0]*s,footY-range.lo[1]*s,footZ-range.center[2]*s],scale:[s,s,s]});
  const initial=library.makeDrawBinding(material,{modelMatrix:ID,modelViewProjection:ID});
  scene.setRenderable(node,{mesh,program:initial.program,bounds:{center:range.center,radius:range.radius},cull:'NONE'});
  function frame(i){const k=clamp(Math.round(i),0,16);device.updateMeshAttribute(mesh,'aPosition',data.frames[k]);device.updateMeshAttribute(mesh,'aNormal',data.normalFrames[k]);}
  return {material,mesh,node,frame,descriptor:'PRIVATE_IN_MEMORY_A4_ONLY_UNVERIFIED_ART'};
}
// OWNER-PRIVATE V4b POST-SOURCE EXPERIMENT ONLY. Original 17-frame adapter is unchanged.
// Exact 49-frame M1.3 body, coat and historical v2-eye-derived bilateral review
// data are supplied in RAM and never inserted into the public repository.
function privateV4EyeShaders(backend){
  const two=backend==='WEBGL2',head=two?'#version 300 es\n':'',a=two?'in':'attribute',vary=two?'out':'varying',inside=two?'in':'varying',out=two?'out vec4 outColor;':'',write=two?'outColor':'gl_FragColor';
  return {vertexSource:head+a+' vec3 aPosition;'+a+' vec3 aNormal;'+a+' vec3 aColor;'+a+' float aFade;uniform mat4 uMVP;'+vary+' vec3 vNormal;'+vary+' vec3 vColor;'+vary+' float vFade;void main(){vNormal=aNormal;vColor=aColor;vFade=aFade;gl_Position=uMVP*vec4(aPosition,1.0);}',
    fragmentSource:head+'precision mediump float;'+inside+' vec3 vNormal;'+inside+' vec3 vColor;'+inside+' float vFade;'+out+'void main(){vec3 N=normalize(vNormal);vec3 L=normalize(vec3(-.35,.9,.65));float diff=.65+.35*max(dot(N,L),0.0);float spec=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.0),22.0);'+write+'=vec4(vColor*diff+vec3(spec*vFade),1.0);}'};
}
function createPrivateM1349(device,library,scene,data,directEyes){
  const schema='PRIVATE_A4_M13_V9_180_FRAME_C1_SINGLE_REPAIR';
  if(!data||data.schema!==schema)throw Error('PRIVATE_M13_V5_SCHEMA_REQUIRED');
  const N=180,V=1409,E=7584,each=V*3,eacheye=E*3;
  const assertTyped=(x,T,count,tag)=>{
    if(!(x instanceof T)||x.length!==count)throw Error('PRIVATE_M13_V5_'+tag+'_INVALID');
    if(T===Float32Array && Array.from(x).some(v=>!Number.isFinite(v)))throw Error('PRIVATE_M13_V5_'+tag+'_NONFINITE');
  };
  for(const [name,count] of [['bodyPositions',N*each],['bodyNormals',N*each],['eyePositions',N*eacheye],['eyeNormals',N*eacheye],['eyeColors',eacheye],['eyeFade',E],['uvs',V*2]])
    assertTyped(data[name],Float32Array,count,name);
  assertTyped(data.indices,Uint16Array,2264*3,'indices');
  if(Array.from(data.indices).some(x=>x>=V))throw Error('PRIVATE_M13_V5_INDEX_RANGE');
  assertTyped(data.atlas,Uint8Array,256*256*4,'atlas');
  const coat=library.createTexture2D({width:256,height:256,pixels:data.atlas,filter:'LINEAR'});
  const material=library.createMaterial({kind:'TEXTURED',texture:coat,baseColor:[1,1,1,1]});
  assertTyped(data.stanceTransforms,Float32Array,N*7,'stanceTransforms');

  const SHADOW_V=243, SHADOW_IDX=420*3;
  assertTyped(data.shadowPositions,Float32Array,N*SHADOW_V*3,'shadowPositions');
  assertTyped(data.shadowOpacity,Float32Array,N*SHADOW_V,'shadowOpacity');
  assertTyped(data.shadowIndices,Uint16Array,SHADOW_IDX,'shadowIndices');
  if(Array.from(data.shadowIndices).some(v=>v>=SHADOW_V))throw Error('PRIVATE_M13_V6_SHADOW_INDEX_OUT_OF_RANGE');
  if(Array.from(data.shadowOpacity).some(v=>v<0||v>.220001))throw Error('PRIVATE_M13_V6_SHADOW_OPACITY_RANGE');
  const p=data.bodyPositions.subarray(0,each),n=data.bodyNormals.subarray(0,each);
  const bodyMesh=device.createMesh({vertexCount:V,indices:data.indices,attributes:[
    {name:'aPosition',size:3,data:p,dynamic:true},
    {name:'aNormal',size:3,data:n,dynamic:true},
    {name:'aUV',size:2,data:data.uvs}
  ]});
  const range=bounds(p),height=range.hi[1]-range.lo[1];
  if(height<.05||height>3)throw Error('PRIVATE_M13_V5_BODY_EXTENT_INVALID');
  const scale=2.15/height,footX=pathAt(7.6)+5.2,footZ=7.6,footY=ground(footX,footZ);
  // Camera-aligned *fixed* world orientation: local return -X projects
  // screen-left at unchanged Gen3442 camera yaw .54. The rabbit's authored
  // dynamic body yaw and source-to-source forward-to-left trajectory are retained.
  const yaw=.54,rotation=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)];
  const node=scene.createNode({position:[footX-range.center[0]*scale,footY-range.lo[1]*scale,footZ-range.center[2]*scale],rotation,scale:[scale,scale,scale]});
  const initial=library.makeDrawBinding(material,{modelMatrix:ID,modelViewProjection:ID,cameraPosition:[16.1,7.5,22.3]});
  scene.setRenderable(node,{mesh:bodyMesh,program:initial.program,pass:'OPAQUE',cull:'NONE',bounds:{center:range.center,radius:range.radius+3}});
  const eyeP=data.eyePositions.subarray(0,eacheye),eyeN=data.eyeNormals.subarray(0,eacheye),eyeProgram=device.createProgram(privateV4EyeShaders(device.backend));
  const eyeMesh=device.createMesh({vertexCount:E,attributes:[
    {name:'aPosition',size:3,data:eyeP,dynamic:true},
    {name:'aNormal',size:3,data:eyeN,dynamic:true},
    {name:'aColor',size:3,data:data.eyeColors},
    {name:'aFade',size:1,data:data.eyeFade}
  ]});
  const eyeNode=scene.createNode({parent:node});
  scene.setRenderable(eyeNode,{mesh:eyeMesh,program:eyeProgram,pass:'OPAQUE',cull:'NONE',bounds:{center:range.center,radius:range.radius+3}});
  directEyes.set(eyeMesh,eyeProgram);

  const shadowProgram=device.createProgram(privateV6PawShadowShaders(device.backend));
  const shadowMesh=device.createMesh({vertexCount:SHADOW_V,indices:data.shadowIndices,attributes:[
    {name:'aPosition',size:3,data:data.shadowPositions.subarray(0,SHADOW_V*3),dynamic:true},
    {name:'aOpacity',size:1,data:data.shadowOpacity.subarray(0,SHADOW_V),dynamic:true}
  ]});
  const shadowNode=scene.createNode();
  // This node is NOT parented to the rabbit: each world-space contact contour
  // explicitly follows the exact same triangulated terrain as the held scene.
  scene.setRenderable(shadowNode,{mesh:shadowMesh,program:shadowProgram,pass:'TRANSPARENT',cull:'NONE',bounds:{center:[7.8,0,7.4],radius:7}});
  directEyes.set(shadowMesh,shadowProgram);

  function frame(i){
    if(!Number.isInteger(i)||i<0||i>=N)throw Error('PRIVATE_M13_V5_FRAME_RANGE');
    const bp=data.bodyPositions.subarray(i*each,(i+1)*each),bn=data.bodyNormals.subarray(i*each,(i+1)*each),
      ep=data.eyePositions.subarray(i*eacheye,(i+1)*eacheye),en=data.eyeNormals.subarray(i*eacheye,(i+1)*eacheye);
    device.updateMeshAttribute(bodyMesh,'aPosition',bp);
    device.updateMeshAttribute(bodyMesh,'aNormal',bn);
    device.updateMeshAttribute(eyeMesh,'aPosition',ep);
    device.updateMeshAttribute(eyeMesh,'aNormal',en);

    device.updateMeshAttribute(shadowMesh,'aPosition',data.shadowPositions.subarray(i*SHADOW_V*3,(i+1)*SHADOW_V*3));
    device.updateMeshAttribute(shadowMesh,'aOpacity',data.shadowOpacity.subarray(i*SHADOW_V,(i+1)*SHADOW_V));

    // Original E3 native scene and all authored source/body/eye vertices are
    // unchanged. A separately computed terrain support-plane transform moves
    // the entire articulated assembly rigidly, including the parented eyes.
    const st=data.stanceTransforms.subarray(i*7,i*7+7);
    scene.setTransform(node,{position:[st[0],st[1],st[2]],rotation:[st[3],st[4],st[5],st[6]]});
  }
  frame(0);
  return {mesh:bodyMesh,material,node,eyeNode,eyeMesh,shadowNode,shadowMesh,frame,frameCount:N,
    scale,worldAnchor:[footX,footY,footZ],orientationYaw:yaw,
    eyeSource:'exact historical eye-only V2 + mirror-derived second candidate',artisticStatus:'HOLD'};
}


// V9 owner-private C1 one-repair trial only. Artistic/heuristic contact cue; NOT a real shadow map or pressure measurement.
function privateV6PawShadowShaders(backend){
 const two=backend==='WEBGL2',head=two?'#version 300 es\n':'',a=two?'in':'attribute',vary=two?'out':'varying',inside=two?'in':'varying',out=two?'out vec4 outColor;':'',write=two?'outColor':'gl_FragColor';
 return {vertexSource:head+a+' vec3 aPosition;'+a+' float aOpacity;uniform mat4 uMVP;'+vary+' float vOpacity;void main(){vOpacity=aOpacity;gl_Position=uMVP*vec4(aPosition,1.0);}',
 fragmentSource:head+'precision mediump float;'+inside+' float vOpacity;'+out+'void main(){'+write+'=vec4(.13,.115,.085,clamp(vOpacity,0.0,.22));}'};
}
// Gen3502 candidate A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1; frozen body, coat and inherited Harvest placement.
// Local rigid-bind cache for the exact engine skinning equation. Original constructor retains input validation.
function createHarvestCachedSkin(skeleton, spec){
 const validated=createSkinnedMesh(skeleton,spec), bind=skeleton.samplePose(), index=new Map(bind.joints.map((j,i)=>[j.id,i]));
 const rotate=(q,p)=>{const [x,y,z,w]=q,tx=2*(y*p[2]-z*p[1]),ty=2*(z*p[0]-x*p[2]),tz=2*(x*p[1]-y*p[0]);return [p[0]+w*tx+(y*tz-z*ty),p[1]+w*ty+(z*tx-x*tz),p[2]+w*tz+(x*ty-y*tx)];};
 const cached=validated.bindVertices.map((v,i)=>spec.influences[i].map(({joint,weight})=>{const j=index.get(joint),b=bind.joints[j].world,q=b.rotation;return {j,weight,local:rotate([-q[0],-q[1],-q[2],q[3]],v.map((x,k)=>x-b.position[k]))};}));
 function deform(pose){
  if(!pose||!Array.isArray(pose.joints)||pose.joints.length!==bind.joints.length||pose.joints.some((j,i)=>j.id!==bind.joints[i].id))throw new TypeError('POSE_SKELETON_MISMATCH');
  const world=pose.joints.map(j=>j.world);
  return Object.freeze(cached.map(items=>{const out=[0,0,0];for(const {j,weight,local} of items){const w=world[j],r=rotate(w.rotation,local);for(let k=0;k<3;k++)out[k]+=(r[k]+w.position[k])*weight;}return Object.freeze(out);}));
 }
 return Object.freeze({vertexCount:validated.vertexCount,deform,bindVertices:validated.bindVertices});
}
// Gen3505: zero-slope pulses over true stationary intervals only; no new gait or pose solve.
function livingRestSignals(t){
 const p=(a,b)=>t>a&&t<b?Math.sin(Math.PI*(t-a)/(b-a))**2:0;
 const twitch=(a,b)=>p(a,b)*Math.sin(2*Math.PI*3.4*(t-a))**2;
 return [p(.12,1.58)+p(1.58,3.02)+p(3.02,4.48)+p(7.25,8.77)+p(8.77,10.29)+p(10.29,11.81)+p(11.81,13.54)+p(28.25,29.48)+p(29.48,30.7),
 twitch(.45,1.24)+twitch(2.71,3.57)+twitch(7.8,8.62)+twitch(10.1,11.04)+twitch(12.12,12.87)+twitch(28.72,29.65),
 p(1.35,2.25)+.55*p(3.64,4.16)+p(8.82,9.72)+.7*p(11.65,12.37)+.7*p(29.65,30.35),
 -.75*p(.65,1.15)+p(2.6,3.38)-.8*p(7.7,8.38)+p(10.8,11.65)+.8*p(28.48,29.24)];
}
function livingRestBasis(x,y,z){
 const S=(a,b,v)=>{const q=Math.max(0,Math.min(1,(v-a)/(b-a)));return q*q*(3-2*q);},ax=Math.abs(x);
 const breath=S(.55,.88,y)*(1-S(1.16,1.42,y))*S(-.90,-.55,z)*(1-S(.37,.68,z))*S(.16,.38,ax);
 const nose=(1-S(.055,.14,ax))*S(1.33,1.43,y)*(1-S(1.48,1.58,y))*S(1.17,1.30,z);
 const ear=S(1.70,1.91,y)*Math.max(0,y-1.70)*S(.08,.18,ax);
 return [x*.065*breath,.028*breath,0,0,.030*nose,.012*nose,x<0?-.12*ear:0,0,x<0?.24*ear:0,x>0?.12*ear:0,0,x>0?.24*ear:0];
}
function makeLivingRest(body){
 const active=[];for(let i=0;i<body.positions.length/3;i++){const d=livingRestBasis(...body.positions.slice(i*3,i*3+3));if(d.some(Boolean))active.push({i,d});}
 return {active,apply(base,signals){if(!signals.some(Boolean))return base;const p=base.p.slice(),c=Math.cos(base.body.yaw);for(const {i,d} of active){const q=p[i],dx=d[0]*signals[0]+d[3]*signals[1]+d[6]*signals[2]+d[9]*signals[3],dy=d[1]*signals[0]+d[4]*signals[1]+d[7]*signals[2]+d[10]*signals[3],dz=d[2]*signals[0]+d[5]*signals[1]+d[8]*signals[2]+d[11]*signals[3];p[i]=[q[0]+c*dx,q[1]+dy,q[2]+c*dz];}return {...base,p};}};
}
function compileP4Program(device){
  const two=device.backend==='WEBGL2',head=two?'#version 300 es\n':'',a=two?'in':'attribute',v=two?'out':'varying',f=two?'in':'varying',out=two?'out vec4 outColor;':'',write=two?'outColor':'gl_FragColor',tex=two?'texture':'texture2D';
  // Existing E4 texture/light resources; private combined Lambert draw binding.
  return device.createProgram({vertexSource:head+`${a} float aNormal;${a} vec2 aUV;${a} vec3 aRest;${a} float aAO;${a} vec4 aJoints;${a} vec4 aWeights;uniform mat4 uSkin[22];uniform mat4 uMVP;uniform vec4 uLiving;uniform float uLivingYaw;${v} vec3 n;${v} vec2 uv;${v} vec3 rest;${v} float ao;vec3 octDecode(float q){float y=floor(q/4096.);float x=q-y*4096.;vec2 f=vec2(x,y)*(2./4095.)-1.;vec3 v=vec3(f,1.-abs(f.x)-abs(f.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}void main(){n=octDecode(aNormal);uv=aUV;rest=aRest;ao=aAO;vec4 r=vec4(aRest,1.);vec3 p=(uSkin[int(aJoints.x)]*r).xyz*aWeights.x;p+=(uSkin[int(aJoints.y)]*r).xyz*aWeights.y;p+=(uSkin[int(aJoints.z)]*r).xyz*aWeights.z;p+=(uSkin[int(aJoints.w)]*r).xyz*aWeights.w;float ax=abs(aRest.x),y=aRest.y,z=aRest.z;float b=smoothstep(.55,.88,y)*(1.-smoothstep(1.16,1.42,y))*smoothstep(-.90,-.55,z)*(1.-smoothstep(.37,.68,z))*smoothstep(.16,.38,ax);float nose=(1.-smoothstep(.055,.14,ax))*smoothstep(1.33,1.43,y)*(1.-smoothstep(1.48,1.58,y))*smoothstep(1.17,1.30,z);float ear=smoothstep(1.70,1.91,y)*max(0.,y-1.70)*smoothstep(.08,.18,ax);float e=aRest.x<0.?uLiving.z:uLiving.w;float dx=aRest.x*.065*b*uLiving.x+sign(aRest.x)*.12*ear*e;float dy=.028*b*uLiving.x+.030*nose*uLiving.y;float dz=.012*nose*uLiving.y+.24*ear*e;p+=vec3(uLivingYaw*dz,dy,-uLivingYaw*dx);gl_Position=uMVP*vec4(p,1.);}`,fragmentSource:head+`precision highp float;${f} vec3 n;${f} vec2 uv;${f} vec3 rest;${f} float ao;uniform float uSurface;uniform sampler2D uTexture;uniform vec3 uLightDirection;uniform vec3 uLightColor;uniform float uAmbient;uniform float uIntensity;${out}float g(float x){return exp(-x*x);}void main(){vec4 c=${tex}(uTexture,uv);vec3 N=normalize(n);float lambert=max(dot(N,uLightDirection),0.);float sky=clamp(N.y*.5+.5,0.,1.);vec3 fill=mix(vec3(.125,.145,.070),vec3(.150,.176,.195),sky);float bounce=max(dot(N,normalize(vec3(.55,.23,.60))),0.);vec3 indirect=vec3(uAmbient)+fill+vec3(.97,.94,.72)*(.15*bounce);vec3 light=clamp(indirect*pow(clamp(ao,0.,1.),1.45)+uLightColor*(uIntensity*lambert),0.,1.12);float ax=abs(rest.x);float shade=1.;vec3 V=normalize(vec3(.39,.20,.90));vec3 H=normalize(uLightDirection+V);float glint=0.;if(uSurface<.5){float side=smoothstep(.16,.38,ax);float fold=side*g((rest.y-.43-.32*(rest.z+.48))/.11)*g((rest.z+.38)/.30);float inner=(1.-smoothstep(.12,.32,ax))*g((rest.y-.34)/.22)*(g((rest.z-.42)/.26)+g((rest.z+.48)/.29));float throat=(1.-smoothstep(.12,.32,ax))*g((rest.y-1.12)/.20)*g((rest.z-.60)/.27);float under=(1.-smoothstep(.10,.39,ax))*g((rest.y-.60)/.24)*g((rest.z+.14)/.65);float shoulder=side*g((rest.y-.68)/.18)*g((rest.z-.21)/.19);float oc=clamp(.90*fold+.74*inner+.62*throat+.40*under+.48*shoulder,0.,1.);float haunch=side*g((rest.y-.79)/.36)*g((rest.z+.54)/.39);float scapula=side*g((rest.y-.99)/.28)*g((rest.z-.24)/.24);float neckFold=side*g((rest.y-1.13)/.23)*g((rest.z-.53)/.15);float flankCrease=side*g((rest.y-.63-.20*(rest.z+.34))/.14)*g((rest.z+.02)/.25);float innerEar=g((rest.y-2.01)/.26)*g((abs(rest.x)-(.22+.10*clamp((rest.y-1.76)/.46,0.,1.)))/.07)*smoothstep(.03,.10,rest.z-(.65-.34*clamp((rest.y-1.76)/.46,0.,1.)));float facial=side*g((rest.y-1.37)/.17)*g((rest.z-.91)/.19);float region=clamp(.74*oc+.25*neckFold+.27*flankCrease+.16*innerEar,0.,1.);shade=1.-.57*region;shade+=.16*haunch*(.30+.70*lambert)+.12*scapula*(.30+.70*lambert)+.09*facial;float bodyFlow=smoothstep(.45,.90,rest.y)*(1.-smoothstep(1.42,1.65,rest.y));float earFlow=smoothstep(1.64,1.92,rest.y);float crossFlow=mix(rest.y+.30*rest.z,rest.x+.23*rest.z,earFlow);float alongFlow=mix(rest.z,rest.y,earFlow);float warp=sin(alongFlow*19.+rest.x*9.)*.75+sin(alongFlow*37.+rest.y*13.)*.30;float hair=sin(crossFlow*119.+warp)*sin((rest.x+rest.y*.26)*91.+sin(alongFlow*23.)*.7);float locks=sin(crossFlow*63.+warp*2.1+sin(rest.x*31.+rest.z*11.))*sin(alongFlow*29.+rest.x*24.);float grain=sin(crossFlow*197.+warp)*sin(alongFlow*46.+rest.x*31.);float fine=clamp(.52*hair+.35*locks+.13*grain,-1.,1.);float coatMask=1.-smoothstep(1.12,1.25,rest.z);shade*=1.+coatMask*(.12*fine+.018*locks);shade+=coatMask*(.035*bodyFlow*haunch+.035*facial);float scatter=pow(1.-max(dot(N,V),0.),2.)*(.25+.75*lambert);float softSpec=pow(max(dot(N,H),0.),9.);glint=.16*(.25*softSpec+.75*scatter)*(.86+.14*hair);}else if(uSurface<1.5){glint=0.18*pow(max(dot(N,H),0.),32.);}else{glint=.035*pow(max(dot(N,H),0.),12.);}${write}=vec4(clamp(c.rgb*light*shade+vec3(1.,.86,.64)*glint,0.,1.),c.a);}`});
}
function createFirstPartyAttachment(args){
  const {device}=args,gl=device.gl;
  const precision=gl.getShaderPrecisionFormat(gl.VERTEX_SHADER,gl.HIGH_FLOAT);
  let reason=null;
  if(!precision||precision.precision<23||precision.rangeMax<24)reason='VERTEX_PRECISION';
  else if(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<94)reason='VERTEX_UNIFORM_CAPACITY';
  else if(gl.getParameter(gl.MAX_VERTEX_ATTRIBS)<6)reason='VERTEX_ATTRIBUTE_CAPACITY';
  let program;
  if(!reason){try{program=compileP4Program(device);}catch(error){
    if(gl.isContextLost()||!/^((SHADER_COMPILE_FAILED)|(PROGRAM_LINK_FAILED)):/ .test(String(error?.message)))throw error;
    reason='P4_SHADER_REJECTED';
  }}
  const result=reason?createFirstPartyAttachmentCPU(args):createFirstPartyAttachmentGPU({...args,program});
  return {...result,implementation:reason?'P3s':'P4',fallbackReason:reason};
}

function createFirstPartyAttachmentGPU({device,library,scene,mod,ground,shadowShaders,directPrograms,placement,program}){
  const {orient,buildRabbit,makeRabbitRig,continuousInfluences,buildGaitBind,makeSoleAdapter,makeCycle,buildOcularGlobe,buildRabbitVibrissae,buildSurfaceAtlas,bodyPigment,eyePigment,vibrissaPigment}=mod;
  const body=orient(buildRabbit()),orig=makeRabbitRig(body,createSkeleton,createHarvestCachedSkin),o={...orig,influences:continuousInfluences(orig.vertices)},b=buildGaitBind(o,createSkeleton,createHarvestCachedSkin,createTwoBoneIK,IKMath),sole=makeSoleAdapter(o,b,createSkeleton,createHarvestCachedSkin,IKMath),referenceCycle=makeCycle(b,sole,createHingeClip,createGaitCoordinator),p2Forced=placement.behaviorMode==='P2_FORCED',p3Auto=['P3_AUTONOMY','P4_AUTONOMY'].includes(placement.behaviorMode),cycle=p3Auto?createAutonomousProgram(referenceCycle,b.skeleton,sole,{...placement.autonomy,repertoire:placement.behaviorMode==='P4_AUTONOMY'?'P4':'P3'}):p2Forced?createVerticalProgram(referenceCycle,b.skeleton,sole):createReferenceProgram(referenceCycle);
  if(referenceCycle.duration!==30.8||body.positions.length/3!==9556||body.triangles.length/3!==19108)throw Error('HARVEST_FIRST_PARTY_LAYOUT');
  const rest=referenceCycle.sample(5.5),N=rest.p.length;
  const initialBounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  for(const q of rest.p){const v=[q[2],q[1]+sole.offset,-q[0]];for(let j=0;j<3;j++){initialBounds[j]=Math.min(initialBounds[j],v[j]);initialBounds[j+3]=Math.max(initialBounds[j+3],v[j]);}}
  // Measured prior source starting-pose world height and base; uniform scale only.
  const scale=2.1496521711408105/(initialBounds[4]-initialBounds[1]);
  const centerX=(initialBounds[0]+initialBounds[3])/2,centerZ=(initialBounds[2]+initialBounds[5])/2;
  const startX=placement.x,startZ=placement.z,offsetX=startX-centerX*scale,offsetZ=startZ-centerZ*scale;
  function inheritedTerrain(x,z){const dx=51/86,dz=37/63,u=(x+25)/dx,v=(z+21)/dz,i=Math.floor(u),j=Math.floor(v);if(i<0||i>=86||j<0||j>=63)throw Error('TRAJECTORY_OUTSIDE_TERRAIN');const X=-25+i*dx,Z=-21+j*dz,f=u-i,g=v-j,a=ground(X,Z),b=ground(X,Z+dz),c=ground(X+dx,Z+dz),e=ground(X+dx,Z);return g>=f?a*(1-g)+b*(g-f)+c*f:a*(1-f)+c*g+e*(f-g);}
  const pathY=inheritedTerrain(startX,startZ);
  function terrain(x,z){return pathY-0.00026039+0.00024282*(x-startX)+0.00042810*(z-startZ);}
  const offsetY=pathY+placement.clearanceOffset+0.0006301327486068196-initialBounds[1]*scale;
  const environment=bindEnvironment({scale,offsetX,offsetY,offsetZ,soleOffset:sole.offset,terrain});
  const bindPose=sole.skeleton.samplePose(),jointIndex=new Map(bindPose.joints.map((j,i)=>[j.id,i])),jointCount=bindPose.joints.length;
  if(jointCount!==22)throw Error('HARVEST_P4_JOINT_COUNT');
  const skinMatrices=new Float32Array(jointCount*16);
  const rotate=(q,p)=>{const [x,y,z,w]=q,tx=2*(y*p[2]-z*p[1]),ty=2*(z*p[0]-x*p[2]),tz=2*(x*p[1]-y*p[0]);return [p[0]+w*tx+(y*tz-z*ty),p[1]+w*ty+(z*tx-x*tz),p[2]+w*tz+(x*ty-y*tx)];};
  function setMatrices(sample){const co=Math.cos(sample.body.yaw),si=Math.sin(sample.body.yaw),pos=sample.body.position;for(let j=0;j<jointCount;j++){const b=bindPose.joints[j].world,w=sample.r.pose.joints[j].world,q=b.rotation,inv=[-q[0],-q[1],-q[2],q[3]],r=v=>rotate(w.rotation,rotate(inv,v)),axis=v=>[-v[0]*si+v[2]*co,v[1],-v[0]*co-v[2]*si];const col=[axis(r([1,0,0])),axis(r([0,1,0])),axis(r([0,0,1]))],t=r(b.position.map(x=>-x)).map((x,k)=>x+w.position[k]),o=axis(t);o[0]+=pos[2];o[1]+=pos[1]+sole.offset;o[2]-=pos[0];skinMatrices.set([...col[0],0,...col[1],0,...col[2],0,...o,1],j*16);}}
  const eyes=[-1,1].map(side=>buildOcularGlobe(side)),fibers=[buildRabbitVibrissae()],base=[body,...eyes,...fibers],atlases=[buildSurfaceAtlas(body,bodyPigment),...eyes.map(e=>buildSurfaceAtlas(e,p=>eyePigment(p,e),{size:512,tile:10})),...fibers.map(e=>buildSurfaceAtlas(e,vibrissaPigment,{size:512,tile:10}))];
  const eyeSkins=[...eyes,...fibers].map(e=>{const vertices=Array.from({length:e.positions.length/3},(_,i)=>e.positions.slice(i*3,i*3+3));return createHarvestCachedSkin(sole.skeleton,{vertices,influences:vertices.map(()=>[{joint:'head',weight:1}])});});
  // Exact accepted witness normal accumulation and atlas expansion, with inherited +Z to +X rotation.
  function makeExpansion(mesh,atlas){const count=mesh.positions.length/3,tri=mesh.triangles,map=atlas.renderToMaster,n=new Float64Array(3*count),nout=new Float32Array(map.length),packed=new Float32Array(count);return {nout,fill(p){n.fill(0);for(let i=0;i<tri.length;i+=3){const ai=tri[i],bi=tri[i+1],ci=tri[i+2],aa=p[ai],bb=p[bi],cc=p[ci],ux=bb[0]-aa[0],uy=bb[1]-aa[1],uz=bb[2]-aa[2],vx=cc[0]-aa[0],vy=cc[1]-aa[1],vz=cc[2]-aa[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(let j=i;j<i+3;j++){const k=3*tri[j];n[k]+=nx;n[k+1]+=ny;n[k+2]+=nz;}}for(let i=0;i<count;i++){const k=3*i,len=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=len;n[k+1]/=len;n[k+2]/=len;let x=Math.fround(n[k+2]),y=Math.fround(n[k+1]),z=Math.fround(-n[k]),d=Math.abs(x)+Math.abs(y)+Math.abs(z);x=d?x/d:0;y=d?y/d:0; if(z<0){const u=x;x=(1-Math.abs(y))*(u<0?-1:1);y=(1-Math.abs(u))*(y<0?-1:1);}const qx=Math.round((x*.5+.5)*4095),qy=Math.round((y*.5+.5)*4095);packed[i]=qx+4096*qy;}for(let i=0;i<map.length;i++){const j=map[i],k=3*i,l=3*j;nout[i]=packed[j];}}};}
  const light=library.createMaterial({kind:'LIT',light:{direction:[-.82,.94,-.20],ambient:.35,intensity:.82,color:[1,.92,.77]}}).light;


  const expansions=base.map((m,i)=>makeExpansion(m,atlases[i]));
  const restAO=Uint8Array.from(atob('/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////P////7+///9/P7////+/v///////v79/v7+/f///fz//////v////78/v////38///////9/v////38///////////////9/////////Pz////8//z//P/8////+/z+/f36+vr8/P79+vz8/Pz79/n7/f36/Pz9/Pb8+Pv7+/f4+fz3+/v5+f38/fb9/P36/vz/+v///P36/P///vz8//v///z////8//////v7//////z7////+//8////+//8///8/PX49vX4+Pv29vj8+/b5+Pz4+fbz9vH38/b09vT19/f07PL29ff29fX38/j1/fX4+fz5+vn99vz4+Pz7////////////+fz////8///7/////P////z///37+//8/////P////z7////+P///P/8///9///////////////8/P/////////////////////////////////////////////59/f69/f1+fX5+Pr4+Pr7/vn5+fv5+fz4+fX39Pv5+Pn6+Pj59vf29Pv39/n5/fn5+fj8+vv4/Pz8/Pn///z5//z5+f/5/Pn8/Pz8/////P///Pz///38/////////f////////////////////////////////////////////////////////////////////////////////////////////////////n7/Pn39vn4+v77+fn7+Pz3/Pj59vf59vbx+fP39/f69Pr5+PP39/z2+vj6+fj69/X79fX09vfz8/n09/n8+fr2/Pn5+/r1+/v59vn2/Pb5+fz5+f36/Pv3/P/9+vr9///8//39+f////n5/P/////8/f///P/////////9//////z//////////f////////////////////////////v////////////////////////////////////////////////////////////////9+Pn//v388/L29u/u8PH0+fn28vj59fj69PTw7/X38/Lw9fv+/vv7/v///f////3//fr4/f719/T09vD09vX07/Ty9fDv8PL29ef2+v73+ffs6vb27uj17/nz7/X09vLv7vv//ff////+/f7///349/309vn4+PT38fXx9Pf28/X09/r79////v3////9/P////n69/v39/n7+vn6+v39/fv///3//vz+//v3/P//+fn9/f/8/f///////P///fz/+/3///r8//////////////////////////3//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////Pv+//73/v/++Pn+///////////9/Pr9/fz39fb27vDy9vv08/D8/v/5/////P////7///37/P/79fT27O30/fnx7PT9/v38///8//z//P/7/fn+9/Hv9+Pm7Pn16uDs/P//+P///////Pz//vz6//Tt7/bZ1Nra5eTlz93l9PLo5Pr+/fb///z8/////P////z//v759Ozp7O/o5+zi6uzo4enq5dzv8/Ln8PPx8ers6Ozj4N3p6/Dd4+rl6+7j6vDs/P7//P////////////3////8//Ts7uzr5+zr5+3x7f///////////////////////////////////////////////f/////////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+/v///vv+///+/v7//////////////////////vTx+ff38+zs9Pn9/vn7///////////9/////err6eLl6ujo5uHw7v///f3///b4/f/g4eTZ4+zi3NLf8un8//z8/P/8/9fc293V4N3VyNLp4/z////8///8/Pz///z/2N3Hz9va3dze4tnl6Ozo4unp4enr5eDZ0tjZwtHg//z//P38///9/P//6t/h2tnlxuPt7+vk2Mvc3NzN4tT9//39/f////3////9//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7//v37/P379/j8/f7//f7////////////////////z6/Xq8vnq5vH7//////3/+/3g39Xh3d/Y2f3//f38+fX439jR3tjPxtT5/Pz2//v/+fv4/Pz/9tnRx8vOxbzJ/Pz8/Pz8+vn8/N7f1dTZxdPY3+XZ4ube3t3M09bRztLO5NnYz9XAxPz8/Pz8///90b7N2s3W/P/8/P3////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+//77+/z89fX8/P7//v////////////////////Ly6ujw4t3u//////v8/Pvc083U1dbPzPv8+vr99fX52dDQ0tLHx9D3+/z4/Pj89vz5//nMxsfGzb6+xvj59fn8+ff62NHL2MjX1d/Q393c29nNzsrLz9XRzsvI/Pn5/Pz//fz8///8//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7//vz6/Pz09fz8/v/+////////////////////7/Dm4+7X0ez/////+vzz9sHJzMzHtcLNxsnEzcy8+vTz9Pfy9fW+yMvIyrvTzsjFzML49fTz+fz29Pb28uzNycfPxsTEyfn29vj5+Pr6z8/G17zS0tzP3dzW4NrLxs3Gz9DMyMfI9vf8/fr7/f39/f39//3////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+///7+vv99PX7/f7//v/////////////////9/+7x5eHrzMrr/////+7r5uitvbWjn7fCvLe9p6rX4unl2sTf8uvt3dvF2bzBxbvDx8Oy4uzn1c/c8vHt4unmysvMy8LL0c7Iw9rv7vP3+vr49OnP0cHTvdXU29He3dbg3NHG08vNyMjFycb69fv7/f3//fr9/fr//f////3///////3////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+//77+v389PX9/f7///////////////////X7/+/v5+Ttyszs/////9rVyr+nuJWRory5vaalm5XJ4MrCyN/o6tzMyJq/yJyYor+ompq2u6ujvpidr76foK7Nz9Hh5N/hzbCco7nExsvMwMa+y7qgn6PU5eHb6Pj4+vj49+nrytDM0sXZyt7b3+Dg5d3g49bI2dPJzcrTzsvMx+ry/Pj1+v39+/37+v3////+/v///f7//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////Pv8/vX2/P7///7////////////////6+//u1MPM7+fvz9Hv/////9XXsLGSmYyRn5ebprmKrbqmr5yWlKOXpLazqKm20uW00+js7Ku4mJKknZiapsPSx8nBycXKwsXQ+O/z7eLcycXI09DX1drb1dXe2+Tk4+Xm5uXq5NrZ5NjO287R1c7X0cnQysfM5dbq9fX7/f39+vn6/fz7+P39/v3//f3//////////////////////v////////////7////+///8/v///f/////////9/////v/////////+/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+///////////////////v3//////////////////////fv6/v/9/v/////////////9+//01+D08NjY7vP4/////9/gxLGhzrinqp2vrrS6tL6vpbWyscK6x9jn3Ovw8bWl7t7j19jc1N7f4eXj5OTp7e3r6ers7ePY5+XZ1t3U2drX59/u7Pj99/j58u3k397a2trf2ODg3tje3+P3/fr19vj7/f79+/r9/fz9//7//fz+/v7+/P3///3++/z9///7/P7///z+/f39//77/f3//fz//f////78///////+//7///////7///////////z//////////////////////////////////////////////////////////////////////////v///////v///v///v/+/v3////////+/vz+/f37/f79+/79/vz+/v3+/v3+/v///v////79/v3+/f7+/v7+///+/////vz9/f/6+f3///////////37//7++fbn6u732/b//fz9/v/l6trG4865t8XBvMi/urm/xM3J1OTs4/Tn5uzq6Obu7O3s8ezu6+jn6+T05u/e39/Y3+Dh393q5d7o593n5dvg4eDf5+L0+fjp5+3g4uPh4eLm7Ozk6fL68/v49/Hz7vD3+/Lw/P76+/f49vfz+fn19/f7+vv8+/r4+/z5/Pv9/P79/f38/P38//v+/f79//7//f/+//3///////7///z////8/////////////////////////////v////////////7////+/////v///////////v///v/////+/f7+/v78/v7+/P77/f38+vz8/fz7+/7+/v38+/v8/Pr5+fz8+/n8/Pv7/Pz8+/z6/f37+v78/v37/fv9+vz7//z67fz1+Ovm6O345vv59Or+/urk19zJxNHGxcrW5ufx7O7v7+nu8ejk5OXr6Orm6+3z7+nu5+bk6OPn6PHh6Ofm4+Xl4ebn5uzm7Onz8ebn6erv8O70+/X27PLu6/P19vP28ff9/fr29fr6+vz9/P38//v8/v/8//3//fv7/////v/9/P/////////////////9///////9/fz////8/////P78//7+/v/7/v7//P79/fr8+/7+/vz//v79/fv+/P37+v/5+vv67u/29vr7+fz8+/n9/vn8+Pj6+vn2+Pb6+Pn1+vv6+Pn5/Pn89O7d0PHw5Onm5+Xo7e3j8O3t8PDx8fHq7+no7Orm5ufn5uvm6+Xp6uvm7+vx6vPv8O/n8Oru7O/o7/f09PLz7vH19fj29/r49Pv5+vf8+v76/f38+f/8+vn//P/6//37/f////3//f3+///////////8//z+//////z////8///////8//z+/v/9/vz+/v78///9+/7+/fv9/f3+/v3+/fv6+Pv7+fr9+Pz7/fn6+fj5+fX59fr4/Pf99/j4+PX39vf19vf39Pj4+fX3+Prs8fDy6u3x8e3w7u/t7ejq5OHq5O7r6Ozu8Oru8fDp6Onk5ubo5+zo7+rn5+jg7O3p6Oro8Onu7O/s8u/2+PP08PD09/X39/X3+fL4+fn5//38+f36/fn///38/////P/9/P3////9///9///9/P///////P///////////////P/8/////P////7///78/v7//v7+/fz+/fz+/Pz9/v79/fz7+/n89vr5/Pr7+fv39fb48vj49vX59fT28/P09fTy8/L28/P19/b28fTz8uzt5+bp6Onr6uno5OLi5+Dk3ejl3+Py5unb4uPZ4Ojl6uTt6OXk5+Pm6ujo7vLz7Ovu8uj28Pj38vHz8Pn3+fX1+vr49vn8+vz7/f36/fr9/P/+/fz//f39/////f////3////+///+//////////z//////v3/+////v79/P/6/v/+/P35/fr9+v79/v78+vz6+Pn5+Pj5+fn69fXz9fnx9vfx7uvx7fDv7vXx8O3w8fLy8/Lt8PTs8PPt3MbW3Nvc17ja1tPR3NzN3N/a0OTh5dfh5Nzc38rM1tna4d3Yzdbc4NTP2una1t3j3tzc3tvd5+TgxuLj29/Z4+Xp8OXq8u3s5Obe5uPi5ujx6fHw7PXy9Onz7fP28Pb29vn28vT49/v4+/v59/36/fv9/fv4/v78/vr9//z+/f3//f7///39/P///v///P/8//7////9//z//v///v3+///9/vz+/vz///z8/v7//f7+/Pz5+v77/Pv/+vv6+vf79vz19PHt9fjv9/f47Ozs6ert6Ovx6u3t8/Dp7unq7u3s6O7o6OX+/v7+/v/9/Pv9/vv69/v+///+/f7///////////z9///9/Pv///////////////////7//////vz47fb5/Pzt7vnu4+Dt+fj78vP6+/zz5Ovw+Pji2tXg6uDZ0+Tu9ez6+Pr19/n9/Pnx6ODw+NrT2dzVz9Lj29jP0uXz7uT6/Pf09Pf7++/i2uzY0M7TzNfN2NHPvsji7eTU9vn08ez2+vvm3uDdzNDG09TTyM7Pz8nSw8jHxL/R0cnE1OPv8vP4+/Tu6fP7++Pb1Mjt8Pj69e3z9/jm7vL4+/f2+/n28/j7+fn8+/n4/Pr7+/79+/r9/P39//7+/v/9/f3///7+/v/9/f/////9//z+//////3//P/////////9//7+//7////9/P78/P7+/Pz+/vz8+v37+v37+fn0+fv3+Pfw8fLv9Pfx7fLz+fXg4ubi5uno5+js7u3p4+bn6uXh6+Xk5Oze4+rl6uX68fX6/frv7ujs8uvj4+jv8uvk4ub1+fr27Pb9//7///////35+/799fH1+efj7/T38evm9/v++v/+/////////v3/+/b57Ozs7/Hu6ubr8/f06fv+///////////////5+vPy7Pb49f////////////////r89fP5/Pv18//////////////+/v37+Pz+//z6+v/////////+/v////79/f7+/v75+f778vH4//3+/vz+/////v3+/v///fz8/frx5PDf7PXa2en9/P3+//r8/f/8//v209HJ0c/TzMv7+P/6/vr//Pz42cfE0NDJyMv9+/z8/f3//M/Dv8bMuL7J+/7+/v79///FqMrKt8vGwbXHyby4uv39//39/P//yMy+yf37/v77/P///Pv+/vv9///++/79/P7//v7+/v39///+/v7+//3////+/////v////7//////////////////v/////////+///////+/v7////+/v3+/f39/f39/f3+//z9+vj7+vr++/f2+Pr39fru6u3z8vHs9u728Pb0+PHt7enl6uTu7OzZ5Obc1eXu4+bh2tnf59vg4+Di5OTn4drc3u3h5PL08efVyMzZ2svI4+HT3d7Qy8zX6fXq8fr7+uDT3ubO0tDV2NTLy83V3uPZyej09uX1/v/+///////79v796uHb2tnSzdXb3eDU0Nne5OX6/v/+///////+4+HZ0t/e5eTb1ODm///////////l4eLb5t3n5N7i///////////r7ezr5ejs7O/u5+z///////////Lz9fPx8/T4/////////////fn+/vz5+Pv+/f///////////////f///////v////////7//vv38fv77Pb97PD1/f///////////v3//uze2Obm1s/k//7///z8/P/PycfHyMvHxvz79fX8//j5+PzNyMbIyMvP0vj1+PX8///2zcXLy8i7ztH8/P/59vz9/f/9wMvExse8zb/DyPz/////////0cTK2Mm7zdHP1dLK//////////////////////////////////////////////////////////////////////////////////////////7//v///////f3+/////v/8//7//f7+/f38///+/fz///n7+/r5+f39+/r3+vr4+vr69Pb58/ny9+3n7uvu5efo6Ojw9+Tk4dPb5+Tb4Nfd8+DX6OXv4ujx+PLn2sbP2tvd29LH3N3W2+PX4NvW1tTf4M/u6/Tq+v363srJwcy7xszf2NXk0Nbeztna3dDN18+71NHj8Pn3/f/+/v////79//6/0LzFzMi9y8zWwsHJxvz+//////////6/y8PFvsvRx///////////0tHT0NPd1cv//////////tzg5Nrj4+jc///////////r6fH18+jn5u3y8Pr//////////////P3+///5+Pf09v38/f///v///////////fn9/v////////////3///34/Pnt7Pb87+/1/f/////////////l3Nzn58zV5f/////88vXsu8jDwMG+v8jCyMjKysz4+vXr9fz7/PH16d/Z8tLP0NbRx8rMzdjA0+Pfzc/d7/Hr6/bh7Ojw2czd4tPT1uLg6fDq6/P6+vf38OXg6eXr2Njg3/Py+ff9/ff//f39++fe3+rr5eDc5+fg3uPh19Xs4O3w/f////38/////fr/6Nvj6Onq///////9//////37/////////////////v7///7+//////////7///////////////////////7//////v///////////////f/////+/////v/////////////+//3///////3////9//7//fz+//z//v/8/P///P/8//z8/fn7/fv9/fj//Pz8/v/29Pr9+fb5+PTx+vXt9Pn58u7y9fj58+jl7+rz9vT5+vbw+/375vT8/vz9/v7/z82/0NfW+v///v////+1usvQzcvHy8e///////////+7w8TCusDGwsnQu8X//////////9DS3dbUyODg/////////////vDn6vL49u7g4+Lr8vL+/v////3//////////v7////37vr56vP8/fz+/////v/////+/vn9//////////////////33/fnx8Pb97vL5/f/////////+///o3uLq6dDZ7P/////19erry9HG0tLUytXSzdLW+vvl6/j8+/7g2snSycvV2Ojt9fD2/Pr48+jy2+jl8PT49fj9+Pv18ff26/H35vXv8uHz7u7u8e/39fX39vf9/fz7/fn8+PX07/r8/Pb2+vf6+v78/v/9+/r6/v7++v7+//7+/v/8//7///////////7//////////////////v///////f/+///////9//////3///z////8/P///P////z8/P///f/6//z8//z9/////P/5/P/+/fj5/v36+P38/fz9/Pr4+/r9//f2/Pr9+/v4/f/99/z8/v3+/////////v///////////////8zOyd3V3NnS1cj//////////8i90ODcz9Pg2MvW1OTi//////39//////////77+//9/fXt8Pj18dnl5tza9fb2/f/9/f39///////////+/f358fnq9fv7/f3////++vz+///////9+/v99fr/8vj6//////////////////bx6PDu4+ry////////9/z05uP38eTf1+rn3Off6Ojv5ez0+P/q+/7i2Nru9vf38/j7+fb6+/z9+fX6+fr5+//++/r9/fn9/f/+//7//vz+/P7///////////7//P/+/f///v7+/////v/////+//39///+/f/////9///9///9//3//v///f39/f/8///8/Pz//fz////8/P/8///8/fz9//r9/P/8/Pz//fz//v/6/f//+f7+///9///////9///////////////8//////////z///////z8///////8/P/X2v3///z5+v////38+fz8/PPx8/b19uve6Pnw3urr1+nn3+Xp6vH08/b1+vz9+fn8////+f///f308e/w+Pr9///////////////89/v+7/38/////////fz4/fPp+urw9Pn8/P78+/38/v3+/v7+///8/P7+///////+///+/v7//v79/v////79//////7///7+/v/9/f3+/P/+/fz+//7//vz+/f/+/f39/P39//79/f///fr6/P/9/fz////8+f/4/Pz4+vz///n9///8//z//P/9/Pz//f/9/Pv8//7//P/8/P7///v9///////////////////////////////////7//z////7///8+/z7/Pv8/PT7+/j4+Pj4+/j8/P/89vn4+fT0+Pv7+PH47vD48ezx8vT4+PXy+Pj8+fX8/Pz8/Pfw6/fp8vH37evv8/Tr8u/x9fX8//3///z5/P7+///+/v/+/v7+/P79//79/v/+/v38+v38+/v8/P38/f39/P3+/f/9/fr7+/j6/f37+vv7+vr9//v9/fr6+vr4+Pr9/fr3//38+fD39/r69vn2/fr5+vr89vn5/Pz4+//5///8+vf8//r9/P/8/P38/P/9/////v/9/P3+/f///////////////////////P///////f38/Pv///z8/Pj7+fz8+/j3/Pz7/Pjw9vr6+vn9/fn68/f5/Pr19fT3+Pfz9Pj7+Pf8+ff5+Pj2/Pf37vT3+PDz+Pfx/PDy5d7i7ufo5+vw9fL19/b5+Pb3+fDm7Onv9vz/9vj/+/r8+fzy9vz8/P38///9/Pv9+/79/Pv+//7///78//////////////////////////7////////9/f////z////////8/f///Pz+/Pr9//36+/79/v/9/fz///3+/v////3+/f//+vj///n9/f37/fPw9PHr8fLm7fDq7ezt9fD08/z0+v329+/18vj3+Pr7/f3+/vz9//r////////////////////////////////////////////////////////////////////////////+/////////P////3////////////+/v7///7+//Tz9Pj39vDr9fbs6/P28fX99/3//f3z+vL5+/n9/P3///3/+//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////5+/r7+/r4+fz7+f7//f79/v36//7+///////////////////////////////////8///7//v///z/////////////+/z///z8/////P///////////////f////z////////////////////////////////+/f7+/f////7+/////v///v///////////////////////////////////////P/////8////////+//////7////+////////P////v///z//////P/8///////8/////////////////////////////////////////////////////////////////////////P/8////+////////Pz//////////////////////////////////////////////////////w=='),c=>c.charCodeAt(0));if(restAO.length!==N)throw Error('HARVEST_REST_AO_LAYOUT');
  const uniformCache=new WeakMap();
  const parts=base.map((m,i)=>{const atlas=atlases[i],ex=expansions[i];const rest=new Float32Array(atlas.renderToMaster.length*3),ao=new Float32Array(atlas.renderToMaster.length),joints=new Float32Array(atlas.renderToMaster.length*4),weights=new Float32Array(joints.length);for(let k=0;k<atlas.renderToMaster.length;k++){const j=atlas.renderToMaster[k]*3;rest.set(m.positions.slice(j,j+3),k*3);ao[k]=i===0?restAO[atlas.renderToMaster[k]]/255:1;const infl=i===0?o.influences[atlas.renderToMaster[k]]:[{joint:'head',weight:1}];if(infl.length>4)throw Error('HARVEST_P4_INFLUENCES');infl.forEach(({joint,weight},j)=>{joints[k*4+j]=jointIndex.get(joint);weights[k*4+j]=weight;});}ex.fill(Array.from({length:m.positions.length/3},(_,j)=>m.positions.slice(j*3,j*3+3)));const texture=library.createTexture2D({width:atlas.width,height:atlas.height,pixels:atlas.pixels,filter:'LINEAR'});library.createMaterial({kind:'TEXTURED',texture,baseColor:[1,1,1,1]});const mesh=device.createMesh({vertexCount:ex.nout.length,indices:atlas.indices,attributes:[{name:'aJoints',size:4,data:joints},{name:'aWeights',size:4,data:weights},{name:'aNormal',size:1,data:ex.nout,dynamic:true},{name:'aUV',size:2,data:atlas.uvs},{name:'aRest',size:3,data:rest},{name:'aAO',size:1,data:ao}]}),node=scene.createNode({scale:[scale,scale,scale],position:[offsetX,offsetY,offsetZ]});
  let prior=null;
  directPrograms.set(mesh,{program,beforeDraw(gl,h){const u=n=>{const loc=gl.getUniformLocation(h,n);if(loc===null)throw Error('HARVEST_LIT_UNIFORM_'+n);return loc};let locs=uniformCache.get(h);if(!locs){locs=['uTexture','uLightDirection','uLightColor','uAmbient','uIntensity','uSurface','uSkin[0]','uLiving','uLivingYaw'].map(u);uniformCache.set(h,locs);}const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);prior={active,binding:gl.getParameter(gl.TEXTURE_BINDING_2D)};gl.bindTexture(gl.TEXTURE_2D,texture.gpu);gl.uniform1i(locs[0],0);gl.uniform3fv(locs[1],light.direction);gl.uniform3fv(locs[2],light.color);gl.uniform1f(locs[3],light.ambient);gl.uniform1f(locs[4],light.intensity);gl.uniform1f(locs[5],i===0?0:i<3?1:2);gl.uniformMatrix4fv(locs[6],false,skinMatrices);gl.uniform4fv(locs[7],i===0?livingSignals:[0,0,0,0]);gl.uniform1f(locs[8],livingYaw);},afterDraw(gl){if(prior){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,prior.binding);gl.activeTexture(prior.active);prior=null;}}});

    scene.setRenderable(node,{mesh,program,bounds:{center:[centerX,1.2,centerZ],radius:10},cull:'NONE'});return mesh;
  });
  const paws=Object.keys(sole.patch);const segments=24, per=1+2*segments, count=per*4;
  const shadowP=new Float32Array(count*3),opacity=new Float32Array(count),indices=[];
  for(let p=0;p<4;p++){let a=p*per;for(let k=0;k<segments;k++){const j=(k+1)%segments,b=a+1+k,c=a+1+j,d=a+1+segments+k,e=a+1+segments+j;indices.push(a,b,c,b,d,e,b,e,c);}}
  const packedShadow=(p,a)=>{const out=new Float32Array(a.length*4);for(let i=0;i<a.length;i++){out[i*4]=p[i*3];out[i*4+1]=p[i*3+1];out[i*4+2]=p[i*3+2];out[i*4+3]=a[i];}return out;};
  const shadowProgram=device.createProgram({...shadowShaders(device.backend),vertexSource:shadowShaders(device.backend).vertexSource.replace('vec3 aPosition;','vec4 aPosition;').replace(/(?:attribute|in) float aOpacity;/,'').replace('vOpacity=aOpacity;','vOpacity=aPosition.w;').replace('vec4(aPosition,1.0)','vec4(aPosition.xyz,1.0)'),fragmentSource:shadowShaders(device.backend).fragmentSource.replace(".13,.115,.085,clamp(vOpacity,0.0,.22)",".10,.075,.052,clamp(vOpacity,0.0,.42)")});
  const castN=48, castStride=1+2*castN, castCount=2*castStride, castP=new Float32Array(3*castCount),castA=new Float32Array(castCount),castI=[];
  for(let j=0;j<castN;j++){let k=(j+1)%castN,a=1+j,b=1+k,c=1+castN+j,d=1+castN+k;castI.push(0,a,b,a,c,d,a,d,b);const q=castStride;castI.push(q,q+a,q+b,q+a,q+c,q+d,q+a,q+d,q+b);}
  const castMesh=device.createMesh({vertexCount:castCount,indices:new Uint16Array(castI),attributes:[{name:'aPosition',size:4,data:packedShadow(castP,castA),dynamic:true}]});
  const castNode=scene.createNode();scene.setRenderable(castNode,{mesh:castMesh,program:shadowProgram,pass:'TRANSPARENT',cull:'NONE',bounds:{center:[startX,0,startZ],radius:12}});directPrograms.set(castMesh,shadowProgram);
  const shadowMesh=device.createMesh({vertexCount:count,indices:new Uint16Array(indices),attributes:[{name:'aPosition',size:4,data:packedShadow(shadowP,opacity),dynamic:true}]});
  const shadowNode=scene.createNode();scene.setRenderable(shadowNode,{mesh:shadowMesh,program:shadowProgram,pass:'TRANSPARENT',cull:'NONE',bounds:{center:[startX,0,startZ],radius:12}});directPrograms.set(shadowMesh,shadowProgram);

  let last=null,lastStaticKey=null,lastSample=null,livingSignals=[0,0,0,0],livingYaw=1;const living=makeLivingRest(body);
  const worldBody=new Float32Array(N*3),projectedX=new Float64Array(N),projectedZ=new Float64Array(N);
  const blockSize=32,blockCount=Math.ceil(N/blockSize),bounds=new Float64Array(blockCount*4);
  const bellyIds=Array.from({length:N},(_,i)=>i).filter(i=>{const x=body.positions[i*3],y=body.positions[i*3+1],z=body.positions[i*3+2];return Math.abs(x)<.32&&y>.30&&y<.68&&z>-.65&&z<.46;});
  const shadowDirs=Array.from({length:castN},(_,i)=>[Math.cos(i*2*Math.PI/castN),Math.sin(i*2*Math.PI/castN)]);
  function frame(t){
    if(!Number.isFinite(t))throw Error('HARVEST_FIRST_PARTY_TIME_INVALID');t=Math.max(0,Math.min(cycle.duration,t));
    const reference=cycle.resolve(t),staticKey=reference.cacheKey;
    const reuse=staticKey!==null&&staticKey===lastStaticKey,baseSample=reuse?lastSample:cycle.sample(t);const signals=staticKey===null?[0,0,0,0]:livingRestSignals(reference.signalTime??t).map((v,i)=>v*(reference.microMask?.[i]??1)),sameLiving=signals.every((v,i)=>v===livingSignals[i]);livingSignals=signals;livingYaw=Math.cos(baseSample.body.yaw);const sample=living.apply(baseSample,signals);
    const co=Math.cos(sample.body.yaw),si=Math.sin(sample.body.yaw),pos=sample.body.position,rootX=startX+pos[2]*scale,rootZ=startZ-pos[0]*scale;
    const phase=sample.phase;
    if(reuse&&sameLiving){last={...last,time:t,phase,autonomy:reference.autonomy??null,reusedStatic:true,reusedRestPose:true};return last;}
    const eyeP=reuse?[]:eyeSkins.map(s=>s.deform(sample.r.pose).map(v=>[v[0]*co+v[2]*si+pos[0],v[1]+pos[1],-v[0]*si+v[2]*co+pos[2]]));
    const ps=[sample.p,...eyeP];if(!reuse)setMatrices(sample);
    for(let j=0;j<ps.length;j++){const e=expansions[j];e.fill(ps[j]);device.updateMeshAttribute(parts[j],'aNormal',e.nout);}
    for(let i=0;i<N;i++){const v=sample.p[i],k=3*i;worldBody[k]=v[2];worldBody[k+1]=v[1]+sole.offset;worldBody[k+2]=-v[0];}
    const p=worldBody;
    let minBody=Infinity,pawReports={},cx=0,cz=0;
    // Project opposite the existing key light; ratios derived from its vertical component.
    for(let i=0;i<N;i++){const x=offsetX+p[3*i]*scale,y=offsetY+p[3*i+1]*scale,z=offsetZ+p[3*i+2]*scale,h=Math.max(0,y-terrain(x,z));minBody=Math.min(minBody,y-terrain(x,z));const px=x+h*(.82/.94),pz=z+h*(.20/.94);projectedX[i]=px;projectedZ[i]=pz;cx+=px;cz+=pz;}
    cx/=N;cz/=N;castP.set([cx,terrain(cx,cz)+.001,cz],0);castA[0]=.20;
    // Conservative block support bounds. All retained point projections use the same arithmetic as L5.
    for(let b=0;b<blockCount;b++){const start=b*blockSize,end=Math.min(N,start+blockSize);let lx=Infinity,hx=-Infinity,lz=Infinity,hz=-Infinity;for(let k=start;k<end;k++){const x=projectedX[k]-cx,z=projectedZ[k]-cz;projectedX[k]=x;projectedZ[k]=z;lx=Math.min(lx,x);hx=Math.max(hx,x);lz=Math.min(lz,z);hz=Math.max(hz,z);}const i=4*b;bounds[i]=lx;bounds[i+1]=hx;bounds[i+2]=lz;bounds[i+3]=hz;}

    for(let j=0;j<castN;j++){const [dx,dz]=shadowDirs[j];let radius=0;for(let b=0;b<blockCount;b++){const i=4*b,upper=bounds[i+(dx>=0?1:0)]*dx+bounds[i+(dz>=0?3:2)]*dz;if(upper+1e-12<radius)continue;const end=Math.min(N,(b+1)*blockSize);for(let k=b*blockSize;k<end;k++)radius=Math.max(radius,projectedX[k]*dx+projectedZ[k]*dz);}for(let ring=0;ring<2;ring++){const r=radius*(ring?1:.70)+(ring?.065:0),i=1+ring*castN+j;castP.set([cx+r*dx,terrain(cx+r*dx,cz+r*dz)+.001,cz+r*dz],i*3);castA[i]=ring?0:.15;}}
    // Restrained belly occlusion follows the actual lower torso, fading with clearance.
    let bx=0,bz=0,bh=Infinity,loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
    for(const i of bellyIds){const x=offsetX+p[3*i]*scale,y=offsetY+p[3*i+1]*scale,z=offsetZ+p[3*i+2]*scale;bx+=x;bz+=z;bh=Math.min(bh,Math.max(0,y-terrain(x,z)));loX=Math.min(loX,x);hiX=Math.max(hiX,x);loZ=Math.min(loZ,z);hiZ=Math.max(hiZ,z);}
    bx/=bellyIds.length;bz/=bellyIds.length;const ba=.18*Math.exp(-bh*2.8),brx=Math.max(.16,(hiX-loX)*.63)+bh*.09,brz=Math.max(.13,(hiZ-loZ)*.68)+bh*.09;
    castP.set([bx,terrain(bx,bz)+.002,bz],castStride*3);castA[castStride]=ba;
    for(let j=0;j<castN;j++){const [dx,dz]=shadowDirs[j];for(let ring=0;ring<2;ring++){const f=ring?1:.48,X=bx+brx*f*dx,Z=bz+brz*f*dz,i=castStride+1+ring*castN+j;castP.set([X,terrain(X,Z)+.002,Z],i*3);castA[i]=ring?0:ba*.67;}}
    device.updateMeshAttribute(castMesh,'aPosition',packedShadow(castP,castA));
    for(let pi=0;pi<4;pi++){
      const name=paws[pi],ids=sole.patch[name];let x=0,z=0,loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity,min=Infinity,max=-Infinity;
      for(const i of ids){const X=offsetX+p[3*i]*scale,Y=offsetY+p[3*i+1]*scale,Z=offsetZ+p[3*i+2]*scale,c=Y-terrain(X,Z);x+=X;z+=Z;loX=Math.min(loX,X);hiX=Math.max(hiX,X);loZ=Math.min(loZ,Z);hiZ=Math.max(hiZ,Z);min=Math.min(min,c);max=Math.max(max,c);}
      x/=ids.length;z/=ids.length;const contact=sample.plan.legs.find(l=>l.id===name)?.phase==='STANCE',height=Math.max(0,min),rx=Math.max(.055,(hiX-loX)*.60)+height*.11,rz=Math.max(.05,(hiZ-loZ)*.60)+height*.11,alpha=.30*Math.exp(-height*18)+.035*Math.exp(-height*5);
      const base=pi*per;shadowP.set([x,terrain(x,z)+.003,z],base*3);opacity[base]=alpha;
      for(let ring=0;ring<2;ring++)for(let j=0;j<segments;j++){const a=j*Math.PI*2/segments,s=ring?1:.58,X=x+rx*s*Math.cos(a),Z=z+rz*s*Math.sin(a),i=base+1+ring*segments+j;shadowP.set([X,terrain(X,Z)+.003,Z],i*3);opacity[i]=ring?0:alpha*.65;}
      pawReports[name]={contact,min,max,x,z};
    }
    device.updateMeshAttribute(shadowMesh,'aPosition',packedShadow(shadowP,opacity));

    lastStaticKey=staticKey;lastSample=baseSample;
    last={time:t,phase,autonomy:reference.autonomy??null,root:[rootX,offsetY,rootZ],minBody,paws:pawReports,reusedStatic:false,reusedRestPose:reuse,livingRest:signals};return last;
  }
  frame(0);
  return {firstParty:true,candidate:'A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1',duration:cycle.duration,scale,initialBounds,environment,p3Binding:p3Auto?{mode:placement.behaviorMode,sampler:'createAutonomousProgram',version:cycle.plan.version,seed:cycle.plan.seed,plan:cycle.plan}:null,p2Binding:p2Forced?{mode:'P2_FORCED',sampler:'createVerticalProgram',version:'P2-target-revision-v2',investigation:bindP2Investigation(environment)}:null,frame,shadowNode,castNode,inspect:()=>last};
}

function createFirstPartyAttachmentCPU({device,library,scene,mod,ground,shadowShaders,directPrograms,placement}){
  const {orient,buildRabbit,makeRabbitRig,continuousInfluences,buildGaitBind,makeSoleAdapter,makeCycle,buildOcularGlobe,buildRabbitVibrissae,buildSurfaceAtlas,bodyPigment,eyePigment,vibrissaPigment}=mod;
  const body=orient(buildRabbit()),orig=makeRabbitRig(body,createSkeleton,createHarvestCachedSkin),o={...orig,influences:continuousInfluences(orig.vertices)},b=buildGaitBind(o,createSkeleton,createHarvestCachedSkin,createTwoBoneIK,IKMath),sole=makeSoleAdapter(o,b,createSkeleton,createHarvestCachedSkin,IKMath),referenceCycle=makeCycle(b,sole,createHingeClip,createGaitCoordinator),p2Forced=placement.behaviorMode==='P2_FORCED',p3Auto=['P3_AUTONOMY','P4_AUTONOMY'].includes(placement.behaviorMode),cycle=p3Auto?createAutonomousProgram(referenceCycle,b.skeleton,sole,{...placement.autonomy,repertoire:placement.behaviorMode==='P4_AUTONOMY'?'P4':'P3'}):p2Forced?createVerticalProgram(referenceCycle,b.skeleton,sole):createReferenceProgram(referenceCycle);
  if(referenceCycle.duration!==30.8||body.positions.length/3!==9556||body.triangles.length/3!==19108)throw Error('HARVEST_FIRST_PARTY_LAYOUT');
  const rest=referenceCycle.sample(5.5),N=rest.p.length;
  const initialBounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  for(const q of rest.p){const v=[q[2],q[1]+sole.offset,-q[0]];for(let j=0;j<3;j++){initialBounds[j]=Math.min(initialBounds[j],v[j]);initialBounds[j+3]=Math.max(initialBounds[j+3],v[j]);}}
  // Measured prior source starting-pose world height and base; uniform scale only.
  const scale=2.1496521711408105/(initialBounds[4]-initialBounds[1]);
  const centerX=(initialBounds[0]+initialBounds[3])/2,centerZ=(initialBounds[2]+initialBounds[5])/2;
  const startX=placement.x,startZ=placement.z,offsetX=startX-centerX*scale,offsetZ=startZ-centerZ*scale;
  function inheritedTerrain(x,z){const dx=51/86,dz=37/63,u=(x+25)/dx,v=(z+21)/dz,i=Math.floor(u),j=Math.floor(v);if(i<0||i>=86||j<0||j>=63)throw Error('TRAJECTORY_OUTSIDE_TERRAIN');const X=-25+i*dx,Z=-21+j*dz,f=u-i,g=v-j,a=ground(X,Z),b=ground(X,Z+dz),c=ground(X+dx,Z+dz),e=ground(X+dx,Z);return g>=f?a*(1-g)+b*(g-f)+c*f:a*(1-f)+c*g+e*(f-g);}
  const pathY=inheritedTerrain(startX,startZ);
  function terrain(x,z){return pathY-0.00026039+0.00024282*(x-startX)+0.00042810*(z-startZ);}
  const offsetY=pathY+placement.clearanceOffset+0.0006301327486068196-initialBounds[1]*scale;
  const environment=bindEnvironment({scale,offsetX,offsetY,offsetZ,soleOffset:sole.offset,terrain});
  const eyes=[-1,1].map(side=>buildOcularGlobe(side)),fibers=[buildRabbitVibrissae()],base=[body,...eyes,...fibers],atlases=[buildSurfaceAtlas(body,bodyPigment),...eyes.map(e=>buildSurfaceAtlas(e,p=>eyePigment(p,e),{size:512,tile:10})),...fibers.map(e=>buildSurfaceAtlas(e,vibrissaPigment,{size:512,tile:10}))];
  const eyeSkins=[...eyes,...fibers].map(e=>{const vertices=Array.from({length:e.positions.length/3},(_,i)=>e.positions.slice(i*3,i*3+3));return createHarvestCachedSkin(sole.skeleton,{vertices,influences:vertices.map(()=>[{joint:'head',weight:1}])});});
  // Exact accepted witness normal accumulation and atlas expansion, with inherited +Z to +X rotation.
  function makeExpansion(mesh,atlas){const count=mesh.positions.length/3,tri=mesh.triangles,map=atlas.renderToMaster,n=new Float64Array(3*count),pout=new Float32Array(map.length*3),nout=new Float32Array(map.length*3);return {pout,nout,fill(p){n.fill(0);for(let i=0;i<tri.length;i+=3){const ai=tri[i],bi=tri[i+1],ci=tri[i+2],aa=p[ai],bb=p[bi],cc=p[ci],ux=bb[0]-aa[0],uy=bb[1]-aa[1],uz=bb[2]-aa[2],vx=cc[0]-aa[0],vy=cc[1]-aa[1],vz=cc[2]-aa[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(let j=i;j<i+3;j++){const k=3*tri[j];n[k]+=nx;n[k+1]+=ny;n[k+2]+=nz;}}for(let i=0;i<count;i++){const k=3*i,len=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=len;n[k+1]/=len;n[k+2]/=len;}for(let i=0;i<map.length;i++){const j=map[i],k=3*i,l=3*j;pout[k]=p[j][2];pout[k+1]=p[j][1]+sole.offset;pout[k+2]=-p[j][0];nout[k]=n[l+2];nout[k+1]=n[l+1];nout[k+2]=-n[l];}}};}
  const light=library.createMaterial({kind:'LIT',light:{direction:[-.82,.94,-.20],ambient:.35,intensity:.82,color:[1,.92,.77]}}).light;
  const two=device.backend==='WEBGL2',head=two?'#version 300 es\n':'',a=two?'in':'attribute',v=two?'out':'varying',f=two?'in':'varying',out=two?'out vec4 outColor;':'',write=two?'outColor':'gl_FragColor',tex=two?'texture':'texture2D';
  // Existing E4 texture/light resources; private combined Lambert draw binding.
  const program=device.createProgram({vertexSource:head+`${a} vec3 aPosition;${a} vec3 aNormal;${a} vec2 aUV;${a} vec3 aRest;${a} float aAO;uniform mat4 uMVP;${v} vec3 n;${v} vec2 uv;${v} vec3 rest;${v} float ao;void main(){n=aNormal;uv=aUV;rest=aRest;ao=aAO;gl_Position=uMVP*vec4(aPosition,1.);}`,fragmentSource:head+`precision highp float;${f} vec3 n;${f} vec2 uv;${f} vec3 rest;${f} float ao;uniform float uSurface;uniform sampler2D uTexture;uniform vec3 uLightDirection;uniform vec3 uLightColor;uniform float uAmbient;uniform float uIntensity;${out}float g(float x){return exp(-x*x);}void main(){vec4 c=${tex}(uTexture,uv);vec3 N=normalize(n);float lambert=max(dot(N,uLightDirection),0.);float sky=clamp(N.y*.5+.5,0.,1.);vec3 fill=mix(vec3(.125,.145,.070),vec3(.150,.176,.195),sky);float bounce=max(dot(N,normalize(vec3(.55,.23,.60))),0.);vec3 indirect=vec3(uAmbient)+fill+vec3(.97,.94,.72)*(.15*bounce);vec3 light=clamp(indirect*pow(clamp(ao,0.,1.),1.45)+uLightColor*(uIntensity*lambert),0.,1.12);float ax=abs(rest.x);float shade=1.;vec3 V=normalize(vec3(.39,.20,.90));vec3 H=normalize(uLightDirection+V);float glint=0.;if(uSurface<.5){float side=smoothstep(.16,.38,ax);float fold=side*g((rest.y-.43-.32*(rest.z+.48))/.11)*g((rest.z+.38)/.30);float inner=(1.-smoothstep(.12,.32,ax))*g((rest.y-.34)/.22)*(g((rest.z-.42)/.26)+g((rest.z+.48)/.29));float throat=(1.-smoothstep(.12,.32,ax))*g((rest.y-1.12)/.20)*g((rest.z-.60)/.27);float under=(1.-smoothstep(.10,.39,ax))*g((rest.y-.60)/.24)*g((rest.z+.14)/.65);float shoulder=side*g((rest.y-.68)/.18)*g((rest.z-.21)/.19);float oc=clamp(.90*fold+.74*inner+.62*throat+.40*under+.48*shoulder,0.,1.);float haunch=side*g((rest.y-.79)/.36)*g((rest.z+.54)/.39);float scapula=side*g((rest.y-.99)/.28)*g((rest.z-.24)/.24);float neckFold=side*g((rest.y-1.13)/.23)*g((rest.z-.53)/.15);float flankCrease=side*g((rest.y-.63-.20*(rest.z+.34))/.14)*g((rest.z+.02)/.25);float innerEar=g((rest.y-2.01)/.26)*g((abs(rest.x)-(.22+.10*clamp((rest.y-1.76)/.46,0.,1.)))/.07)*smoothstep(.03,.10,rest.z-(.65-.34*clamp((rest.y-1.76)/.46,0.,1.)));float facial=side*g((rest.y-1.37)/.17)*g((rest.z-.91)/.19);float region=clamp(.74*oc+.25*neckFold+.27*flankCrease+.16*innerEar,0.,1.);shade=1.-.57*region;shade+=.16*haunch*(.30+.70*lambert)+.12*scapula*(.30+.70*lambert)+.09*facial;float bodyFlow=smoothstep(.45,.90,rest.y)*(1.-smoothstep(1.42,1.65,rest.y));float earFlow=smoothstep(1.64,1.92,rest.y);float crossFlow=mix(rest.y+.30*rest.z,rest.x+.23*rest.z,earFlow);float alongFlow=mix(rest.z,rest.y,earFlow);float warp=sin(alongFlow*19.+rest.x*9.)*.75+sin(alongFlow*37.+rest.y*13.)*.30;float hair=sin(crossFlow*119.+warp)*sin((rest.x+rest.y*.26)*91.+sin(alongFlow*23.)*.7);float locks=sin(crossFlow*63.+warp*2.1+sin(rest.x*31.+rest.z*11.))*sin(alongFlow*29.+rest.x*24.);float grain=sin(crossFlow*197.+warp)*sin(alongFlow*46.+rest.x*31.);float fine=clamp(.52*hair+.35*locks+.13*grain,-1.,1.);float coatMask=1.-smoothstep(1.12,1.25,rest.z);shade*=1.+coatMask*(.12*fine+.018*locks);shade+=coatMask*(.035*bodyFlow*haunch+.035*facial);float scatter=pow(1.-max(dot(N,V),0.),2.)*(.25+.75*lambert);float softSpec=pow(max(dot(N,H),0.),9.);glint=.16*(.25*softSpec+.75*scatter)*(.86+.14*hair);}else if(uSurface<1.5){glint=0.18*pow(max(dot(N,H),0.),32.);}else{glint=.035*pow(max(dot(N,H),0.),12.);}${write}=vec4(clamp(c.rgb*light*shade+vec3(1.,.86,.64)*glint,0.,1.),c.a);}`});

  const expansions=base.map((m,i)=>makeExpansion(m,atlases[i]));
  const restAO=Uint8Array.from(atob('/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////P////7+///9/P7////+/v///////v79/v7+/f///fz//////v////78/v////38///////9/v////38///////////////9/////////Pz////8//z//P/8////+/z+/f36+vr8/P79+vz8/Pz79/n7/f36/Pz9/Pb8+Pv7+/f4+fz3+/v5+f38/fb9/P36/vz/+v///P36/P///vz8//v///z////8//////v7//////z7////+//8////+//8///8/PX49vX4+Pv29vj8+/b5+Pz4+fbz9vH38/b09vT19/f07PL29ff29fX38/j1/fX4+fz5+vn99vz4+Pz7////////////+fz////8///7/////P////z///37+//8/////P////z7////+P///P/8///9///////////////8/P/////////////////////////////////////////////59/f69/f1+fX5+Pr4+Pr7/vn5+fv5+fz4+fX39Pv5+Pn6+Pj59vf29Pv39/n5/fn5+fj8+vv4/Pz8/Pn///z5//z5+f/5/Pn8/Pz8/////P///Pz///38/////////f////////////////////////////////////////////////////////////////////////////////////////////////////n7/Pn39vn4+v77+fn7+Pz3/Pj59vf59vbx+fP39/f69Pr5+PP39/z2+vj6+fj69/X79fX09vfz8/n09/n8+fr2/Pn5+/r1+/v59vn2/Pb5+fz5+f36/Pv3/P/9+vr9///8//39+f////n5/P/////8/f///P/////////9//////z//////////f////////////////////////////v////////////////////////////////////////////////////////////////9+Pn//v388/L29u/u8PH0+fn28vj59fj69PTw7/X38/Lw9fv+/vv7/v///f////3//fr4/f719/T09vD09vX07/Ty9fDv8PL29ef2+v73+ffs6vb27uj17/nz7/X09vLv7vv//ff////+/f7///349/309vn4+PT38fXx9Pf28/X09/r79////v3////9/P////n69/v39/n7+vn6+v39/fv///3//vz+//v3/P//+fn9/f/8/f///////P///fz/+/3///r8//////////////////////////3//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////Pv+//73/v/++Pn+///////////9/Pr9/fz39fb27vDy9vv08/D8/v/5/////P////7///37/P/79fT27O30/fnx7PT9/v38///8//z//P/7/fn+9/Hv9+Pm7Pn16uDs/P//+P///////Pz//vz6//Tt7/bZ1Nra5eTlz93l9PLo5Pr+/fb///z8/////P////z//v759Ozp7O/o5+zi6uzo4enq5dzv8/Ln8PPx8ers6Ozj4N3p6/Dd4+rl6+7j6vDs/P7//P////////////3////8//Ts7uzr5+zr5+3x7f///////////////////////////////////////////////f/////////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+/v///vv+///+/v7//////////////////////vTx+ff38+zs9Pn9/vn7///////////9/////err6eLl6ujo5uHw7v///f3///b4/f/g4eTZ4+zi3NLf8un8//z8/P/8/9fc293V4N3VyNLp4/z////8///8/Pz///z/2N3Hz9va3dze4tnl6Ozo4unp4enr5eDZ0tjZwtHg//z//P38///9/P//6t/h2tnlxuPt7+vk2Mvc3NzN4tT9//39/f////3////9//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7//v37/P379/j8/f7//f7////////////////////z6/Xq8vnq5vH7//////3/+/3g39Xh3d/Y2f3//f38+fX439jR3tjPxtT5/Pz2//v/+fv4/Pz/9tnRx8vOxbzJ/Pz8/Pz8+vn8/N7f1dTZxdPY3+XZ4ube3t3M09bRztLO5NnYz9XAxPz8/Pz8///90b7N2s3W/P/8/P3////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+//77+/z89fX8/P7//v////////////////////Ly6ujw4t3u//////v8/Pvc083U1dbPzPv8+vr99fX52dDQ0tLHx9D3+/z4/Pj89vz5//nMxsfGzb6+xvj59fn8+ff62NHL2MjX1d/Q393c29nNzsrLz9XRzsvI/Pn5/Pz//fz8///8//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7//vz6/Pz09fz8/v/+////////////////////7/Dm4+7X0ez/////+vzz9sHJzMzHtcLNxsnEzcy8+vTz9Pfy9fW+yMvIyrvTzsjFzML49fTz+fz29Pb28uzNycfPxsTEyfn29vj5+Pr6z8/G17zS0tzP3dzW4NrLxs3Gz9DMyMfI9vf8/fr7/f39/f39//3////9///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+///7+vv99PX7/f7//v/////////////////9/+7x5eHrzMrr/////+7r5uitvbWjn7fCvLe9p6rX4unl2sTf8uvt3dvF2bzBxbvDx8Oy4uzn1c/c8vHt4unmysvMy8LL0c7Iw9rv7vP3+vr49OnP0cHTvdXU29He3dbg3NHG08vNyMjFycb69fv7/f3//fr9/fr//f////3///////3////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+//77+v389PX9/f7///////////////////X7/+/v5+Ttyszs/////9rVyr+nuJWRory5vaalm5XJ4MrCyN/o6tzMyJq/yJyYor+ompq2u6ujvpidr76foK7Nz9Hh5N/hzbCco7nExsvMwMa+y7qgn6PU5eHb6Pj4+vj49+nrytDM0sXZyt7b3+Dg5d3g49bI2dPJzcrTzsvMx+ry/Pj1+v39+/37+v3////+/v///f7//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////Pv8/vX2/P7///7////////////////6+//u1MPM7+fvz9Hv/////9XXsLGSmYyRn5ebprmKrbqmr5yWlKOXpLazqKm20uW00+js7Ku4mJKknZiapsPSx8nBycXKwsXQ+O/z7eLcycXI09DX1drb1dXe2+Tk4+Xm5uXq5NrZ5NjO287R1c7X0cnQysfM5dbq9fX7/f39+vn6/fz7+P39/v3//f3//////////////////////v////////////7////+///8/v///f/////////9/////v/////////+/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+///////////////////v3//////////////////////fv6/v/9/v/////////////9+//01+D08NjY7vP4/////9/gxLGhzrinqp2vrrS6tL6vpbWyscK6x9jn3Ovw8bWl7t7j19jc1N7f4eXj5OTp7e3r6ers7ePY5+XZ1t3U2drX59/u7Pj99/j58u3k397a2trf2ODg3tje3+P3/fr19vj7/f79+/r9/fz9//7//fz+/v7+/P3///3++/z9///7/P7///z+/f39//77/f3//fz//f////78///////+//7///////7///////////z//////////////////////////////////////////////////////////////////////////v///////v///v///v/+/v3////////+/vz+/f37/f79+/79/vz+/v3+/v3+/v///v////79/v3+/f7+/v7+///+/////vz9/f/6+f3///////////37//7++fbn6u732/b//fz9/v/l6trG4865t8XBvMi/urm/xM3J1OTs4/Tn5uzq6Obu7O3s8ezu6+jn6+T05u/e39/Y3+Dh393q5d7o593n5dvg4eDf5+L0+fjp5+3g4uPh4eLm7Ozk6fL68/v49/Hz7vD3+/Lw/P76+/f49vfz+fn19/f7+vv8+/r4+/z5/Pv9/P79/f38/P38//v+/f79//7//f/+//3///////7///z////8/////////////////////////////v////////////7////+/////v///////////v///v/////+/f7+/v78/v7+/P77/f38+vz8/fz7+/7+/v38+/v8/Pr5+fz8+/n8/Pv7/Pz8+/z6/f37+v78/v37/fv9+vz7//z67fz1+Ovm6O345vv59Or+/urk19zJxNHGxcrW5ufx7O7v7+nu8ejk5OXr6Orm6+3z7+nu5+bk6OPn6PHh6Ofm4+Xl4ebn5uzm7Onz8ebn6erv8O70+/X27PLu6/P19vP28ff9/fr29fr6+vz9/P38//v8/v/8//3//fv7/////v/9/P/////////////////9///////9/fz////8/////P78//7+/v/7/v7//P79/fr8+/7+/vz//v79/fv+/P37+v/5+vv67u/29vr7+fz8+/n9/vn8+Pj6+vn2+Pb6+Pn1+vv6+Pn5/Pn89O7d0PHw5Onm5+Xo7e3j8O3t8PDx8fHq7+no7Orm5ufn5uvm6+Xp6uvm7+vx6vPv8O/n8Oru7O/o7/f09PLz7vH19fj29/r49Pv5+vf8+v76/f38+f/8+vn//P/6//37/f////3//f3+///////////8//z+//////z////8///////8//z+/v/9/vz+/v78///9+/7+/fv9/f3+/v3+/fv6+Pv7+fr9+Pz7/fn6+fj5+fX59fr4/Pf99/j4+PX39vf19vf39Pj4+fX3+Prs8fDy6u3x8e3w7u/t7ejq5OHq5O7r6Ozu8Oru8fDp6Onk5ubo5+zo7+rn5+jg7O3p6Oro8Onu7O/s8u/2+PP08PD09/X39/X3+fL4+fn5//38+f36/fn///38/////P/9/P3////9///9///9/P///////P///////////////P/8/////P////7///78/v7//v7+/fz+/fz+/Pz9/v79/fz7+/n89vr5/Pr7+fv39fb48vj49vX59fT28/P09fTy8/L28/P19/b28fTz8uzt5+bp6Onr6uno5OLi5+Dk3ejl3+Py5unb4uPZ4Ojl6uTt6OXk5+Pm6ujo7vLz7Ovu8uj28Pj38vHz8Pn3+fX1+vr49vn8+vz7/f36/fr9/P/+/fz//f39/////f////3////+///+//////////z//////v3/+////v79/P/6/v/+/P35/fr9+v79/v78+vz6+Pn5+Pj5+fn69fXz9fnx9vfx7uvx7fDv7vXx8O3w8fLy8/Lt8PTs8PPt3MbW3Nvc17ja1tPR3NzN3N/a0OTh5dfh5Nzc38rM1tna4d3Yzdbc4NTP2una1t3j3tzc3tvd5+TgxuLj29/Z4+Xp8OXq8u3s5Obe5uPi5ujx6fHw7PXy9Onz7fP28Pb29vn28vT49/v4+/v59/36/fv9/fv4/v78/vr9//z+/f3//f7///39/P///v///P/8//7////9//z//v///v3+///9/vz+/vz///z8/v7//f7+/Pz5+v77/Pv/+vv6+vf79vz19PHt9fjv9/f47Ozs6ert6Ovx6u3t8/Dp7unq7u3s6O7o6OX+/v7+/v/9/Pv9/vv69/v+///+/f7///////////z9///9/Pv///////////////////7//////vz47fb5/Pzt7vnu4+Dt+fj78vP6+/zz5Ovw+Pji2tXg6uDZ0+Tu9ez6+Pr19/n9/Pnx6ODw+NrT2dzVz9Lj29jP0uXz7uT6/Pf09Pf7++/i2uzY0M7TzNfN2NHPvsji7eTU9vn08ez2+vvm3uDdzNDG09TTyM7Pz8nSw8jHxL/R0cnE1OPv8vP4+/Tu6fP7++Pb1Mjt8Pj69e3z9/jm7vL4+/f2+/n28/j7+fn8+/n4/Pr7+/79+/r9/P39//7+/v/9/f3///7+/v/9/f/////9//z+//////3//P/////////9//7+//7////9/P78/P7+/Pz+/vz8+v37+v37+fn0+fv3+Pfw8fLv9Pfx7fLz+fXg4ubi5uno5+js7u3p4+bn6uXh6+Xk5Oze4+rl6uX68fX6/frv7ujs8uvj4+jv8uvk4ub1+fr27Pb9//7///////35+/799fH1+efj7/T38evm9/v++v/+/////////v3/+/b57Ozs7/Hu6ubr8/f06fv+///////////////5+vPy7Pb49f////////////////r89fP5/Pv18//////////////+/v37+Pz+//z6+v/////////+/v////79/f7+/v75+f778vH4//3+/vz+/////v3+/v///fz8/frx5PDf7PXa2en9/P3+//r8/f/8//v209HJ0c/TzMv7+P/6/vr//Pz42cfE0NDJyMv9+/z8/f3//M/Dv8bMuL7J+/7+/v79///FqMrKt8vGwbXHyby4uv39//39/P//yMy+yf37/v77/P///Pv+/vv9///++/79/P7//v7+/v39///+/v7+//3////+/////v////7//////////////////v/////////+///////+/v7////+/v3+/f39/f39/f3+//z9+vj7+vr++/f2+Pr39fru6u3z8vHs9u728Pb0+PHt7enl6uTu7OzZ5Obc1eXu4+bh2tnf59vg4+Di5OTn4drc3u3h5PL08efVyMzZ2svI4+HT3d7Qy8zX6fXq8fr7+uDT3ubO0tDV2NTLy83V3uPZyej09uX1/v/+///////79v796uHb2tnSzdXb3eDU0Nne5OX6/v/+///////+4+HZ0t/e5eTb1ODm///////////l4eLb5t3n5N7i///////////r7ezr5ejs7O/u5+z///////////Lz9fPx8/T4/////////////fn+/vz5+Pv+/f///////////////f///////v////////7//vv38fv77Pb97PD1/f///////////v3//uze2Obm1s/k//7///z8/P/PycfHyMvHxvz79fX8//j5+PzNyMbIyMvP0vj1+PX8///2zcXLy8i7ztH8/P/59vz9/f/9wMvExse8zb/DyPz/////////0cTK2Mm7zdHP1dLK//////////////////////////////////////////////////////////////////////////////////////////7//v///////f3+/////v/8//7//f7+/f38///+/fz///n7+/r5+f39+/r3+vr4+vr69Pb58/ny9+3n7uvu5efo6Ojw9+Tk4dPb5+Tb4Nfd8+DX6OXv4ujx+PLn2sbP2tvd29LH3N3W2+PX4NvW1tTf4M/u6/Tq+v363srJwcy7xszf2NXk0Nbeztna3dDN18+71NHj8Pn3/f/+/v////79//6/0LzFzMi9y8zWwsHJxvz+//////////6/y8PFvsvRx///////////0tHT0NPd1cv//////////tzg5Nrj4+jc///////////r6fH18+jn5u3y8Pr//////////////P3+///5+Pf09v38/f///v///////////fn9/v////////////3///34/Pnt7Pb87+/1/f/////////////l3Nzn58zV5f/////88vXsu8jDwMG+v8jCyMjKysz4+vXr9fz7/PH16d/Z8tLP0NbRx8rMzdjA0+Pfzc/d7/Hr6/bh7Ojw2czd4tPT1uLg6fDq6/P6+vf38OXg6eXr2Njg3/Py+ff9/ff//f39++fe3+rr5eDc5+fg3uPh19Xs4O3w/f////38/////fr/6Nvj6Onq///////9//////37/////////////////v7///7+//////////7///////////////////////7//////v///////////////f/////+/////v/////////////+//3///////3////9//7//fz+//z//v/8/P///P/8//z8/fn7/fv9/fj//Pz8/v/29Pr9+fb5+PTx+vXt9Pn58u7y9fj58+jl7+rz9vT5+vbw+/375vT8/vz9/v7/z82/0NfW+v///v////+1usvQzcvHy8e///////////+7w8TCusDGwsnQu8X//////////9DS3dbUyODg/////////////vDn6vL49u7g4+Lr8vL+/v////3//////////v7////37vr56vP8/fz+/////v/////+/vn9//////////////////33/fnx8Pb97vL5/f/////////+///o3uLq6dDZ7P/////19erry9HG0tLUytXSzdLW+vvl6/j8+/7g2snSycvV2Ojt9fD2/Pr48+jy2+jl8PT49fj9+Pv18ff26/H35vXv8uHz7u7u8e/39fX39vf9/fz7/fn8+PX07/r8/Pb2+vf6+v78/v/9+/r6/v7++v7+//7+/v/8//7///////////7//////////////////v///////f/+///////9//////3///z////8/P///P////z8/P///f/6//z8//z9/////P/5/P/+/fj5/v36+P38/fz9/Pr4+/r9//f2/Pr9+/v4/f/99/z8/v3+/////////v///////////////8zOyd3V3NnS1cj//////////8i90ODcz9Pg2MvW1OTi//////39//////////77+//9/fXt8Pj18dnl5tza9fb2/f/9/f39///////////+/f358fnq9fv7/f3////++vz+///////9+/v99fr/8vj6//////////////////bx6PDu4+ry////////9/z05uP38eTf1+rn3Off6Ojv5ez0+P/q+/7i2Nru9vf38/j7+fb6+/z9+fX6+fr5+//++/r9/fn9/f/+//7//vz+/P7///////////7//P/+/f///v7+/////v/////+//39///+/f/////9///9///9//3//v///f39/f/8///8/Pz//fz////8/P/8///8/fz9//r9/P/8/Pz//fz//v/6/f//+f7+///9///////9///////////////8//////////z///////z8///////8/P/X2v3///z5+v////38+fz8/PPx8/b19uve6Pnw3urr1+nn3+Xp6vH08/b1+vz9+fn8////+f///f308e/w+Pr9///////////////89/v+7/38/////////fz4/fPp+urw9Pn8/P78+/38/v3+/v7+///8/P7+///////+///+/v7//v79/v////79//////7///7+/v/9/f3+/P/+/fz+//7//vz+/f/+/f39/P39//79/f///fr6/P/9/fz////8+f/4/Pz4+vz///n9///8//z//P/9/Pz//f/9/Pv8//7//P/8/P7///v9///////////////////////////////////7//z////7///8+/z7/Pv8/PT7+/j4+Pj4+/j8/P/89vn4+fT0+Pv7+PH47vD48ezx8vT4+PXy+Pj8+fX8/Pz8/Pfw6/fp8vH37evv8/Tr8u/x9fX8//3///z5/P7+///+/v/+/v7+/P79//79/v/+/v38+v38+/v8/P38/f39/P3+/f/9/fr7+/j6/f37+vv7+vr9//v9/fr6+vr4+Pr9/fr3//38+fD39/r69vn2/fr5+vr89vn5/Pz4+//5///8+vf8//r9/P/8/P38/P/9/////v/9/P3+/f///////////////////////P///////f38/Pv///z8/Pj7+fz8+/j3/Pz7/Pjw9vr6+vn9/fn68/f5/Pr19fT3+Pfz9Pj7+Pf8+ff5+Pj2/Pf37vT3+PDz+Pfx/PDy5d7i7ufo5+vw9fL19/b5+Pb3+fDm7Onv9vz/9vj/+/r8+fzy9vz8/P38///9/Pv9+/79/Pv+//7///78//////////////////////////7////////9/f////z////////8/f///Pz+/Pr9//36+/79/v/9/fz///3+/v////3+/f//+vj///n9/f37/fPw9PHr8fLm7fDq7ezt9fD08/z0+v329+/18vj3+Pr7/f3+/vz9//r////////////////////////////////////////////////////////////////////////////+/////////P////3////////////+/v7///7+//Tz9Pj39vDr9fbs6/P28fX99/3//f3z+vL5+/n9/P3///3/+//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////5+/r7+/r4+fz7+f7//f79/v36//7+///////////////////////////////////8///7//v///z/////////////+/z///z8/////P///////////////f////z////////////////////////////////+/f7+/f////7+/////v///v///////////////////////////////////////P/////8////////+//////7////+////////P////v///z//////P/8///////8/////////////////////////////////////////////////////////////////////////P/8////+////////Pz//////////////////////////////////////////////////////w=='),c=>c.charCodeAt(0));if(restAO.length!==N)throw Error('HARVEST_REST_AO_LAYOUT');
  const uniformCache=new WeakMap();
  const parts=base.map((m,i)=>{const atlas=atlases[i],ex=expansions[i];const rest=new Float32Array(atlas.renderToMaster.length*3),ao=new Float32Array(atlas.renderToMaster.length);for(let k=0;k<atlas.renderToMaster.length;k++){const j=atlas.renderToMaster[k]*3;rest.set(m.positions.slice(j,j+3),k*3);ao[k]=i===0?restAO[atlas.renderToMaster[k]]/255:1;}ex.fill(Array.from({length:m.positions.length/3},(_,j)=>m.positions.slice(j*3,j*3+3)));const texture=library.createTexture2D({width:atlas.width,height:atlas.height,pixels:atlas.pixels,filter:'LINEAR'});library.createMaterial({kind:'TEXTURED',texture,baseColor:[1,1,1,1]});const mesh=device.createMesh({vertexCount:ex.pout.length/3,indices:atlas.indices,attributes:[{name:'aPosition',size:3,data:ex.pout,dynamic:true},{name:'aNormal',size:3,data:ex.nout,dynamic:true},{name:'aUV',size:2,data:atlas.uvs},{name:'aRest',size:3,data:rest},{name:'aAO',size:1,data:ao}]}),node=scene.createNode({scale:[scale,scale,scale],position:[offsetX,offsetY,offsetZ]});
  let prior=null;
  directPrograms.set(mesh,{program,beforeDraw(gl,h){const u=n=>{const loc=gl.getUniformLocation(h,n);if(loc===null)throw Error('HARVEST_LIT_UNIFORM_'+n);return loc};let locs=uniformCache.get(h);if(!locs){locs=['uTexture','uLightDirection','uLightColor','uAmbient','uIntensity','uSurface'].map(u);uniformCache.set(h,locs);}const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);prior={active,binding:gl.getParameter(gl.TEXTURE_BINDING_2D)};gl.bindTexture(gl.TEXTURE_2D,texture.gpu);gl.uniform1i(locs[0],0);gl.uniform3fv(locs[1],light.direction);gl.uniform3fv(locs[2],light.color);gl.uniform1f(locs[3],light.ambient);gl.uniform1f(locs[4],light.intensity);gl.uniform1f(locs[5],i===0?0:i<3?1:2);},afterDraw(gl){if(prior){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,prior.binding);gl.activeTexture(prior.active);prior=null;}}});

    scene.setRenderable(node,{mesh,program,bounds:{center:[centerX,1.2,centerZ],radius:10},cull:'NONE'});return mesh;
  });
  const paws=Object.keys(sole.patch);const segments=24, per=1+2*segments, count=per*4;
  const shadowP=new Float32Array(count*3),opacity=new Float32Array(count),indices=[];
  for(let p=0;p<4;p++){let a=p*per;for(let k=0;k<segments;k++){const j=(k+1)%segments,b=a+1+k,c=a+1+j,d=a+1+segments+k,e=a+1+segments+j;indices.push(a,b,c,b,d,e,b,e,c);}}
  const packedShadow=(p,a)=>{const out=new Float32Array(a.length*4);for(let i=0;i<a.length;i++){out[i*4]=p[i*3];out[i*4+1]=p[i*3+1];out[i*4+2]=p[i*3+2];out[i*4+3]=a[i];}return out;};
  const shadowProgram=device.createProgram({...shadowShaders(device.backend),vertexSource:shadowShaders(device.backend).vertexSource.replace('vec3 aPosition;','vec4 aPosition;').replace(/(?:attribute|in) float aOpacity;/,'').replace('vOpacity=aOpacity;','vOpacity=aPosition.w;').replace('vec4(aPosition,1.0)','vec4(aPosition.xyz,1.0)'),fragmentSource:shadowShaders(device.backend).fragmentSource.replace(".13,.115,.085,clamp(vOpacity,0.0,.22)",".10,.075,.052,clamp(vOpacity,0.0,.42)")});
  const castN=48, castStride=1+2*castN, castCount=2*castStride, castP=new Float32Array(3*castCount),castA=new Float32Array(castCount),castI=[];
  for(let j=0;j<castN;j++){let k=(j+1)%castN,a=1+j,b=1+k,c=1+castN+j,d=1+castN+k;castI.push(0,a,b,a,c,d,a,d,b);const q=castStride;castI.push(q,q+a,q+b,q+a,q+c,q+d,q+a,q+d,q+b);}
  const castMesh=device.createMesh({vertexCount:castCount,indices:new Uint16Array(castI),attributes:[{name:'aPosition',size:4,data:packedShadow(castP,castA),dynamic:true}]});
  const castNode=scene.createNode();scene.setRenderable(castNode,{mesh:castMesh,program:shadowProgram,pass:'TRANSPARENT',cull:'NONE',bounds:{center:[startX,0,startZ],radius:12}});directPrograms.set(castMesh,shadowProgram);
  const shadowMesh=device.createMesh({vertexCount:count,indices:new Uint16Array(indices),attributes:[{name:'aPosition',size:4,data:packedShadow(shadowP,opacity),dynamic:true}]});
  const shadowNode=scene.createNode();scene.setRenderable(shadowNode,{mesh:shadowMesh,program:shadowProgram,pass:'TRANSPARENT',cull:'NONE',bounds:{center:[startX,0,startZ],radius:12}});directPrograms.set(shadowMesh,shadowProgram);

  let last=null,lastStaticKey=null,lastSample=null,livingSignals=[0,0,0,0],livingYaw=1;const living=makeLivingRest(body);
  const worldBody=new Float32Array(N*3),projectedX=new Float64Array(N),projectedZ=new Float64Array(N);
  const blockSize=32,blockCount=Math.ceil(N/blockSize),bounds=new Float64Array(blockCount*4);
  const bellyIds=Array.from({length:N},(_,i)=>i).filter(i=>{const x=body.positions[i*3],y=body.positions[i*3+1],z=body.positions[i*3+2];return Math.abs(x)<.32&&y>.30&&y<.68&&z>-.65&&z<.46;});
  const shadowDirs=Array.from({length:castN},(_,i)=>[Math.cos(i*2*Math.PI/castN),Math.sin(i*2*Math.PI/castN)]);
  function frame(t){
    if(!Number.isFinite(t))throw Error('HARVEST_FIRST_PARTY_TIME_INVALID');t=Math.max(0,Math.min(cycle.duration,t));
    const reference=cycle.resolve(t),staticKey=reference.cacheKey;
    const reuse=staticKey!==null&&staticKey===lastStaticKey,baseSample=reuse?lastSample:cycle.sample(t);const signals=staticKey===null?[0,0,0,0]:livingRestSignals(reference.signalTime??t).map((v,i)=>v*(reference.microMask?.[i]??1)),sameLiving=signals.every((v,i)=>v===livingSignals[i]);livingSignals=signals;livingYaw=Math.cos(baseSample.body.yaw);const sample=living.apply(baseSample,signals);
    const co=Math.cos(sample.body.yaw),si=Math.sin(sample.body.yaw),pos=sample.body.position,rootX=startX+pos[2]*scale,rootZ=startZ-pos[0]*scale;
    const phase=sample.phase;
    if(reuse&&sameLiving){last={...last,time:t,phase,autonomy:reference.autonomy??null,reusedStatic:true,reusedRestPose:true};return last;}
    const eyeP=reuse?[]:eyeSkins.map(s=>s.deform(sample.r.pose).map(v=>[v[0]*co+v[2]*si+pos[0],v[1]+pos[1],-v[0]*si+v[2]*co+pos[2]]));
    const ps=[sample.p,...eyeP];
    for(let j=0;j<ps.length;j++){const e=expansions[j];e.fill(ps[j]);device.updateMeshAttribute(parts[j],'aPosition',e.pout);device.updateMeshAttribute(parts[j],'aNormal',e.nout);}
    for(let i=0;i<N;i++){const v=sample.p[i],k=3*i;worldBody[k]=v[2];worldBody[k+1]=v[1]+sole.offset;worldBody[k+2]=-v[0];}
    const p=worldBody;
    let minBody=Infinity,pawReports={},cx=0,cz=0;
    // Project opposite the existing key light; ratios derived from its vertical component.
    for(let i=0;i<N;i++){const x=offsetX+p[3*i]*scale,y=offsetY+p[3*i+1]*scale,z=offsetZ+p[3*i+2]*scale,h=Math.max(0,y-terrain(x,z));minBody=Math.min(minBody,y-terrain(x,z));const px=x+h*(.82/.94),pz=z+h*(.20/.94);projectedX[i]=px;projectedZ[i]=pz;cx+=px;cz+=pz;}
    cx/=N;cz/=N;castP.set([cx,terrain(cx,cz)+.001,cz],0);castA[0]=.20;
    // Conservative block support bounds. All retained point projections use the same arithmetic as L5.
    for(let b=0;b<blockCount;b++){const start=b*blockSize,end=Math.min(N,start+blockSize);let lx=Infinity,hx=-Infinity,lz=Infinity,hz=-Infinity;for(let k=start;k<end;k++){const x=projectedX[k]-cx,z=projectedZ[k]-cz;projectedX[k]=x;projectedZ[k]=z;lx=Math.min(lx,x);hx=Math.max(hx,x);lz=Math.min(lz,z);hz=Math.max(hz,z);}const i=4*b;bounds[i]=lx;bounds[i+1]=hx;bounds[i+2]=lz;bounds[i+3]=hz;}

    for(let j=0;j<castN;j++){const [dx,dz]=shadowDirs[j];let radius=0;for(let b=0;b<blockCount;b++){const i=4*b,upper=bounds[i+(dx>=0?1:0)]*dx+bounds[i+(dz>=0?3:2)]*dz;if(upper+1e-12<radius)continue;const end=Math.min(N,(b+1)*blockSize);for(let k=b*blockSize;k<end;k++)radius=Math.max(radius,projectedX[k]*dx+projectedZ[k]*dz);}for(let ring=0;ring<2;ring++){const r=radius*(ring?1:.70)+(ring?.065:0),i=1+ring*castN+j;castP.set([cx+r*dx,terrain(cx+r*dx,cz+r*dz)+.001,cz+r*dz],i*3);castA[i]=ring?0:.15;}}
    // Restrained belly occlusion follows the actual lower torso, fading with clearance.
    let bx=0,bz=0,bh=Infinity,loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
    for(const i of bellyIds){const x=offsetX+p[3*i]*scale,y=offsetY+p[3*i+1]*scale,z=offsetZ+p[3*i+2]*scale;bx+=x;bz+=z;bh=Math.min(bh,Math.max(0,y-terrain(x,z)));loX=Math.min(loX,x);hiX=Math.max(hiX,x);loZ=Math.min(loZ,z);hiZ=Math.max(hiZ,z);}
    bx/=bellyIds.length;bz/=bellyIds.length;const ba=.18*Math.exp(-bh*2.8),brx=Math.max(.16,(hiX-loX)*.63)+bh*.09,brz=Math.max(.13,(hiZ-loZ)*.68)+bh*.09;
    castP.set([bx,terrain(bx,bz)+.002,bz],castStride*3);castA[castStride]=ba;
    for(let j=0;j<castN;j++){const [dx,dz]=shadowDirs[j];for(let ring=0;ring<2;ring++){const f=ring?1:.48,X=bx+brx*f*dx,Z=bz+brz*f*dz,i=castStride+1+ring*castN+j;castP.set([X,terrain(X,Z)+.002,Z],i*3);castA[i]=ring?0:ba*.67;}}
    device.updateMeshAttribute(castMesh,'aPosition',packedShadow(castP,castA));
    for(let pi=0;pi<4;pi++){
      const name=paws[pi],ids=sole.patch[name];let x=0,z=0,loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity,min=Infinity,max=-Infinity;
      for(const i of ids){const X=offsetX+p[3*i]*scale,Y=offsetY+p[3*i+1]*scale,Z=offsetZ+p[3*i+2]*scale,c=Y-terrain(X,Z);x+=X;z+=Z;loX=Math.min(loX,X);hiX=Math.max(hiX,X);loZ=Math.min(loZ,Z);hiZ=Math.max(hiZ,Z);min=Math.min(min,c);max=Math.max(max,c);}
      x/=ids.length;z/=ids.length;const contact=sample.plan.legs.find(l=>l.id===name)?.phase==='STANCE',height=Math.max(0,min),rx=Math.max(.055,(hiX-loX)*.60)+height*.11,rz=Math.max(.05,(hiZ-loZ)*.60)+height*.11,alpha=.30*Math.exp(-height*18)+.035*Math.exp(-height*5);
      const base=pi*per;shadowP.set([x,terrain(x,z)+.003,z],base*3);opacity[base]=alpha;
      for(let ring=0;ring<2;ring++)for(let j=0;j<segments;j++){const a=j*Math.PI*2/segments,s=ring?1:.58,X=x+rx*s*Math.cos(a),Z=z+rz*s*Math.sin(a),i=base+1+ring*segments+j;shadowP.set([X,terrain(X,Z)+.003,Z],i*3);opacity[i]=ring?0:alpha*.65;}
      pawReports[name]={contact,min,max,x,z};
    }
    device.updateMeshAttribute(shadowMesh,'aPosition',packedShadow(shadowP,opacity));

    lastStaticKey=staticKey;lastSample=baseSample;
    last={time:t,phase,autonomy:reference.autonomy??null,root:[rootX,offsetY,rootZ],minBody,paws:pawReports,reusedStatic:false,reusedRestPose:reuse,livingRest:signals};return last;
  }
  frame(0);
  return {firstParty:true,candidate:'A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1',duration:cycle.duration,scale,initialBounds,environment,p3Binding:p3Auto?{mode:placement.behaviorMode,sampler:'createAutonomousProgram',version:cycle.plan.version,seed:cycle.plan.seed,plan:cycle.plan}:null,p2Binding:p2Forced?{mode:'P2_FORCED',sampler:'createVerticalProgram',version:'P2-target-revision-v2',investigation:bindP2Investigation(environment)}:null,frame,shadowNode,castNode,inspect:()=>last};
}

// Gen3513: integrated source-native atmosphere in the existing E1/E2 frame.
// Four original painted birds are reconstructed and resampled, never overlaid as duplicates.
// The accepted rabbit overlay CSS translation remains untouched.
function createHarvestCloudPass(device, art) {
  if (art.naturalWidth!==1672 || art.naturalHeight!==941) throw Error('HARVEST_CLOUD_ART_DIMENSIONS');
  const W=1672,H=941,gl=device.gl;
  const texture=device.createTexture2D({width:W,height:H,filter:'LINEAR'});
  const mesh=device.createMesh({vertexCount:6,attributes:[{name:'aArtPixel',size:2,data:new Float32Array([495,0,1605,0,495,245,495,245,1605,0,1605,245])}]});
  const webgl2=device.backend==='WEBGL2',header=webgl2?'#version 300 es\n':'',vin=webgl2?'in':'attribute',vout=webgl2?'out':'varying',fin=webgl2?'in':'varying',sample=webgl2?'texture':'texture2D',output=webgl2?'out vec4 fragColor;':'',color=webgl2?'fragColor':'gl_FragColor';
  const program=device.createProgram({vertexSource:header+`${vin} vec2 aArtPixel;${vout} vec2 vArtPixel;
    void main(){vArtPixel=aArtPixel;vec2 q=aArtPixel/vec2(1672.,941.)-vec2(.18,.01);gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,.9998,1.);}`,
    fragmentSource:header+`precision highp float;${fin} vec2 vArtPixel;${output} uniform sampler2D uArt;uniform float uTime;
    vec3 artAt(vec2 p){return ${sample}(uArt,p/vec2(1672.,941.)).rgb;}
    float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
    float cloudRegion(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.32,1.,length((p-c)/r));}
    // Reconstruct each painted silhouette from local sky above and below its exact box.
    // Only the luminance-deficit footprint is replaced; the rest of the source is untouched.
    vec3 birdSky(vec2 p,vec4 b){
      vec2 uv=(p-b.xy)/b.zw;
      vec3 top=(artAt(vec2(p.x,b.y-2.))+artAt(vec2(p.x,b.y-4.)))*.5;
      vec3 bottom=(artAt(vec2(p.x,b.y+b.w+2.))+artAt(vec2(p.x,b.y+b.w+4.)))*.5;
      return mix(top,bottom,uv.y);
    }
    float birdEdge(vec2 uv){return smoothstep(0.,.10,uv.x)*smoothstep(0.,.10,1.-uv.x)*smoothstep(0.,.10,uv.y)*smoothstep(0.,.10,1.-uv.y);}
    vec3 birdRestore(vec2 p,vec4 b){
      vec2 uv=(p-b.xy)/b.zw;
      if(uv.x<=0.||uv.x>=1.||uv.y<=0.||uv.y>=1.)return vec3(0.);
      return (birdSky(p,b)-artAt(p))*birdEdge(uv);
    }
    vec4 birdPatch(vec2 p,vec4 b){
      vec2 uv=(p-b.xy)/b.zw;
      if(uv.x<=0.||uv.x>=1.||uv.y<=0.||uv.y>=1.)return vec4(0.);
      vec3 src=artAt(p);
      vec3 sky=birdSky(p,b);
      float edge=birdEdge(uv);
      float mask=smoothstep(.025,.085,lum(sky)-lum(src))*edge;
      return vec4((src-sky)*mask,mask);
    }
    vec3 flock(vec2 p,vec4 box,vec2 pivot,float phase,float t){
      // Exact original pose at zero; common slow glide and individually phased wing strokes.
      vec2 flight=vec2(17.*sin(t*.19)+11.*sin(t*.075),-5.5*sin(t*.17));
      flight+=vec2(3.2*(sin(t*.43+phase)-sin(phase)),2.6*(sin(t*.72+phase)-sin(phase)));
      vec2 q=p-flight;
      float wing=sin(t*4.1+phase)-sin(phase);
      float weight=smoothstep(1.8,box.z*.43,abs(q.x-pivot.x));
      q.y=pivot.y+(q.y-pivot.y)/(1.+.16*wing*weight)-weight*wing*1.05;
      return birdPatch(q,box).rgb+birdRestore(p,box);
    }
    void main(){vec2 p=vArtPixel;vec3 original=artAt(p);
      float support=max(max(cloudRegion(p,vec2(1245.,53.),vec2(44.,22.)),cloudRegion(p,vec2(1335.,35.),vec2(58.,30.))),max(cloudRegion(p,vec2(1441.,44.),vec2(74.,39.)),cloudRegion(p,vec2(1510.,31.),vec2(58.,24.))));
      support=max(support,max(cloudRegion(p,vec2(953.,190.),vec2(51.,13.)),cloudRegion(p,vec2(1010.,176.),vec2(48.,12.))));
      support=max(support,max(cloudRegion(p,vec2(1220.,146.),vec2(58.,10.)),cloudRegion(p,vec2(1311.,133.),vec2(56.,14.))));
      support=max(support,cloudRegion(p,vec2(1483.,125.),vec2(64.,9.)));
      float luma=lum(original);float cloud=smoothstep(.51,.73,luma)*smoothstep(-.12,.08,original.r-original.b);
      float alpha=support*cloud;
      float t=uTime*.25;float a=p.y*.040+p.x*.013,b=p.x*.037-p.y*.022;
      vec2 shift=vec2((sin(a+t*.75)-sin(a))*8.0+(sin(b-t*.41)-sin(b))*5.4,(sin(b*.75+t*.52)-sin(b*.75))*2.0+(sin(a*.5-t*.63)-sin(a*.5))*1.6);
      vec3 moved=artAt(p+shift*support);
      // Two depth strata move at different speeds, with subdued tonal variation rather than flashing.
      float vapor=(sin(a*.58+t*.62)-sin(a*.58))*.032+(sin(b*.43-t*.37)-sin(b*.43))*.018;
      vec3 cloudDelta=(clamp(moved*(1.+vapor),0.,1.)-original)*alpha*smoothstep(0.,2.,uTime)*.96;
      vec3 flockDelta=vec3(0.);
      if(p.x>510.&&p.x<755.&&p.y>112.&&p.y<232.){
        flockDelta+=flock(p,vec4(552.,158.,43.,31.),vec2(575.,177.),.3,uTime);
        flockDelta+=flock(p,vec4(622.,137.,47.,25.),vec2(647.,154.),1.7,uTime);
        flockDelta+=flock(p,vec4(601.,178.,35.,23.),vec2(621.,193.),2.9,uTime);
        flockDelta+=flock(p,vec4(674.,171.,39.,20.),vec2(694.,183.),4.2,uTime);
      }
      vec3 delta=cloudDelta+flockDelta;
      if(max(max(abs(delta.r),abs(delta.g)),abs(delta.b))<.0015)discard;
      ${color}=vec4(clamp(original+delta,0.,1.),1.);
    }`});
  let uploaded=null,priorTexture=null,priorUnit=null;
  return {submit(pipeline,t){if(t<=0)return;pipeline.submit({mesh,program,pass:'TRANSPARENT',depthKey:100000,cull:'NONE',
      beforeDraw:(g,handle)=>{priorUnit=g.getParameter(g.ACTIVE_TEXTURE);g.activeTexture(g.TEXTURE0);priorTexture=g.getParameter(g.TEXTURE_BINDING_2D);g.bindTexture(g.TEXTURE_2D,texture.gpu);
        // The already authenticated and decoded HTML image is uploaded in the same E1 context.
        // Re-upload on device context restoration (the owned GPU handle changes).
        if(uploaded!==texture.gpu){const flip=g.getParameter(g.UNPACK_FLIP_Y_WEBGL);try{g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,art);}finally{g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,flip);}const error=g.getError();if(error!==g.NO_ERROR)throw Error('HARVEST_CLOUD_TEXTURE_UPLOAD_'+error);uploaded=texture.gpu;}
        g.uniform1i(g.getUniformLocation(handle,'uArt'),0);g.uniform1f(g.getUniformLocation(handle,'uTime'),t);},
      afterDraw:g=>{g.bindTexture(g.TEXTURE_2D,priorTexture);g.activeTexture(priorUnit);}});}};
}

export function createHarvestScene(canvas,{backend='AUTO',reducedMotion=false,onStatus=()=>{},illustrationMode=false,cloudArt=null}={}){
  if(!canvas||typeof canvas.getContext!=='function'||!['AUTO','WEBGL1','WEBGL2'].includes(backend)||typeof onStatus!=='function')
    throw new TypeError('HARVEST_OPTIONS_INVALID');
  let device;
  if(backend==='AUTO'){try{device=createNativeWebGLDevice(canvas,{backend:'WEBGL2'});}catch{device=createNativeWebGLDevice(canvas,{backend:'WEBGL1'});}}
  else device=createNativeWebGLDevice(canvas,{backend});
  const pipeline=createNativeFramePipeline(device),scene=createNativeSpatialScene(),library=createNativeMaterialLibrary(device);
  const cloudPass=illustrationMode&&cloudArt?createHarvestCloudPass(device,cloudArt):null;
  let cloudVisible=true;
  const cameraPosition=[14.8,5.9,19.1];
  const yaw=.54,pitch=-.12;
  const cameraRotation=[Math.sin(pitch/2)*Math.cos(yaw/2),Math.cos(pitch/2)*Math.sin(yaw/2),-Math.sin(pitch/2)*Math.sin(yaw/2),Math.cos(pitch/2)*Math.cos(yaw/2)];
  const camera=scene.createCamera({position:cameraPosition,rotation:cameraRotation,fovY:.73,near:.1,far:260,aspect:16/9});
  const materials=new Map(),renderMaterials=new Map(),privateV4DirectEyes=new Map();
  const batches=illustrationMode?new Map():buildPastoral();
  for(const [key,b] of batches){
    if(!b.i.length)continue;
    if(b.p.length/3>65535)throw Error('HARVEST_BATCH_WEBGL1_VERTEX_BUDGET_EXCEEDED_'+key);
    const mesh=device.createMesh({vertexCount:b.p.length/3,indices:new Uint16Array(b.i),attributes:[
      {name:'aPosition',size:3,data:new Float32Array(b.p)},
      {name:'aNormal',size:3,data:new Float32Array(b.n)}
    ]});
    const isWater=b.role===2,isSky=b.role>=4;
    const material=library.createMaterial({kind:isSky?'UNLIT':isWater?'LIT_SPECULAR':'LIT',
      baseColor:b.color,light:isSky?null:{
      direction:[-.45,.88,.45],ambient:isWater?.42:.60,intensity:.60,color:[1,.94,.82],
      ...(isWater?{skyColor:[.67,.79,.83],groundColor:[.23,.34,.22],fillIntensity:.45,specularStrength:.58,shininess:64}:{})
    }});
    const initial=library.makeDrawBinding(material,{modelMatrix:ID,modelViewProjection:ID,cameraPosition});
    const node=scene.createNode(),range=bounds(b.p);
    scene.setRenderable(node,{mesh,program:initial.program,bounds:{center:range.center,radius:range.radius},cull:'NONE'});
    materials.set(node,material);
    renderMaterials.set(mesh,material);
  }
  // Separate first-party native bird meshes; reversible motion never writes world source.
  const birds=[];
  for(let k=0;k<(illustrationMode?0:3);k++){
    const g=geometryBuilder(),size=.25+k*.06;
    g.tri('wings',[0,0,0],[-size,.09,-.11],[-size*1.75,.02,.14]);
    g.tri('wings',[0,0,0],[size,.09,-.11],[size*1.75,.02,.14]);
    const b=g.batches.get('wings');
    const mesh=device.createMesh({vertexCount:b.p.length/3,indices:new Uint16Array(b.i),attributes:[
      {name:'aPosition',size:3,data:new Float32Array(b.p)},
      {name:'aNormal',size:3,data:new Float32Array(b.n)}
    ]});
    const material=library.createMaterial({kind:'UNLIT',baseColor:PALETTE.wings});
    const initial=library.makeDrawBinding(material,{modelMatrix:ID,modelViewProjection:ID,cameraPosition});
    const node=scene.createNode({position:[-4.5+k*1.05,4.0+k*.32,-14.0-k*.5]});
    scene.setRenderable(node,{mesh,program:initial.program,bounds:{center:[0,0,0],radius:1},cull:'NONE'});
    materials.set(node,material);renderMaterials.set(mesh,material);birds.push(node);
  }
  let rabbit=null,disposed=false,playing=!reducedMotion,raf=0,last=0,time=0,frameNo=0,renderCount=0;
  function report(){onStatus({backend:device.backend,frames:renderCount,playing,privateRabbitAttached:Boolean(rabbit),artisticAcceptance:'HOLD'});}
  function resize(width,height,scale=1){
    if(disposed)throw Error('HARVEST_DISPOSED');
    if(!finite(width)||!finite(height)||width<1||height<1)throw Error('HARVEST_SIZE_INVALID');
    const w=Math.min(1920,Math.max(1,Math.round(width*clamp(scale,1,2))));
    const h=Math.min(1080,Math.max(1,Math.round(height*clamp(scale,1,2))));
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    device.viewport(w,h);scene.setCamera(camera,{aspect:w/h});
    render();
  }
  function render(){
    if(disposed)return;
    const view=scene.collect(camera);
    pipeline.beginFrame({clear:{color:illustrationMode?[0,0,0,0]:[.65,.75,.84,1],depth:1},depthMode:'TEST_WRITE',cull:'NONE'});
    for(const cmd of view.commands){
      const direct=privateV4DirectEyes.get(cmd.mesh);
      if(direct){
        pipeline.submit({mesh:cmd.mesh,program:direct.program??direct,first:cmd.first,count:cmd.count,pass:cmd.pass,cull:cmd.cull,depthKey:cmd.depthKey,
          beforeDraw:(context,handle)=>{const loc=context.getUniformLocation(handle,'uMVP');if(loc===null)throw Error('PRIVATE_V4_EYE_MVP_UNIFORM_MISSING');context.uniformMatrix4fv(loc,false,cmd.modelViewProjection);direct.beforeDraw?.(context,handle);},afterDraw:direct.afterDraw});
        continue;
      }
      const material=renderMaterials.get(cmd.mesh);
      if(!material)throw Error('HARVEST_MATERIAL_BINDING_MISSING');
      const draw=library.makeDrawBinding(material,{modelMatrix:cmd.modelMatrix,modelViewProjection:cmd.modelViewProjection,cameraPosition});
      pipeline.submit({mesh:cmd.mesh,program:draw.program,first:cmd.first,count:cmd.count,pass:cmd.pass,cull:cmd.cull,
        beforeDraw:draw.beforeDraw,afterDraw:draw.afterDraw});
    }
    if(cloudVisible&&cloudPass)cloudPass.submit(pipeline,time/1000);
    pipeline.endFrame();renderCount++;
  }
  function tick(now){
    if(disposed||!playing)return;
    const dt=last?Math.min(80,now-last):0;last=now;time+=dt;
    const loopPhase=(time%7500)*TAU/7500;
    for(let k=0;k<birds.length;k++){
      const v=Math.sin(loopPhase+k*1.2);
      const drift=.12*Math.sin(loopPhase+k*.54)-.12*Math.sin(k*.54);
      scene.setTransform(birds[k],{position:[-4.5+k*1.05+drift,4+k*.32+v*.11,-14-k*.5],
        rotation:[0,0,Math.sin(v*.18),Math.cos(v*.18)]});
    }
    if(rabbit?.firstParty){const t=rabbit.p3Binding?Math.min(time/1000,rabbit.duration):(time/1000)%rabbit.duration;frameNo=Math.round(t*120);rabbit.frame(t);render();if(rabbit.p3Binding&&t>=rabbit.duration){pause();return;}raf=requestAnimationFrame(tick);return;}
    if(rabbit?.articulated284){
      frameNo=Math.min(168,time*.12);rabbit.frame(frameNo);render();if(frameNo>=168){playing=false;raf=0;report();return;}raf=requestAnimationFrame(tick);return;
    }
    if(rabbit){
      const next=rabbit.frameCount===180?Math.floor(time/(1000/24))%180:Math.floor(time/135)%17;
      if(next!==frameNo){rabbit.frame(next);frameNo=next;}
    }
    render();raf=requestAnimationFrame(tick);
  }
  function pause(){playing=false;cancelAnimationFrame(raf);last=0;report();}
  function play(){if(disposed)throw Error('HARVEST_DISPOSED');if(playing&&raf)return;if(rabbit?.articulated284&&time>=1400){time=0;frameNo=0;rabbit.frame(0);}playing=true;last=0;raf=requestAnimationFrame(tick);report();}
  function attachFirstPartyRabbit(mod,placement){
    if(disposed||rabbit||!illustrationMode)throw Error('HARVEST_FIRST_PARTY_BINDING_NOT_AVAILABLE');
    rabbit=createFirstPartyAttachment({device,library,scene,mod,ground,shadowShaders:privateV6PawShadowShaders,directPrograms:privateV4DirectEyes,placement});
    time=0;frameNo=0;render();report();return Object.freeze({candidate:rabbit.candidate,duration:rabbit.duration,scale:rabbit.scale,initialBounds:rabbit.initialBounds,environment:{sniffWorld:rabbit.environment.sniffWorld,sniffGround:rabbit.environment.sniffGround,anchors:rabbit.environment.anchors},implementation:rabbit.implementation,fallbackReason:rabbit.fallbackReason,p2Binding:rabbit.p2Binding,p3Binding:rabbit.p3Binding});
  }
  function drawFirstPartyRabbit(t,showClouds=true){
    if(disposed||!rabbit?.firstParty||!Number.isFinite(t))throw Error('HARVEST_FIRST_PARTY_NOT_ATTACHED');
    time=clamp(t,0,rabbit.duration)*1000;frameNo=Math.round(time*.12);
    cloudVisible=showClouds;const sample=rabbit.frame(time/1000);render();return sample;
  }
  function attachPrivateArticulated284(source,placement){
    if(disposed||rabbit||!illustrationMode)throw Error('PRIVATE_ARTICULATED_BINDING_NOT_AVAILABLE');
    const attachment=createArticulated284({device,library,scene,source,ground,shadowShaders:privateV6PawShadowShaders,directPrograms:privateV4DirectEyes,ID,placement});
    rabbit=attachment;materials.set(attachment.node,attachment.material);renderMaterials.set(attachment.mesh,attachment.material);time=0;frameNo=0;render();report();return {scale:rabbit.scale,initialBounds:rabbit.initialBounds,sourceEvidence:source.sourceEvidence};
  }
  function drawArticulated284(t){
    if(!rabbit?.articulated284||!Number.isFinite(t))throw Error('PRIVATE_ARTICULATED_NOT_ATTACHED');
    time=clamp(t,0,1.4)*1000;frameNo=time*.12;const sample=rabbit.frame(frameNo);
    const loopPhase=time*TAU/7500;
    for(let k=0;k<birds.length;k++){const v=Math.sin(loopPhase+k*1.2),drift=.12*Math.sin(loopPhase+k*.54)-.12*Math.sin(k*.54);scene.setTransform(birds[k],{position:[-4.5+k*1.05+drift,4+k*.32+v*.11,-14-k*.5],rotation:[0,0,Math.sin(v*.18),Math.cos(v*.18)]});}
    render();return sample;
  }
  function attachPrivateA4(data){
    if(disposed||rabbit)throw Error('HARVEST_PRIVATE_BINDING_NOT_AVAILABLE');
    const attachment=createPrivateRabbit(device,library,scene,data);
    rabbit=attachment;materials.set(attachment.node,attachment.material);renderMaterials.set(attachment.mesh,attachment.material);
    frameNo=0;render();report();
    return 'PRIVATE_A4_IN_MEMORY_BOUND_ARTISTIC_C1_HOLD';
  }
  function attachPrivateM13V4(data){
    if(disposed||rabbit)throw Error('HARVEST_PRIVATE_BINDING_NOT_AVAILABLE');
    const attachment=createPrivateM1349(device,library,scene,data,privateV4DirectEyes);
    rabbit=attachment;materials.set(attachment.node,attachment.material);renderMaterials.set(attachment.mesh,attachment.material);
    frameNo=0;render();report();
    return Object.freeze({status:'PRIVATE_V9_DERIVED_C1_SINGLE_REPAIR_UNACCEPTED',scale:attachment.scale,
      anchor:attachment.worldAnchor,orientationYaw:attachment.orientationYaw,eyes:2,frames:180});
  }
  function drawPrivateM13V4Frame(i){
    if(disposed||!rabbit||rabbit.frameCount!==180)throw Error('PRIVATE_M13_V5_NOT_ATTACHED');
    rabbit.frame(i);frameNo=i;
    // Private deterministic manual review: apply existing native bird motion at
    // the frame's 24 fps timestamp, equivalent to the original tick law.
    // Distinct environmental instants do not imply 180 distinct rabbit rig poses.
    const loopPhase=(i%180)*TAU/180;
    for(let k=0;k<birds.length;k++){
      const v=Math.sin(loopPhase+k*1.2);
      const drift=.12*Math.sin(loopPhase+k*.54)-.12*Math.sin(k*.54);
      scene.setTransform(birds[k],{position:[-4.5+k*1.05+drift,4+k*.32+v*.11,-14-k*.5],
        rotation:[0,0,Math.sin(v*.18),Math.cos(v*.18)]});
    }
    render();
    return Object.freeze({frame:i,renderCount,backend:device.backend,eyes:2,orientationYaw:rabbit.orientationYaw});
  }

  function setPrivateContactShadowVisible(enabled){
    if(disposed||!rabbit||!rabbit.shadowNode||typeof enabled!=='boolean')throw Error('PRIVATE_M13_V6_SHADOW_VISIBILITY_INVALID');
    scene.setVisibility(rabbit.shadowNode,enabled);if(rabbit.castNode)scene.setVisibility(rabbit.castNode,enabled);render();return {visible:enabled,backend:device.backend,renderCount};
  }
  function dispose(){if(disposed)return;pause();disposed=true;scene.dispose();library.dispose();device.dispose();}
  report();
  return Object.freeze({backend:device.backend,resize,render,pause,play,attachFirstPartyRabbit,drawFirstPartyRabbit,attachPrivateArticulated284,drawArticulated284,attachPrivateA4,attachPrivateM13V4,drawPrivateM13V4Frame,setPrivateContactShadowVisible,dispose,
    status:()=>Object.freeze({backend:device.backend,playing,frames:renderCount,privateRabbitAttached:Boolean(rabbit),
      artisticAcceptance:rabbit?.firstParty?'REFINEMENT_CANDIDATE_OWNER_REVIEW_PENDING':'HOLD',candidate:rabbit?.candidate??null,sceneType:illustrationMode?'SOURCE_ART_HYBRID_NATIVE_CHARACTER_V10':'NATIVE_PASTORAL_V9_C1_DERIVED_TRIAL',publicationAuthorized:false})});
}


/* PRIVATE_URL_BACKED_INTEGRATION_ONLY: bounded SHA256 asset loader; NOT a release. */
/**
 * Harvest A4 V10: PRIVATE preintegration loader.
 * Does not grant artist acceptance, public hosting, upload, merge or publication.
 * Decodes exactly the author-preserved V9 buffers, after verifying every byte digest.
 * The caller must supply an authorized private readBytes(fileName) function.
 */
const VECTOR_REQUIREMENTS=Object.freeze([
  ['bodyPositions','body_positions.f32','Float32Array',760860],
  ['bodyNormals','body_normals.f32','Float32Array',760860],
  ['eyePositions','eye_positions.f32','Float32Array',4095360],
  ['eyeNormals','eye_normals.f32','Float32Array',4095360],
  ['eyeColors','eye_colors.f32','Float32Array',22752],
  ['eyeFade','eye_fade.f32','Float32Array',7584],
  ['uvs','body_uv.f32','Float32Array',2818],
  ['indices','body_indices.u16','Uint16Array',6792],
  ['atlas','coat_rgba8.bin','Uint8Array',262144],
  ['stanceTransforms','stance_node_180x7.f32','Float32Array',1260],
  ['shadowPositions','shadow_positions_180.f32','Float32Array',131220],
  ['shadowOpacity','shadow_alpha_180.f32','Float32Array',43740],
  ['shadowIndices','shadow_indices.u16','Uint16Array',1260],
]);

function check(ok, reason) { if (!ok) throw new Error('HARVEST_V10_'+reason); }
function expectedBytes(type,n) { return n*({Float32Array:4,Uint16Array:2,Uint8Array:1}[type]); }
function byteView(value) {
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer,value.byteOffset,value.byteLength);
  throw new Error('HARVEST_V10_READ_BYTES_TYPE');
}
async function sha256(bytes){
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
function validateManifest(m){
  check(m && m.schema==='HARVEST_A4_V10_SOURCE_ART_PRIVATE_ASSET_MANIFEST_V1','SCHEMA');
  check(m.scope==='PRIVATE_PREINTEGRATION_NO_PUBLIC_ASSET_RELEASE','SCOPE');
  check(m.sourceHead==='12e04206407aae29334b33bccd6c86a38679a9fa','SOURCE_HEAD');
  check(m.ownerArtisticDisposition==='PENDING_C1_HOLD','C1_NOT_HOLD');
  check(m.publicAssetReleaseAllowed===false && m.mergeAllowed===false && m.publicationAllowed===false,'UNAUTHORIZED_RELEASE');
  check(m.frameCount===180 && m.fps===24 && m.durationSeconds===7.5,'FRAME_CONTRACT');
  check(m.art?.file==='approved_harvest_backdrop_UNMODIFIED_PRIVATE.png' && m.art.width===1672 && m.art.height===941 && Number.isInteger(m.art.bytes) && m.art.bytes>0,'ART_IDENTITY');
  check(Array.isArray(m.buffers) && m.buffers.length===VECTOR_REQUIREMENTS.length,'BUFFER_COUNT');
  for(let i=0;i<VECTOR_REQUIREMENTS.length;i++){
    const r=m.buffers[i],e=VECTOR_REQUIREMENTS[i];
    check(r?.key===e[0]&&r?.file===e[1]&&r?.type===e[2]&&r?.length===e[3]&&r?.bytes===expectedBytes(e[2],e[3]),'BUFFER_LAYOUT_'+e[0]);
    check(/^[a-f0-9]{64}$/.test(r.sha256),'BUFFER_DIGEST_FORMAT_'+e[0]);
  }
  check(/^[a-f0-9]{64}$/.test(m.art.sha256),'ART_DIGEST_FORMAT');
}
export async function loadHarvestV10PrivateAssets(manifest,readBytes){
  validateManifest(manifest);
  check(typeof readBytes==='function','READER_REQUIRED');
  const assetData={schema:'PRIVATE_A4_M13_V9_180_FRAME_C1_SINGLE_REPAIR'};
  for(const item of manifest.buffers){
    const bytes=byteView(await readBytes(item.file));
    check(bytes.byteLength===item.bytes,'BYTE_LENGTH_'+item.key);
    check((await sha256(bytes))===item.sha256,'HASH_'+item.key);
    const clone=bytes.slice();
    const t=item.type==='Uint8Array'?new Uint8Array(clone.buffer)
      :item.type==='Uint16Array'?new Uint16Array(clone.buffer)
      :new Float32Array(clone.buffer);
    check(t.length===item.length,'ARRAY_LENGTH_'+item.key);
    if(item.type==='Float32Array'){
      for(let i=0;i<t.length;i++)check(Number.isFinite(t[i]),'NONFINITE_'+item.key+'_'+i);
    }
    assetData[item.key]=t;
  }
  const art=byteView(await readBytes(manifest.art.file));
  check(art.byteLength===manifest.art.bytes,'ART_BYTES');
  check((await sha256(art))===manifest.art.sha256,'ART_HASH');
  check(art.length>32 && art[0]===137 && art[1]===80 && art[2]===78 && art[3]===71,'ART_NOT_PNG');
  const dv=new DataView(art.buffer,art.byteOffset,art.byteLength);
  check(dv.getUint32(16)===manifest.art.width && dv.getUint32(20)===manifest.art.height,'ART_DIMENSIONS');
  return Object.freeze({assets:assetData,approvedIllustrationPNG:art.slice(),sourceHead:manifest.sourceHead,frameCount:180,ownerC1:'HOLD'});
}

/** A URL-backed reader only; no publication or hosting authority is implied. */
export function authorizedPrivateFetchReader(base,fetchImpl=fetch){
  check(typeof base==='string' && base.startsWith('/') && !base.includes('..') && base.endsWith('/'),'PRIVATE_BASE_REQUIRED');
  return async(file)=>{
    check(/^[a-zA-Z0-9._-]+$/.test(file),'UNSAFE_FILE_NAME');
    const r=await fetchImpl(base+file,{credentials:'same-origin',cache:'no-store',redirect:'error'});
    check(r.ok,'ASSET_UNAVAILABLE_'+file);
    return new Uint8Array(await r.arrayBuffer());
  };
}
