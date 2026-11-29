// Gen3501: authenticate exact first-party module and unchanged artwork before attachment.
// Legacy loader is retained only for the existing rollback consumer.
const manifestHash='8b373bd4b7b12ad348d02855b3303721d08cecf5a6252f6cb0d0f51727009866';
const legacyAllowed=['art.png','hop-poses.json','source/scene.gltf','source/scene.bin','source/textures/Main_baseColor.png'];
const fail=(why)=>{throw Error('HARVEST_ASSET_'+why)};
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
async function authenticate(base,read,firstParty){
 const root=new URL(base);if(root.protocol!=='https:'||root.username||root.password||root.search||root.hash||!root.pathname.endsWith('/'))fail('HTTPS_BASE_REQUIRED');
 if(typeof document!=='undefined'&&(!globalThis.isSecureContext||root.origin!==location.origin))fail('SECURE_SAME_ORIGIN_REQUIRED');
 if(!globalThis.crypto?.subtle)fail('WEBCRYPTO_REQUIRED');
 async function get(name,max,expectedMime){
  const u=new URL(name,root);if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname))fail('ORIGIN');
  const r=await read(u.href,{credentials:'same-origin',redirect:'error',cache:'no-store',mode:'same-origin',signal:AbortSignal.timeout(20000)});
  if(!r.ok||r.status!==200||r.redirected||r.url!==u.href)fail('RESPONSE_'+name);
  const type=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();if(!expectedMime.includes(type))fail('TYPE_'+name);
  if(!r.body)fail('BODY_'+name);const reader=r.body.getReader();let chunks=[],length=0;try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max)fail('LENGTH_'+name);chunks.push(value)}}finally{await reader.cancel();reader.releaseLock()}
  const b=new Uint8Array(length);let off=0;for(const c of chunks){b.set(c,off);off+=c.length}return b;
 }
 const raw=await get('asset-manifest.json',4096,['application/json']);if(await digest(raw)!==manifestHash)fail('MANIFEST_HASH');const outer=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
 if(outer.schema!=='HARVEST_FIRST_PARTY_ASSET_MANIFEST_v1'||outer.candidate!=='A7/R8b/C13m2-GH1-RS1-LR1/M8-L5S1-P4c-C1'||outer.durationSeconds!==30.8)fail('MANIFEST_SCHEMA');
 const m=firstParty?outer:outer.legacyRollback,allowed=firstParty?['art.png','first-party-rabbit.c12.mjs']:legacyAllowed;
 if(!m||(!firstParty&&(m.schema!=='HARVEST_284_PREPUBLICATION_ASSET_MANIFEST_v1'||m.candidate!=='repair003-owner-KEEP'))||Object.keys(m.files).sort().join('|')!==[...allowed].sort().join('|'))fail('MANIFEST_SCHEMA');
 const verified=new Map();for(const n of allowed){const e=m.files[n];const types=n.endsWith('.gltf')?['model/gltf+json','application/json','application/octet-stream']:n.endsWith('.mjs')?['text/javascript','application/javascript','application/octet-stream']:[e.mime];const b=await get(n,e.bytes,types);if(b.length!==e.bytes)fail('LENGTH_'+n);if(await digest(b)!==e.sha256)fail('HASH_'+n);verified.set(n,b)}
 const art=verified.get('art.png');const dv=new DataView(art.buffer);if(dv.getUint32(0)!==0x89504e47||dv.getUint32(4)!==0x0d0a1a0a||dv.getUint32(16)!==1672||dv.getUint32(20)!==941)fail('ART_DIMENSIONS');
 if(firstParty){
  const bytes=verified.get('first-party-rabbit.c12.mjs');
  // Import only authenticated in-memory bytes. No second request, no legacy fallback.
  const moduleURL=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
  let rabbitModule;try{rabbitModule=await import(moduleURL)}finally{URL.revokeObjectURL(moduleURL)}
  const required=['orient','buildRabbit','makeRabbitRig','continuousInfluences','buildGaitBind','makeSoleAdapter','makeCycle','buildOcularGlobe','buildRabbitVibrissae','buildSurfaceAtlas','bodyPigment','eyePigment','vibrissaPigment'];
  if(!required.every(n=>typeof rabbitModule[n]==='function'))fail('FIRST_PARTY_EXPORTS');
  return Object.freeze({candidate:m.candidate,durationSeconds:m.durationSeconds,placement:Object.freeze({...m.placement}),artBytes:art.slice(),rabbitModule});
 }
 const json=n=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(verified.get(n)));const gltf=json('source/scene.gltf');const hop=json('hop-poses.json');if(gltf.buffers.length!==1||gltf.buffers[0].uri!=='scene.bin'||gltf.buffers[0].byteLength!==verified.get('source/scene.bin').length||gltf.images.length!==1||gltf.images[0].uri!=='textures/Main_baseColor.png'||hop.frames.length!==169||m.durationSeconds!==1.4)fail('ASSET_LAYOUT');
 // The verified bytes, not a second network request, are supplied to the original sampler.
 return Object.freeze({placement:Object.freeze({...m.placement}),artBytes:art.slice(),fetchVerified:async n=>{if(typeof n!=='string'||!n.startsWith('./')||!verified.has(n.slice(2)))fail('UNLISTED_RESOURCE');return new Response(verified.get(n.slice(2)).slice(),{headers:{'Content-Type':m.files[n.slice(2)].mime}})}});
}

export function authenticateAssets(base,read=globalThis.fetch){return authenticate(base,read,false)}
export function authenticateFirstPartyAssets(base,read=globalThis.fetch){return authenticate(base,read,true)}
