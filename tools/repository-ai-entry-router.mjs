#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const GEN3096_OPERATION_ID = 'H_EARTH_SPATIAL_FRAME_SELECTION_20261104_001';

const LEGACY_RELATIVE = 'tools/repository-ai-entry-router.v3-legacy.mjs';
const STATIC_VERIFIER = 'tools/static-editorial-micro-verifier.v1.mjs';
const STATIC_CONTENT_EXTENSIONS = new Set(['.html', '.htm', '.md', '.txt']);
const STATIC_PRESENTATION_EXTENSIONS = new Set(['.css']);
const EXECUTABLE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.wasm', '.py', '.rb', '.php', '.sh', '.bash', '.zsh', '.ps1']);
const AUTHORITY_PREFIXES = ['.github/', 'tools/', 'control-plane/', 'governance/', 'evidence/'];
const STATIC_TASK_TOKENS = ['COPY', 'TEXT', 'EDITORIAL', 'WORDING', 'LABEL', 'INSTRUCTION', 'INSTRUCTIONS', 'TYPO', 'PUNCTUATION', 'CONTENT', 'HEADLINE', 'DESCRIPTION'];
const PRESENTATION_TASK_TOKENS = ['STATIC', 'PRESENTATION', 'ORDER', 'SPACING', 'TYPOGRAPHY', 'COLOR', 'MARGIN', 'PADDING', 'LAYOUT', 'VISUAL'];
const RUNTIME_TASK_TOKENS = ['RUNTIME', 'BEHAVIOR', 'BEHAVIOUR', 'NAVIGATION', 'STATE MACHINE', 'STATE-MACHINE', 'EVENT', 'HANDLER', 'GESTURE', 'ROUTING', 'ROUTE', 'CONTROLLER', 'RENDERER', 'AUTHORITY', 'DOM REPARENT', 'REPARENT', 'POINTER', 'HIT TARGET', 'HIT-TARGET', 'KEYBOARD', 'FOCUS'];
const CSS_RUNTIME_TOKENS = ['POINTER-EVENTS', 'DISPLAY', 'VISIBILITY', 'Z-INDEX', 'POSITION:FIXED', 'POSITION: FIXED', 'TOUCH-ACTION', 'USER-SELECT'];

const CINEMATIC_TASK_TOKENS = ['CINEMATIC', 'FILM', 'VIDEO', 'PLAYBACK'];
const NON_INTERACTIVE_TASK_TOKENS = ['NON-INTERACTIVE', 'NONINTERACTIVE', 'PRESENTATION-ONLY', 'PRESENTATION ONLY'];
const WEBSITE_AUTHORITY_TASK_TOKENS = [
  'NAVIGATION', 'ROUTING', 'ROUTE', 'CONTROLLER', 'AUTHORITY',
  'DOM REPARENT', 'REPARENT', 'GESTURE', 'POINTER', 'HIT TARGET', 'HIT-TARGET',
  'KEYBOARD', 'FOCUS', 'ANALYTICS', 'APPLICATION STATE', 'SHARED STATE', 'GLOBAL STATE'
];
const WEBSITE_AUTHORITY_PATH_TOKENS = [
  'controller.', '/navigation/', 'navigation.', '/router/', 'router.',
  '/analytics/', 'analytics.', 'readiness-context', 'capability-carousel',
  'mirrorland-window', 'compass.crystals'
];

function die(message, code = 1) { process.stderr.write(`${message}\n`); process.exit(code); }
function discoverRoot(start) { let current = path.resolve(start); while (true) { if (fs.existsSync(path.join(current, 'AI_ENTRYPOINT.json'))) return current; const parent = path.dirname(current); if (parent === current) die('REPOSITORY_ENTRYPOINT_NOT_FOUND:AI_ENTRYPOINT.json'); current = parent; } }
function consumeValue(argv, index, token) { const value = argv[index + 1]; if (typeof value !== 'string' || value === '' || value.startsWith('--')) die(`MISSING_ARGUMENT_VALUE:${token}`); return value; }
function parseArgs(argv) { const parsed = { paths: [], pathsFile: null, task: '', mutationIntent: false, output: null, selfTest: false }; for (let i = 0; i < argv.length; i += 1) { const token = argv[i]; if (token === '--path') { parsed.paths.push(consumeValue(argv, i, token)); i += 1; } else if (token === '--paths-file') { parsed.pathsFile = consumeValue(argv, i, token); i += 1; } else if (token === '--task') { parsed.task = consumeValue(argv, i, token); i += 1; } else if (token === '--mutation-intent') parsed.mutationIntent = true; else if (token === '--output') { parsed.output = consumeValue(argv, i, token); i += 1; } else if (token === '--self-test') parsed.selfTest = true; else if (token === '--intake-availability-receipt') i += 1; else die(`UNKNOWN_ARGUMENT:${token}`); } return parsed; }
function normalizeRepositoryPath(value) { const slash = String(value ?? '').trim().replaceAll('\\', '/').replace(/^\.\/+/, ''); if (!slash || slash.startsWith('/') || slash === '..' || slash.startsWith('../') || slash.includes('/../')) die(`INVALID_REPOSITORY_PATH:${value}`); return slash.replace(/\/+/g, '/'); }
function collectPaths(root, parsed) { const paths = [...parsed.paths]; if (parsed.pathsFile) { const text = fs.readFileSync(path.resolve(root, parsed.pathsFile), 'utf8'); paths.push(...text.split(/\r?\n/).filter(Boolean)); } return [...new Set(paths.map(normalizeRepositoryPath))].sort(); }
function containsAny(text, tokens) { return tokens.some((token) => text.includes(token)); }
function isCinematicScopedPath(filePath) {
  const lower = filePath.toLowerCase();
  return lower.includes('cinematic') || lower.includes('/orientation-cinematic/');
}
function isBoundedCinematicPathSet(normalizedPaths, extensions, upperTask) {
  if (!containsAny(upperTask, CINEMATIC_TASK_TOKENS)) return false;
  if (!containsAny(upperTask, NON_INTERACTIVE_TASK_TOKENS)) return false;
  if (containsAny(upperTask, WEBSITE_AUTHORITY_TASK_TOKENS)) return false;
  if (normalizedPaths.some((filePath) => AUTHORITY_PREFIXES.some((prefix) => filePath.startsWith(prefix)))) return false;
  if (normalizedPaths.some((filePath) => containsAny(filePath.toLowerCase(), WEBSITE_AUTHORITY_PATH_TOKENS))) return false;
  let cinematicScoped = false;
  for (let i = 0; i < normalizedPaths.length; i += 1) {
    const filePath = normalizedPaths[i];
    const extension = extensions[i];
    const scoped = isCinematicScopedPath(filePath);
    if (scoped) cinematicScoped = true;
    if (EXECUTABLE_EXTENSIONS.has(extension) && !scoped) return false;
    if (!EXECUTABLE_EXTENSIONS.has(extension)
      && !STATIC_CONTENT_EXTENSIONS.has(extension)
      && !STATIC_PRESENTATION_EXTENSIONS.has(extension)
      && !scoped) return false;
  }
  return cinematicScoped;
}
function classifyPageMutation(paths, task = '') {
  const normalizedPaths = [...new Set(paths.map(normalizeRepositoryPath))].sort();
  const upperTask = String(task || '').toUpperCase();
  const extensions = normalizedPaths.map((filePath) => path.extname(filePath).toLowerCase());
  const governed = (reasonCode) => ({ mutationClass: 'RUNTIME_OR_AUTHORITY', reasonCode, canonicalAdmissionRequired: true, pageExcellenceRequired: true });
  if (normalizedPaths.length === 0) return governed('NO_DECLARED_PATHS_FAIL_CLOSED');
  if (normalizedPaths.some((filePath) => AUTHORITY_PREFIXES.some((prefix) => filePath.startsWith(prefix)))) return governed('CONTROL_OR_AUTHORITY_SURFACE');
  if (isBoundedCinematicPathSet(normalizedPaths, extensions, upperTask)) return {
    mutationClass: 'BOUNDED_PAGE_RELEASE',
    reasonCode: 'BOUNDED_NON_INTERACTIVE_CINEMATIC_PRESENTATION',
    canonicalAdmissionRequired: false,
    pageExcellenceRequired: false,
    requiredProofs: [
      'EXACT_HEAD',
      'DECLARED_PATHS_ONLY',
      'NO_NAVIGATION_DELTA',
      'NO_APPLICATION_STATE_AUTHORITY_DELTA',
      'NO_SHARED_DOM_AUTHORITY_DELTA',
      'NO_ANALYTICS_DELTA',
      'IDEMPOTENT_PRESENTATION_RESTORATION',
      'NO_UNRELATED_DIFF'
    ]
  };
  if (extensions.some((extension) => EXECUTABLE_EXTENSIONS.has(extension))) return governed('EXECUTABLE_SURFACE_PRESENT');
  if (containsAny(upperTask, RUNTIME_TASK_TOKENS)) return governed('RUNTIME_SEMANTICS_DECLARED');
  const contentOnly = extensions.every((extension) => STATIC_CONTENT_EXTENSIONS.has(extension));
  const staticPresentationOnly = extensions.every((extension) => STATIC_CONTENT_EXTENSIONS.has(extension) || STATIC_PRESENTATION_EXTENSIONS.has(extension));
  const hasCss = extensions.some((extension) => STATIC_PRESENTATION_EXTENSIONS.has(extension));
  if (contentOnly && containsAny(upperTask, STATIC_TASK_TOKENS)) return { mutationClass: 'STATIC_EDITORIAL_MICRO', reasonCode: 'STATIC_CONTENT_ONLY_WITH_EDITORIAL_INTENT', canonicalAdmissionRequired: false, pageExcellenceRequired: false, verifier: STATIC_VERIFIER, requiredProofs: ['EXACT_HEAD', 'DECLARED_PATHS_ONLY', 'NO_EXECUTABLE_RUNTIME_DELTA', 'NO_UNRELATED_DIFF'] };
  if (staticPresentationOnly && hasCss && containsAny(upperTask, PRESENTATION_TASK_TOKENS) && !containsAny(upperTask, CSS_RUNTIME_TOKENS)) return { mutationClass: 'STATIC_EDITORIAL_MICRO', reasonCode: 'BOUNDED_STATIC_PRESENTATION_INTENT', canonicalAdmissionRequired: false, pageExcellenceRequired: false, verifier: STATIC_VERIFIER, requiredProofs: ['EXACT_HEAD', 'DECLARED_PATHS_ONLY', 'NO_EXECUTABLE_RUNTIME_DELTA', 'NO_UNRELATED_DIFF', 'STATIC_PRESENTATION_ONLY'] };
  return governed('AMBIGUOUS_MUTATION_FAIL_CLOSED');
}
function buildWholeEstateExecutionDecision(classification, normalizedPaths, task = '', routeReceipt = null) {
  const mutationClass = classification.mutationClass;
  const readOnly = mutationClass === 'READ_ONLY';
  const authoritySurface = normalizedPaths.some((filePath) => AUTHORITY_PREFIXES.some((prefix) => filePath.startsWith(prefix)));
  const agentMode = readOnly || mutationClass === 'STATIC_EDITORIAL_MICRO' || mutationClass === 'BOUNDED_PAGE_RELEASE'
    ? 'NOT_REQUIRED'
    : authoritySurface ? 'REQUIRED' : 'PROPORTIONAL_BY_PROJECT_RISK';
  const selectedGateClasses = readOnly
    ? ['PROJECT_ROUTE_READBACK']
    : mutationClass === 'STATIC_EDITORIAL_MICRO'
      ? ['PROJECT_ROUTE', 'EXACT_DIFF', 'STATIC_EDITORIAL_VERIFIER']
      : mutationClass === 'BOUNDED_PAGE_RELEASE'
        ? ['PROJECT_ROUTE', 'EXACT_DIFF', 'BOUNDED_RELEASE_PROOFS', 'EXACT_HEAD_PUBLICATION_SEQUENCE_WHEN_RELEASE_REQUESTED']
        : ['CANONICAL_INTAKE', 'PROJECT_ROUTE', 'DIRECT_DEPENDENCY_QUALIFICATION', 'PRODUCT_OR_AUTHORITY_SPECIFIC_VERIFIER'];
  return {
    schema: 'WHOLE_ESTATE_EXECUTION_DECISION_v1',
    status: 'AUTHORITATIVE_FOR_BLOCKING_GATE_SELECTION',
    mutationClass,
    classificationReason: classification.reasonCode ?? (readOnly ? 'READ_ONLY_ROUTE' : null),
    declaredPaths: normalizedPaths,
    task: task || null,
    canonicalAdmissionRequired: classification.canonicalAdmissionRequired === true,
    agentMode,
    selectedGateClasses,
    gatePolicy: {
      onlySelectedGatesMayBlock: true,
      blockingRequiresChangedByteDirectDependencyOrExplicitSemanticDependency: true,
      filesystemDirectoryPrefixAloneMayBlock: false,
      unselectedWorkflowFailureDisposition: 'ADVISORY_NON_BLOCKING_EVIDENCE'
    },
    precedentReuse: {
      default: 'REUSE_ACCEPTED_PRECEDENT_BEFORE_NEW_CONSTRUCTION',
      unchangedQualifiedBehaviorMayInheritEvidence: true,
      inheritanceRequiresAcceptedIdentityAndExplicitUnchangedContract: true,
      qualifyOnlyDeclaredDeltaAndDirectlyAffectedDependencies: true,
      authorityOrClaimUpgradeByInheritanceAllowed: false
    },
    candidateScopeRecognition: {
      exactDeclaredCandidatePathsRecognizedForOperation: true,
      candidateCreatedPathNeedsSeparatePersistentRegistrationSolelyBecauseNew: false,
      persistentRegistrationRequiredOnlyForDurableAuthorityBoundary: true,
      mayExpandDeclaredScope: false
    },
    continuity: {
      mainMovementAloneForcesStrictSuccessor: false,
      disjointMovementDefault: 'DIFFERENTIAL_CONTINUITY_THEN_CARRY_FORWARD',
      strictSuccessorOnlyForRelevantScopeDependencyAuthorityScientificChangeOrIncompleteEvidence: true
    },
    invariants: {
      readOnlyMayEscalateToMutationSemantics: false,
      controlPlaneDefectMayManufactureProductPrerequisite: false,
      exactHeadCustodyPreserved: true,
      boundedMutationScopePreserved: true,
      scientificAndEmpiricalFailClosedBoundariesPreserved: true,
      mergeDeploymentPublicationSeparationPreserved: true
    },
    blockerTaxonomy: ['PRODUCT_DEFECT', 'QUALIFICATION_HARNESS_DEFECT', 'CONTROL_PLANE_DEFECT', 'EXECUTION_SUBSTRATE_DEFECT', 'AUTHORITY_DEFECT', 'PUBLICATION_DEFECT', 'SCIENTIFIC_OR_EMPIRICAL_DEFECT'],
    routeDisposition: routeReceipt?.disposition ?? null,
    authorityEffect: 'NONE'
  };
}
function stripMutationOnlyArgs(argv) { const stripped = []; for (let i = 0; i < argv.length; i += 1) { const token = argv[i]; if (token === '--mutation-intent') continue; if (token === '--intake-availability-receipt') { i += 1; continue; } if (token === '--output') { i += 1; continue; } stripped.push(token); } return stripped; }
function stripOutputArg(argv) { const stripped = []; for (let i = 0; i < argv.length; i += 1) { const token = argv[i]; if (token === '--output') { i += 1; continue; } stripped.push(token); } return stripped; }
function runLegacy(root, argv) { return spawnSync(process.execPath, [path.join(root, LEGACY_RELATIVE), ...argv], { cwd: root, encoding: 'utf8' }); }
function parseLegacyReceipt(legacy) { let receipt = null; try { receipt = JSON.parse(legacy.stdout || '{}'); } catch { die(`LEGACY_ROUTE_RECEIPT_INVALID:${legacy.stderr || legacy.stdout}`); } return receipt; }
function writeReceipt(output, receipt) { const text = `${JSON.stringify(receipt, null, 2)}\n`; if (output) { const absolute = path.resolve(output); fs.mkdirSync(path.dirname(absolute), { recursive: true }); fs.writeFileSync(absolute, text); } process.stdout.write(text); }

/* Existing router: Gen3264's exact admitted candidate-created Sculpt Lab scope.
 * This is a read-only, operation-specific use of the existing candidate
 * recognition policy. It never edits a registry, ledger or product. */
const M163_OPERATION_ID = 'DGB_GRAPHICS_SCULPT_LAB_M163_GEOMETRY_SAFETY_20261114_001';
const M163_REPO = 'smansfield635-create/smansfield635-create.github.io';
const M163_PROJECT = 'DIAMOND_GATE_GRAPHICS_ENGINE';
const M163_GOVERNING_HEAD = 'c36e05af0160f0707dca0e7ee8c5334bc3e5fb52';
const M163_OWNER_COMMENT = 6869244993;
const M163_PATHS = Object.freeze([
  'assets/engine/dgb.native-sculpt-session.v1.mjs',
  'assets/engine/dgb.native-sculpt-session.v1.test.mjs'
]);
const M163_CANDIDATE = 'd920485facd7a6231f3a31a99fb47b0243d5dbb0';
const m163Stable = value => Array.isArray(value) ? value.map(m163Stable) :
  value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key,m163Stable(value[key])]))
    : value;
const m163Hash = value => createHash('sha256').update(value).digest('hex');
const m163Equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const m163Fail = code => Object.freeze({eligible:false,code,authorityEffect:'NONE'});
function verifyM163CandidateEvidence({source,ledger,lockRefHead,paths,task,mutationIntent}={}) {
  try {
    if(task!==M163_OPERATION_ID || mutationIntent!==true ||
       !m163Equal([...new Set(paths)].sort(),[...M163_PATHS].sort()) ||
       paths.length!==M163_PATHS.length) return m163Fail('M163_EXACT_OPERATION_AND_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(lockRefHead??'')) return m163Fail('LOCK_REF_INVALID');
    if(source?.id!==M163_OWNER_COMMENT || source.user?.login!=='smansfield635-create' ||
       source.author_association!=='OWNER' ||
       !String(source.issue_url).endsWith('/7108') ||
       !source.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'))
       return m163Fail('OWNER_COMMENT_PROVENANCE_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1));
    const r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1' ||
       !m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema']) ||
       r?.operationId!==M163_OPERATION_ID || r?.projectId!==M163_PROJECT ||
       r?.exactGoverningHead!==M163_GOVERNING_HEAD ||
       p?.exactGoverningHead!==M163_GOVERNING_HEAD ||
       !m163Equal(r?.allowedPaths,M163_PATHS) ||
       !m163Equal(p?.exactAllowedRepositoryPaths,M163_PATHS) ||
       r.fingerprintDomain?.retainedCandidate!==M163_CANDIDATE ||
       r.fingerprintDomain?.candidateSessionBlob!=='08efe3dec0db416b6b6d0f7356f0de908ef15794' ||
       r.fingerprintDomain?.candidateSessionTestBlob!=='75040ebf2774573f74efb3d0c08ea5741536d724')
       return m163Fail('ORIGINAL_M163_ADMISSION_SCOPE_MISMATCH');
    const matches=Object.values(ledger?.activeScopes??{}).filter(lock=>lock?.operationId===M163_OPERATION_ID);
    if(matches.length!==1) return m163Fail('ACTIVE_OPERATION_LOCK_NOT_UNIQUE');
    const lock=matches[0],inv=lock.authorityProvenance?.invocation;
    if(lock.lockGeneration!==3264 || lock.governingHead!==M163_GOVERNING_HEAD ||
       !['ADMITTED_LOCKED','EXECUTING'].includes(lock.state) || lock.released!==false ||
       lock.scopeHash!==m163Hash(lock.lockScope.trim().toUpperCase()) ||
       lock.requestDigest!==m163Hash(JSON.stringify(m163Stable(r))) ||
       lock.procedureLocatorDigest!==m163Hash(JSON.stringify(m163Stable(p))) ||
       inv?.commentId!==M163_OWNER_COMMENT ||
       inv?.repository!==M163_REPO ||
       inv?.commentBodySha256!==m163Hash(source.body) ||
       inv?.commentAuthorLogin!=='smansfield635-create' ||
       inv?.commentAuthorAssociation!=='OWNER')
       return m163Fail('CANONICAL_LOCK_PROVENANCE_MISMATCH');
    return Object.freeze({eligible:true,operationId:M163_OPERATION_ID,
      lockGeneration:3264,governingHead:M163_GOVERNING_HEAD,
      projectId:M163_PROJECT,allowedPaths:M163_PATHS,sourceCommentId:M163_OWNER_COMMENT,
      lockRefHead,scopeHash:lock.scopeHash,authorityEffect:'NONE_PATH_RECOGNITION_ONLY'});
  } catch {return m163Fail('INVALID_ADMISSION_EVIDENCE');}
}
function promoteM163Routes(raw,registry,proof) {
  if(proof?.eligible!==true) throw new Error('M163_SCOPE_PROOF_NOT_VALID');
  const projects=(registry?.projects??[]).filter(p=>p.projectId===M163_PROJECT && p.status==='ACTIVE_REGISTERED_PROJECT');
  if(projects.length!==1) throw new Error('M163_REGISTERED_PROJECT_NOT_UNIQUE_ACTIVE');
  if(raw?.disposition!=='BLOCK'||!Array.isArray(raw.routes)||
     raw.routes.length!==M163_PATHS.length ||
     !m163Equal(raw.routes.map(r=>r.path).sort(),[...M163_PATHS].sort()))
     throw new Error('M163_RAW_ROUTES_SCOPE_MISMATCH');
  const routes=raw.routes.map(route=>{
    if(route.routeClass!=='UNREGISTERED'||route.disposition!=='BLOCK'||route.projectId!=null)
      throw new Error('M163_RAW_ROUTE_NOT_UNREGISTERED');
    return {...route,routeClass:'AUTHENTIC_GEN3264_ADMITTED_CANDIDATE_PATH',
      projectId:M163_PROJECT,disposition:'PASS'};
  });
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,
    admittedCandidateScopeRecognition:'GEN3264_EXACT_TWO_PATHS_ONLY'};
}
async function fetchM163Json(url) {
  const token=process.env.GITHUB_TOKEN??process.env.GH_TOKEN??null;
  const headers={'Accept':'application/vnd.github+json',...(token?{'Authorization':'Bearer '+token}:{})};
  const res=await fetch(url,{headers});
  if(!res.ok) throw new Error('M163_PROVENANCE_FETCH_FAILED_'+res.status);
  return res.json();
}
async function verifyM163LiveAdmission(paths,task,mutationIntent) {
  if(task!==M163_OPERATION_ID||mutationIntent!==true ||
     paths.length!==M163_PATHS.length ||
     !m163Equal([...new Set(paths)].sort(),[...M163_PATHS].sort()))
    throw new Error('M163_EXACT_PATH_SET_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([
    fetchM163Json(api+'/issues/comments/'+M163_OWNER_COMMENT),
    fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')
  ]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??'')) throw new Error('M163_LEDGER_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??'')) throw new Error('M163_LEDGER_OBJECT_INVALID');
  const blob=doc.encoding==='base64'&&typeof doc.content==='string'&&doc.content.trim()
    ? doc : await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')
    throw new Error('M163_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=verifyM163CandidateEvidence({source,ledger,lockRefHead:head,paths,task,mutationIntent});
  if(!proof.eligible) throw new Error('M163_PROVENANCE_INVALID:'+proof.code);
  return proof;
}

/* Generation 3290: exact, owner-authenticated five-path candidate recognition.
 * This reuses the existing M163/Gen3096 routing precedent, never registers an
 * assets/engine prefix, and cannot create or expand repository authority. */
const GEN3290_SOURCE_OPERATION='DGB_GRAPHICS_CYCLEONE_SOURCE_INTEGRATION_20261114_001';
const GEN3290_SOURCE_COMMENT=6886436346;
const GEN3290_SOURCE_HEAD='dcc920791b81d3972661a2e9cfbf3310cb045f77';
const GEN3290_SOURCE_SCOPE='DIAMOND_GATE_GRAPHICS_ENGINE:CYCLEONE:SHARED_CREATION_AND_RENDER_BINDING:20261114';
const GEN3290_SOURCE_PATHS=Object.freeze([
  'assets/engine/dgb.native-volume.v1.mjs',
  'assets/engine/dgb.native-asset-bridge.v1.mjs',
  'assets/engine/dgb.native-image-seed.v1.mjs',
  'assets/engine/dgb.native-asset-render-binding.v1.mjs',
  'assets/engine/dgb.native-creation-integration.v1.test.mjs'
]);
function gen3290Fail(code){return Object.freeze({eligible:false,code,authorityEffect:'NONE'});}
function verifyGen3290CandidateEvidence({source,ledger,lockRefHead,paths,task,mutationIntent}={}){
  try{
    if(mutationIntent!==true||task!==GEN3290_SOURCE_OPERATION||
       paths?.length!==GEN3290_SOURCE_PATHS.length||
       !m163Equal([...new Set(paths)].sort(),[...GEN3290_SOURCE_PATHS].sort()))
      return gen3290Fail('GEN3290_EXACT_OPERATION_AND_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(lockRefHead??''))
      return gen3290Fail('GEN3290_LOCK_REF_INVALID');
    if(source?.id!==GEN3290_SOURCE_COMMENT||
       source.user?.login!=='smansfield635-create'||
       source.author_association!=='OWNER'||
       !String(source.issue_url).endsWith('/7108')||
       !source.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'))
      return gen3290Fail('GEN3290_OWNER_COMMENT_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1));
    const r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1'||
       !m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema'])||
       r?.operationId!==GEN3290_SOURCE_OPERATION||
       r?.projectId!==M163_PROJECT||
       r?.lockScope!==GEN3290_SOURCE_SCOPE||
       r?.exactGoverningHead!==GEN3290_SOURCE_HEAD||
       p?.exactGoverningHead!==GEN3290_SOURCE_HEAD||
       !m163Equal(r?.allowedPaths,GEN3290_SOURCE_PATHS)||
       !m163Equal(p?.exactAllowedRepositoryPaths,GEN3290_SOURCE_PATHS)||
       r?.fingerprintDomain?.adoptedMain!==GEN3290_SOURCE_HEAD||
       r?.fingerprintDomain?.noMergeNoDeploy!==true||
       r?.fingerprintDomain?.prohibitRabbitSourceMutation!==true||
       r?.fingerprintDomain?.prohibitWorldMutation!==true)
      return gen3290Fail('GEN3290_SOURCE_SCOPE_MISMATCH');
    const locks=Object.values(ledger?.activeScopes??{}).filter(lock=>lock?.operationId===GEN3290_SOURCE_OPERATION);
    if(locks.length!==1)return gen3290Fail('GEN3290_ACTIVE_LOCK_NOT_UNIQUE');
    const lock=locks[0], inv=lock.authorityProvenance?.invocation;
    if(lock.lockGeneration!==3290||lock.governingHead!==GEN3290_SOURCE_HEAD||
       lock.lockScope!==GEN3290_SOURCE_SCOPE||
       !['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||lock.released!==false||
       lock.scopeHash!==m163Hash(lock.lockScope.trim().toUpperCase())||
       lock.requestDigest!==m163Hash(JSON.stringify(m163Stable(r)))||
       lock.procedureLocatorDigest!==m163Hash(JSON.stringify(m163Stable(p)))||
       inv?.commentId!==GEN3290_SOURCE_COMMENT||
       inv?.repository!==M163_REPO||
       inv?.commentBodySha256!==m163Hash(source.body)||
       inv?.commentAuthorLogin!=='smansfield635-create'||
       inv?.commentAuthorAssociation!=='OWNER'||
       inv?.workflowRunId!==43657260426||
       inv?.workflowSha!==GEN3290_SOURCE_HEAD)
      return gen3290Fail('GEN3290_CANONICAL_LOCK_PROVENANCE_MISMATCH');
    return Object.freeze({eligible:true,operationId:GEN3290_SOURCE_OPERATION,
      lockGeneration:3290,governingHead:GEN3290_SOURCE_HEAD,
      sourceCommentId:GEN3290_SOURCE_COMMENT,lockRefHead,
      projectId:M163_PROJECT,allowedPaths:GEN3290_SOURCE_PATHS,
      scopeHash:lock.scopeHash,authorityEffect:'NONE_EXACT_CANDIDATE_PATH_RECOGNITION_ONLY'});
  }catch{return gen3290Fail('GEN3290_INVALID_SOURCE_OR_LEDGER');}
}
function promoteGen3290Routes(raw,registry,proof){
  if(proof?.eligible!==true)throw new Error('GEN3290_AUTHENTIC_PROOF_REQUIRED');
  const projects=(registry?.projects??[]).filter(p=>p.projectId===M163_PROJECT&&p.status==='ACTIVE_REGISTERED_PROJECT');
  if(projects.length!==1)throw new Error('GEN3290_REGISTERED_PROJECT_NOT_UNIQUE');
  if(raw?.disposition!=='BLOCK'||!Array.isArray(raw.routes)||
     raw.routes.length!==GEN3290_SOURCE_PATHS.length||
     !m163Equal(raw.routes.map(r=>r.path).sort(),[...GEN3290_SOURCE_PATHS].sort()))
    throw new Error('GEN3290_RAW_SCOPE_MISMATCH');
  const routes=raw.routes.map(route=>{
    if(route.routeClass!=='UNREGISTERED'||route.disposition!=='BLOCK'||route.projectId!=null)
      throw new Error('GEN3290_RAW_ROUTE_NOT_UNREGISTERED');
    return {...route,routeClass:'AUTHENTIC_GEN3290_ADMITTED_CANDIDATE_PATH',
      projectId:M163_PROJECT,disposition:'PASS'};
  });
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,
    admittedCandidateScopeRecognition:'GEN3290_EXACT_FIVE_PATHS_ONLY'};
}
async function verifyGen3290LiveAdmission(paths,task,mutationIntent){
  if(task!==GEN3290_SOURCE_OPERATION||mutationIntent!==true||
     paths.length!==GEN3290_SOURCE_PATHS.length||
     !m163Equal([...new Set(paths)].sort(),[...GEN3290_SOURCE_PATHS].sort()))
    throw new Error('GEN3290_EXACT_PATH_SET_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([
    fetchM163Json(api+'/issues/comments/'+GEN3290_SOURCE_COMMENT),
    fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')
  ]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('GEN3290_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('GEN3290_LEDGER_OBJECT_INVALID');
  const blob=doc.encoding==='base64'&&typeof doc.content==='string'&&doc.content.trim()
    ?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')
    throw new Error('GEN3290_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=verifyGen3290CandidateEvidence({source,ledger,lockRefHead:head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('GEN3290_INVALID_PROVENANCE:'+proof.code);
  return proof;
}
const GEN3323_C2C_SOURCE_OPERATION='DGB_GRAPHICS_C2C_TWO_FILE_ADAPTER_SOURCE_20261115_001';
const GEN3323_C2C_SOURCE_COMMENT=6906987847;
const GEN3323_C2C_SOURCE_HEAD='a8dc45d1d24bf0914a5621cdbc46ff48801f9525';
const GEN3323_C2C_SOURCE_SCOPE='DIAMOND_GATE_GRAPHICS_ENGINE:C2C:WORLD_HANDOFF_TWO_FILES:20261115';
const GEN3323_C2C_SOURCE_PATHS=Object.freeze([
  'assets/engine/dgb.native-sculpt-world-handoff.v1.mjs',
  'assets/engine/dgb.native-sculpt-world-handoff.v1.test.mjs'
]);
function gen3323C2CFail(code){return Object.freeze({eligible:false,code,authorityEffect:'NONE'});}
function verifyGen3323C2CCandidateEvidence({source,ledger,lockRefHead,paths,task,mutationIntent}={}){
  try{
    if(mutationIntent!==true||task!==GEN3323_C2C_SOURCE_OPERATION||
       paths?.length!==GEN3323_C2C_SOURCE_PATHS.length||
       !m163Equal([...new Set(paths)].sort(),[...GEN3323_C2C_SOURCE_PATHS].sort()))
      return gen3323C2CFail('GEN3323_C2C_EXACT_OPERATION_AND_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(lockRefHead??''))
      return gen3323C2CFail('GEN3323_C2C_LOCK_REF_INVALID');
    if(source?.id!==GEN3323_C2C_SOURCE_COMMENT||
       source.user?.login!=='smansfield635-create'||
       source.author_association!=='OWNER'||
       !String(source.issue_url).endsWith('/7108')||
       !source.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'))
      return gen3323C2CFail('GEN3323_C2C_OWNER_COMMENT_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1));
    const r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1'||
       !m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema'])||
       r?.operationId!==GEN3323_C2C_SOURCE_OPERATION||
       r?.projectId!==M163_PROJECT||
       r?.lockScope!==GEN3323_C2C_SOURCE_SCOPE||
       r?.exactGoverningHead!==GEN3323_C2C_SOURCE_HEAD||
       p?.exactGoverningHead!==GEN3323_C2C_SOURCE_HEAD||
       !m163Equal(r?.allowedPaths,GEN3323_C2C_SOURCE_PATHS)||
       !m163Equal(p?.exactAllowedRepositoryPaths,GEN3323_C2C_SOURCE_PATHS)||
       r?.fingerprintDomain?.domain!=='DGB_C2C_TWO_FILE_WORLD_ADAPTER_SOURCE_ADMISSION_V1'||
       r?.fingerprintDomain?.mainHead!==GEN3323_C2C_SOURCE_HEAD||
       r?.fingerprintDomain?.moduleSha256!=='008c7b98d8661e211c20bcb8f8ad9d04cf2b5bb06e786193e036013951fb82de'||
       r?.fingerprintDomain?.testSha256!=='33ac7db184f5d6da51dae442e8cf0cdad62bbaac8aaa52a3b4cef0d0ccb92098'||
       r?.fingerprintDomain?.archiveSha256!=='9181484ab22eac93ac0bdf9090db70c6c8b39415bbd5121cc3bdb064137e8048'||
       !m163Equal(r?.fingerprintDomain?.allowedPaths,GEN3323_C2C_SOURCE_PATHS)||
       r?.subjectIdentity?.worldConsumerIntegration!=='SEPARATE_ADMISSION_REQUIRED')
      return gen3323C2CFail('GEN3323_C2C_SOURCE_SCOPE_MISMATCH');
    const locks=Object.values(ledger?.activeScopes??{}).filter(lock=>lock?.operationId===GEN3323_C2C_SOURCE_OPERATION);
    if(locks.length!==1)return gen3323C2CFail('GEN3323_C2C_ACTIVE_LOCK_NOT_UNIQUE');
    const lock=locks[0], inv=lock.authorityProvenance?.invocation;
    if(lock.lockGeneration!==3323||lock.governingHead!==GEN3323_C2C_SOURCE_HEAD||
       lock.lockScope!==GEN3323_C2C_SOURCE_SCOPE||
       !['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||lock.released!==false||
       lock.scopeHash!==m163Hash(lock.lockScope.trim().toUpperCase())||
       lock.requestDigest!==m163Hash(JSON.stringify(m163Stable(r)))||
       lock.procedureLocatorDigest!==m163Hash(JSON.stringify(m163Stable(p)))||
       inv?.commentId!==GEN3323_C2C_SOURCE_COMMENT||
       inv?.repository!==M163_REPO||
       inv?.commentBodySha256!==m163Hash(source.body)||
       inv?.commentAuthorLogin!=='smansfield635-create'||
       inv?.commentAuthorAssociation!=='OWNER'||
       inv?.workflowRunId!==43802068605||
       inv?.workflowSha!==GEN3323_C2C_SOURCE_HEAD)
      return gen3323C2CFail('GEN3323_C2C_CANONICAL_LOCK_PROVENANCE_MISMATCH');
    return Object.freeze({eligible:true,operationId:GEN3323_C2C_SOURCE_OPERATION,
      lockGeneration:3323,governingHead:GEN3323_C2C_SOURCE_HEAD,
      sourceCommentId:GEN3323_C2C_SOURCE_COMMENT,lockRefHead,
      projectId:M163_PROJECT,allowedPaths:GEN3323_C2C_SOURCE_PATHS,
      scopeHash:lock.scopeHash,authorityEffect:'NONE_EXACT_CANDIDATE_PATH_RECOGNITION_ONLY'});
  }catch{return gen3323C2CFail('GEN3323_C2C_INVALID_SOURCE_OR_LEDGER');}
}
function promoteGen3323C2CRoutes(raw,registry,proof){
  if(proof?.eligible!==true)throw new Error('GEN3323_C2C_AUTHENTIC_PROOF_REQUIRED');
  const projects=(registry?.projects??[]).filter(p=>p.projectId===M163_PROJECT&&p.status==='ACTIVE_REGISTERED_PROJECT');
  if(projects.length!==1)throw new Error('GEN3323_C2C_REGISTERED_PROJECT_NOT_UNIQUE');
  if(raw?.disposition!=='BLOCK'||!Array.isArray(raw.routes)||
     raw.routes.length!==GEN3323_C2C_SOURCE_PATHS.length||
     !m163Equal(raw.routes.map(r=>r.path).sort(),[...GEN3323_C2C_SOURCE_PATHS].sort()))
    throw new Error('GEN3323_C2C_RAW_SCOPE_MISMATCH');
  const routes=raw.routes.map(route=>{
    if(route.routeClass!=='UNREGISTERED'||route.disposition!=='BLOCK'||route.projectId!=null)
      throw new Error('GEN3323_C2C_RAW_ROUTE_NOT_UNREGISTERED');
    return {...route,routeClass:'AUTHENTIC_GEN3323_C2C_ADMITTED_CANDIDATE_PATH',
      projectId:M163_PROJECT,disposition:'PASS'};
  });
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,
    admittedCandidateScopeRecognition:'GEN3323_C2C_EXACT_TWO_PATHS_ONLY'};
}
async function verifyGen3323C2CLiveAdmission(paths,task,mutationIntent){
  if(task!==GEN3323_C2C_SOURCE_OPERATION||mutationIntent!==true||
     paths.length!==GEN3323_C2C_SOURCE_PATHS.length||
     !m163Equal([...new Set(paths)].sort(),[...GEN3323_C2C_SOURCE_PATHS].sort()))
    throw new Error('GEN3323_C2C_EXACT_PATH_SET_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([
    fetchM163Json(api+'/issues/comments/'+GEN3323_C2C_SOURCE_COMMENT),
    fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')
  ]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('GEN3323_C2C_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('GEN3323_C2C_LEDGER_OBJECT_INVALID');
  const blob=doc.encoding==='base64'&&typeof doc.content==='string'&&doc.content.trim()
    ?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')
    throw new Error('GEN3323_C2C_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=verifyGen3323C2CCandidateEvidence({source,ledger,lockRefHead:head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('GEN3323_C2C_INVALID_PROVENANCE:'+proof.code);
  return proof;
}
function gen3323C2CScopeSelfTest(){
  const paths=[...GEN3323_C2C_SOURCE_PATHS],task=GEN3323_C2C_SOURCE_OPERATION;
  const r={operationId:task,projectId:M163_PROJECT,lockScope:GEN3323_C2C_SOURCE_SCOPE,
    exactGoverningHead:GEN3323_C2C_SOURCE_HEAD,allowedPaths:paths,
    fingerprintDomain:{domain:'DGB_C2C_TWO_FILE_WORLD_ADAPTER_SOURCE_ADMISSION_V1',
      mainHead:GEN3323_C2C_SOURCE_HEAD,
      moduleSha256:'008c7b98d8661e211c20bcb8f8ad9d04cf2b5bb06e786193e036013951fb82de',
      testSha256:'33ac7db184f5d6da51dae442e8cf0cdad62bbaac8aaa52a3b4cef0d0ccb92098',
      archiveSha256:'9181484ab22eac93ac0bdf9090db70c6c8b39415bbd5121cc3bdb064137e8048',
      allowedPaths:paths},
    subjectIdentity:{worldConsumerIntegration:'SEPARATE_ADMISSION_REQUIRED'}};
  const p={exactGoverningHead:GEN3323_C2C_SOURCE_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:GEN3323_C2C_SOURCE_COMMENT,user:{login:'smansfield635-create'},
    author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7108',
    body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({
      schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',
      operationRequest:r,constructionProcedure:p})};
  const invocation={commentId:GEN3323_C2C_SOURCE_COMMENT,repository:M163_REPO,
    commentBodySha256:m163Hash(source.body),commentAuthorLogin:'smansfield635-create',
    commentAuthorAssociation:'OWNER',workflowRunId:43802068605,
    workflowSha:GEN3323_C2C_SOURCE_HEAD};
  const lock={operationId:task,lockGeneration:3323,governingHead:GEN3323_C2C_SOURCE_HEAD,
    lockScope:GEN3323_C2C_SOURCE_SCOPE,state:'ADMITTED_LOCKED',released:false,
    scopeHash:m163Hash(GEN3323_C2C_SOURCE_SCOPE.trim().toUpperCase()),
    requestDigest:m163Hash(JSON.stringify(m163Stable(r))),
    procedureLocatorDigest:m163Hash(JSON.stringify(m163Stable(p))),
    authorityProvenance:{invocation}};
  const a={task,paths,mutationIntent:true,source,ledger:{activeScopes:{one:lock}},lockRefHead:'a'.repeat(40)};
  const proof=verifyGen3323C2CCandidateEvidence(a);
  const raw={disposition:'BLOCK',routes:paths.map(path=>({
    path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}))};
  const registry={projects:[{projectId:M163_PROJECT,status:'ACTIVE_REGISTERED_PROJECT'}]};
  let promoted=null;try{promoted=promoteGen3323C2CRoutes(raw,registry,proof)}catch{}
  let extrasRejected=false;
  try{promoteGen3323C2CRoutes({...raw,routes:[...raw.routes,
    {path:'assets/engine/foreign.mjs',routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}]},registry,proof)}catch{extrasRejected=true}
  const fail=[
    verifyGen3323C2CCandidateEvidence({...a,task:'FOREIGN'}),
    verifyGen3323C2CCandidateEvidence({...a,paths:[paths[0]]}),
    verifyGen3323C2CCandidateEvidence({...a,paths:[...paths,'another.mjs']}),
    verifyGen3323C2CCandidateEvidence({...a,source:{...source,id:0}}),
    verifyGen3323C2CCandidateEvidence({...a,source:{...source,author_association:'COLLABORATOR'}}),
    verifyGen3323C2CCandidateEvidence({...a,source:{...source,body:source.body+'{}'}}),
    verifyGen3323C2CCandidateEvidence({...a,ledger:{activeScopes:{one:{...lock,released:true}}}}),
    verifyGen3323C2CCandidateEvidence({...a,ledger:{activeScopes:{one:{...lock,lockGeneration:0}}}}),
    verifyGen3323C2CCandidateEvidence({...a,ledger:{activeScopes:{one:{...lock,requestDigest:'0'.repeat(64)}}}}),
    verifyGen3323C2CCandidateEvidence({...a,ledger:{activeScopes:{one:lock,two:lock}}}),
    verifyGen3323C2CCandidateEvidence({...a,ledger:{activeScopes:{one:{...lock,
      authorityProvenance:{invocation:{...invocation,workflowRunId:0}}}}}}),
    verifyGen3323C2CCandidateEvidence({...a,source:{...source,body:source.body.replace(
      'SEPARATE_ADMISSION_REQUIRED','WORLD_ADMISSION_GRANT')}}),
    verifyGen3323C2CCandidateEvidence({...a,lockRefHead:'invalid'})
  ];
  return {result:proof.eligible===true&&promoted?.disposition==='PASS'&&
    promoted.routes.every(x=>x.projectId===M163_PROJECT)&&extrasRejected&&
    fail.every(x=>x.eligible===false)?'PASS':'FAIL',
    positive:proof.eligible===true,negativeCount:fail.length,
    negativePassed:fail.filter(x=>x.eligible===false).length,
    extraPathsRejected:extrasRejected,authorityEffect:'NONE_EXACT_CANDIDATE_PATH_RECOGNITION_ONLY'};
}

function gen3290ScopeSelfTest(){
  const paths=[...GEN3290_SOURCE_PATHS],task=GEN3290_SOURCE_OPERATION;
  const r={operationId:task,projectId:M163_PROJECT,lockScope:GEN3290_SOURCE_SCOPE,
    exactGoverningHead:GEN3290_SOURCE_HEAD,allowedPaths:paths,
    fingerprintDomain:{adoptedMain:GEN3290_SOURCE_HEAD,noMergeNoDeploy:true,
      prohibitRabbitSourceMutation:true,prohibitWorldMutation:true}};
  const p={exactGoverningHead:GEN3290_SOURCE_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:GEN3290_SOURCE_COMMENT,user:{login:'smansfield635-create'},
    author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7108',
    body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({
      schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',
      constructionProcedure:p,operationRequest:r})+'\n'};
  const invocation={commentId:GEN3290_SOURCE_COMMENT,repository:M163_REPO,
    commentBodySha256:m163Hash(source.body),commentAuthorLogin:'smansfield635-create',
    commentAuthorAssociation:'OWNER',workflowRunId:43657260426,workflowSha:GEN3290_SOURCE_HEAD};
  const lock={operationId:task,lockGeneration:3290,governingHead:GEN3290_SOURCE_HEAD,
    lockScope:GEN3290_SOURCE_SCOPE,state:'ADMITTED_LOCKED',released:false,
    scopeHash:m163Hash(GEN3290_SOURCE_SCOPE),
    requestDigest:m163Hash(JSON.stringify(m163Stable(r))),
    procedureLocatorDigest:m163Hash(JSON.stringify(m163Stable(p))),
    authorityProvenance:{invocation}};
  const ledger={activeScopes:{candidate:lock}},lockRefHead='a'.repeat(40);
  const args={source,ledger,lockRefHead,paths,task,mutationIntent:true};
  const proof=verifyGen3290CandidateEvidence(args);
  const raw={disposition:'BLOCK',routes:paths.map(path=>({path,
    routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}))};
  const registry={projects:[{projectId:M163_PROJECT,status:'ACTIVE_REGISTERED_PROJECT'}]};
  let promoted;try{promoted=promoteGen3290Routes(raw,registry,proof)}catch{}
  let rejectsExtra=false;try{promoteGen3290Routes({...raw,routes:[...raw.routes,raw.routes[0]]},registry,proof)}catch{rejectsExtra=true;}
  let rejectsOtherProject=false;try{promoteGen3290Routes({...raw,routes:[{...raw.routes[0],projectId:'H_EARTH'},...raw.routes.slice(1)]},registry,proof)}catch{rejectsOtherProject=true;}
  const cases=[
    proof.eligible===true,
    promoted?.disposition==='PASS'&&promoted.routes.every(v=>v.projectId===M163_PROJECT),
    rejectsExtra,rejectsOtherProject,
    verifyGen3290CandidateEvidence({...args,task:'FOREIGN'}).eligible===false,
    verifyGen3290CandidateEvidence({...args,paths:[...paths,'unexpected.mjs']}).eligible===false,
    verifyGen3290CandidateEvidence({...args,source:{...source,id:0}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,source:{...source,author_association:'COLLABORATOR'}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,ledger:{activeScopes:{candidate:{...lock,released:true}}}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,ledger:{activeScopes:{candidate:{...lock,requestDigest:'0'.repeat(64)}}}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,ledger:{activeScopes:{candidate:lock,duplicate:lock}}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,ledger:{activeScopes:{candidate:{...lock,governingHead:'0'.repeat(40)}}}}).eligible===false,
    verifyGen3290CandidateEvidence({...args,source:{...source,body:source.body+'foreign'}}).eligible===false
  ];
  return {result:cases.every(Boolean)?'PASS':'FAIL',passed:cases.filter(Boolean).length,total:cases.length};
}

function m163ScopeSelfTest() {
  const paths=[...M163_PATHS],task=M163_OPERATION_ID;
  const r={operationId:task,projectId:M163_PROJECT,exactGoverningHead:M163_GOVERNING_HEAD,
    allowedPaths:paths,fingerprintDomain:{retainedCandidate:M163_CANDIDATE,
    candidateSessionBlob:'08efe3dec0db416b6b6d0f7356f0de908ef15794',
    candidateSessionTestBlob:'75040ebf2774573f74efb3d0c08ea5741536d724'}};
  const p={exactGoverningHead:M163_GOVERNING_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:M163_OWNER_COMMENT,user:{login:'smansfield635-create'},
    author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7108',
    body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({
      schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',operationRequest:r,constructionProcedure:p})+'\n'};
  const lockScope='DIAMOND_GATE_GRAPHICS_ENGINE:SCULPT_LAB:M163_GEOMETRY_SAFETY:20261114';
  const invocation={commentId:M163_OWNER_COMMENT,repository:M163_REPO,
    commentBodySha256:m163Hash(source.body),commentAuthorLogin:'smansfield635-create',
    commentAuthorAssociation:'OWNER'};
  const lock={operationId:task,lockGeneration:3264,governingHead:M163_GOVERNING_HEAD,
    state:'ADMITTED_LOCKED',released:false,lockScope,scopeHash:m163Hash(lockScope),
    requestDigest:m163Hash(JSON.stringify(m163Stable(r))),
    procedureLocatorDigest:m163Hash(JSON.stringify(m163Stable(p))),
    authorityProvenance:{invocation}};
  const ledger={activeScopes:{sample:lock}},head='a'.repeat(40);
  const arg={source,ledger,lockRefHead:head,paths,task,mutationIntent:true};
  const valid=verifyM163CandidateEvidence(arg);
  const raw={disposition:'BLOCK',routes:paths.map(path=>({path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}))};
  const registry={projects:[{projectId:M163_PROJECT,status:'ACTIVE_REGISTERED_PROJECT'}]};
  let mapped=null;try{mapped=promoteM163Routes(raw,registry,valid)}catch{}
  let additionalRejected=false;try{promoteM163Routes({...raw,routes:[...raw.routes,{...raw.routes[0],path:'assets/engine/unadmitted.mjs'}]},registry,valid)}catch{additionalRejected=true}
  let conflictRejected=false;try{promoteM163Routes({...raw,routes:[{...raw.routes[0],projectId:'H_EARTH',routeClass:'REGISTERED_PROJECT'},raw.routes[1]]},registry,valid)}catch{conflictRejected=true}
  const cases=[
    valid.eligible===true,
    mapped?.disposition==='PASS'&&mapped.routes.every(route=>route.projectId===M163_PROJECT),
    additionalRejected,conflictRejected,
    verifyM163CandidateEvidence({...arg,paths:[...paths,'unadmitted/file.js']}).eligible===false,
    verifyM163CandidateEvidence({...arg,task:'OTHER_OPERATION'}).eligible===false,
    verifyM163CandidateEvidence({...arg,source:{...source,author_association:'COLLABORATOR'}}).eligible===false,
    verifyM163CandidateEvidence({...arg,source:{...source,id:0}}).eligible===false,
    verifyM163CandidateEvidence({...arg,ledger:{activeScopes:{sample:{...lock,released:true}}}}).eligible===false,
    verifyM163CandidateEvidence({...arg,ledger:{activeScopes:{sample:{...lock,requestDigest:'0'.repeat(64)}}}}).eligible===false,
    verifyM163CandidateEvidence({...arg,ledger:{activeScopes:{sample:{...lock,governingHead:'0'.repeat(40)}}}}).eligible===false,
    verifyM163CandidateEvidence({...arg,ledger:{activeScopes:{sample:lock,second:lock}}}).eligible===false,
    verifyM163CandidateEvidence({...arg,source:{...source,body:source.body.replace('"projectId":"'+M163_PROJECT+'"','"projectId":"H_EARTH"')}}).eligible===false
  ];
  return {result:cases.every(Boolean)?'PASS':'FAIL',passed:cases.filter(Boolean).length,total:cases.length};
}


/* Gen3443: exact HELD Harvest bootstrap; Gen3442 authenticated source admission only. */
const H_OP='DGB_GENEROSITY_HARVEST_NATIVE_TWO_FILE_CONSUMER_20261120_001';
const H_HEAD='923fbbeb61ea32bbda96af45201a6f0feb9a8ddf';
const H_SCOPE='NINE_SUMMITS:GENEROSITY_HARVEST:NATIVE_CONSUMER:EXACT_TWO_FILES:20261120';
const H_PROJECT='NINE_SUMMITS_GENEROSITY_HARVEST';
const H_COMMENT=7028354118;
const H_PATHS=Object.freeze(['nine-summits/generosity-harvest/index.html','nine-summits/generosity-harvest/harvest.motion.js']);
const hFail=code=>({eligible:false,code,authorityEffect:'NONE'});
function hEvidence({source,ledger,head,paths,task,mutationIntent}={}){
  try{
    if(mutationIntent!==true||task!==H_OP||paths?.length!==2||
      !m163Equal([...new Set(paths)].sort(),[...H_PATHS].sort()))
      return hFail('EXACT_TASK_TWO_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(head??'')||source?.id!==H_COMMENT||
      source?.user?.login!=='smansfield635-create'||source?.author_association!=='OWNER'||
      !String(source?.issue_url).endsWith('/7163')||
      !source?.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'))
      return hFail('CANONICAL_OWNER_COMMENT_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1));
    const r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1'||
      !m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema'])||
      r?.operationId!==H_OP||r?.projectId!==H_PROJECT||r?.operationClass!=='RUNTIME_OR_AUTHORITY'||
      r?.lockScope!==H_SCOPE||r?.exactGoverningHead!==H_HEAD||p?.exactGoverningHead!==H_HEAD||
      !m163Equal(r?.allowedPaths,H_PATHS)||!m163Equal(p?.exactAllowedRepositoryPaths,H_PATHS)||
      r?.fingerprintDomain?.domain!=='DGB_GENEROSITY_HARVEST_NATIVE_CONSUMER_TWO_FILE_V1'||
      r?.fingerprintDomain?.artisticAcceptance!=='HOLD'||
      r?.fingerprintDomain?.privateAssetsRemainOffRepository!==true||
      r?.subjectIdentity?.routeStatus!=='HELD')
      return hFail('CANONICAL_PACKET_SCOPE_INVALID');
    const locks=Object.values(ledger?.activeScopes??{}).filter(x=>x?.operationId===H_OP);
    if(locks.length!==1)return hFail('ACTIVE_LOCK_NOT_UNIQUE');
    const lock=locks[0],inv=lock.authorityProvenance?.invocation;
    if(lock.lockGeneration!==3442||lock.governingHead!==H_HEAD||lock.lockScope!==H_SCOPE||
      lock.released!==false||!['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||
      lock.scopeHash!==m163Hash(lock.lockScope.trim().toUpperCase())||
      lock.requestDigest!==m163Hash(JSON.stringify(m163Stable(r)))||
      lock.procedureLocatorDigest!==m163Hash(JSON.stringify(m163Stable(p)))||
      inv?.commentId!==H_COMMENT||inv?.repository!==M163_REPO||
      inv?.commentBodySha256!==m163Hash(source.body)||
      inv?.commentAuthorLogin!=='smansfield635-create'||inv?.commentAuthorAssociation!=='OWNER'||
      inv?.workflowRunId!==44660331045||inv?.workflowSha!==H_HEAD)
      return hFail('ACTIVE_CANONICAL_LOCK_PROVENANCE_INVALID');
    return {eligible:true,operationId:H_OP,lockGeneration:3442,projectId:H_PROJECT,
      allowedPaths:H_PATHS,lockRefHead:head,activationAuthority:false,authorityEffect:'NONE_PATH_RECOGNITION_ONLY'};
  }catch{return hFail('CANONICAL_EVIDENCE_PARSE_FAILED');}
}
function hPromote(raw,registry,proof){
  if(proof?.eligible!==true)throw new Error('HARVEST_ADMISSION_MISSING');
  const projects=(registry?.projects??[]).filter(x=>x.projectId===H_PROJECT);
  if(projects.length!==1||projects[0].status!=='HELD'||
    !m163Equal(projects[0].ownedPathPrefixes,[])||
    !m163Equal([...(projects[0].ownedExactPaths??[])].sort(),[...H_PATHS].sort()))
    throw new Error('HARVEST_HELD_REGISTERED_PATHS_MISMATCH');
  if(raw?.disposition!=='BLOCK'||raw.routes?.length!==2||
    !m163Equal(raw.routes.map(x=>x.path).sort(),[...H_PATHS].sort())||
    raw.routes.some(x=>x.routeClass!=='UNREGISTERED'||x.disposition!=='BLOCK'||x.projectId!=null))
    throw new Error('HARVEST_LEGACY_ROUTES_NOT_EXACT_TWO_UNREGISTERED');
  return {...raw,disposition:'PASS',legacyDisposition:raw.disposition,
    admittedCandidateScopeRecognition:'GEN3442_HELD_EXACT_TWO_PATHS',separateActivationRequired:true,
    routes:raw.routes.map(x=>({...x,routeClass:'GEN3442_AUTHENTIC_HELD_HARVEST_CANDIDATE',
      projectId:H_PROJECT,disposition:'PASS'}))};
}
async function hLive(paths,task,mutationIntent){
  if(task!==H_OP||mutationIntent!==true||paths.length!==2||
    !m163Equal([...new Set(paths)].sort(),[...H_PATHS].sort()))
    throw new Error('HARVEST_EXACT_TASK_PATHS_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([
    fetchM163Json(api+'/issues/comments/'+H_COMMENT),
    fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')
  ]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('HARVEST_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('HARVEST_LEDGER_BLOB_INVALID');
  const blob=doc.encoding==='base64'&&doc.content?.trim()?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')
    throw new Error('HARVEST_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=hEvidence({source,ledger,head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('HARVEST_PROVENANCE_INVALID:'+proof.code);
  return proof;
}
function hScopeSelfTest(){
  const paths=[...H_PATHS];
  const r={operationId:H_OP,projectId:H_PROJECT,operationClass:'RUNTIME_OR_AUTHORITY',
    lockScope:H_SCOPE,exactGoverningHead:H_HEAD,allowedPaths:paths,
    fingerprintDomain:{domain:'DGB_GENEROSITY_HARVEST_NATIVE_CONSUMER_TWO_FILE_V1',
      artisticAcceptance:'HOLD',privateAssetsRemainOffRepository:true},subjectIdentity:{routeStatus:'HELD'}};
  const p={exactGoverningHead:H_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:H_COMMENT,user:{login:'smansfield635-create'},author_association:'OWNER',
    issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7163',
    body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({
      schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',
      operationRequest:r,constructionProcedure:p})};
  const lock={operationId:H_OP,lockGeneration:3442,governingHead:H_HEAD,lockScope:H_SCOPE,
    state:'ADMITTED_LOCKED',released:false,scopeHash:m163Hash(H_SCOPE.toUpperCase()),
    requestDigest:m163Hash(JSON.stringify(m163Stable(r))),
    procedureLocatorDigest:m163Hash(JSON.stringify(m163Stable(p))),
    authorityProvenance:{invocation:{commentId:H_COMMENT,repository:M163_REPO,
      commentBodySha256:m163Hash(source.body),commentAuthorLogin:'smansfield635-create',
      commentAuthorAssociation:'OWNER',workflowRunId:44660331045,workflowSha:H_HEAD}}};
  const args={source,ledger:{activeScopes:{one:lock}},head:'a'.repeat(40),paths,task:H_OP,mutationIntent:true};
  const proof=hEvidence(args),raw={disposition:'BLOCK',routes:paths.map(path=>({
    path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}))};
  const registry={projects:[{projectId:H_PROJECT,status:'HELD',ownedPathPrefixes:[],ownedExactPaths:paths}]};
  const rejects=fn=>{try{fn();return false;}catch{return true;}};
  const results=[proof.eligible===true,hPromote(raw,registry,proof).disposition==='PASS',
    rejects(()=>hPromote({...raw,routes:[...raw.routes,{...raw.routes[0],path:'unregistered.js'}]},registry,proof)),
    rejects(()=>hPromote(raw,{projects:[{...registry.projects[0],status:'ACTIVE_REGISTERED_PROJECT'}]},proof)),
    hEvidence({...args,task:'FOREIGN'}).eligible===false,
    hEvidence({...args,paths:[paths[0]]}).eligible===false,
    hEvidence({...args,source:{...source,id:0}}).eligible===false,
    hEvidence({...args,ledger:{activeScopes:{one:{...lock,released:true}}}}).eligible===false,
    hEvidence({...args,ledger:{activeScopes:{one:lock,two:lock}}}).eligible===false];
  return {result:results.every(Boolean)?'PASS':'FAIL',passed:results.filter(Boolean).length,total:results.length};
}

/* Gen3500: recognize only the admitted ordinary Harvest delivery scope. No activation or release authority. */
const H3500_OP='DGB_HARVEST_CONSTRUCTION284_ORDINARY_PUBLIC_ASSET_INTEGRATION_20261127_001';
const H3500_HEAD='fa2bad989b4c0758a0475bd181cb8e007dde41b2';
const H3500_SCOPE='NINE_SUMMITS:GENEROSITY_HARVEST:CONSTRUCTION284:ORDINARY_PUBLIC_ASSET_INTEGRATION:20261127';
const H3500_COMMENT=7233956288;
const H3500_PATHS=Object.freeze([".github/ai-router/projects/nine-summits-generosity-harvest/entrypoint.v1.json",".github/ai-router/publication-surfaces/generosity-harvest.json","nine-summits/generosity-harvest/ATTRIBUTION.txt","nine-summits/generosity-harvest/art.png","nine-summits/generosity-harvest/articulated-hop.private.mjs","nine-summits/generosity-harvest/articulated284-adapter.refined.private.mjs","nine-summits/generosity-harvest/asset-manifest.json","nine-summits/generosity-harvest/boot.mjs","nine-summits/generosity-harvest/harvest.motion.js","nine-summits/generosity-harvest/hop-poses.json","nine-summits/generosity-harvest/index.html","nine-summits/generosity-harvest/integrity.mjs","nine-summits/generosity-harvest/preview.mjs","nine-summits/generosity-harvest/source/scene.bin","nine-summits/generosity-harvest/source/scene.gltf","nine-summits/generosity-harvest/source/textures/Main_baseColor.png","tools/publication-preflight-self-test.v1.mjs","tools/publication-preflight.v1.mjs","tools/repository-ai-entry-router.mjs"]);
const H3500_PRODUCT=H3500_PATHS.filter(p=>p.startsWith('nine-summits/generosity-harvest/'));
const H3500_SHARED=H3500_PATHS.filter(p=>!H3500_PRODUCT.includes(p));
const h3500Exact=paths=>Array.isArray(paths)&&paths.length===H3500_PATHS.length&&m163Equal([...paths].sort(),H3500_PATHS);
function h3500Evidence({source,ledger,head,paths,task,mutationIntent}={}){
  try{
    if(task!==H3500_OP||mutationIntent!==true||!h3500Exact(paths))return hFail('GEN3500_EXACT_TASK_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(head??'')||source?.id!==H3500_COMMENT||source?.user?.login!=='smansfield635-create'||source?.author_association!=='OWNER'||!String(source?.issue_url).endsWith('/7163')||!source?.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'))return hFail('GEN3500_OWNER_COMMENT_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1)),r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1'||!m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema'])||r?.operationId!==H3500_OP||r?.projectId!==H_PROJECT||r?.operationClass!=='RUNTIME_OR_AUTHORITY'||r?.lockScope!==H3500_SCOPE||r?.exactGoverningHead!==H3500_HEAD||p?.exactGoverningHead!==H3500_HEAD||!h3500Exact(r?.allowedPaths)||!h3500Exact(p?.exactAllowedRepositoryPaths)||r?.fingerprintDomain?.domain!=='DGB_HARVEST_CONSTRUCTION284_ORDINARY_PUBLIC_ASSET_INTEGRATION_V1'||r?.fingerprintDomain?.assetDeliveryClass!=='ORDINARY_PUBLIC_RELEASE_ASSETS_ONLY'||r?.subjectIdentity?.artisticAcceptance!=='KEEP'||r?.subjectIdentity?.ownerDirectionComment!==7233892429||r?.subjectIdentity?.predecessorGeneration!==3499)return hFail('GEN3500_PACKET_SCOPE_INVALID');
    const active=Object.values(ledger?.activeScopes??{}),locks=active.filter(x=>x?.operationId===H3500_OP);
    if(locks.length!==1||active.some(x=>[3498,3499].includes(x?.lockGeneration)))return hFail('GEN3500_ACTIVE_LOCK_OR_PREDECESSOR_INVALID');
    const lock=locks[0],inv=lock.authorityProvenance?.invocation;
    if(lock.lockGeneration!==3500||lock.governingHead!==H3500_HEAD||lock.lockScope!==H3500_SCOPE||lock.released!==false||!['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||lock.scopeHash!==m163Hash(H3500_SCOPE.toUpperCase())||lock.requestDigest!==m163Hash(JSON.stringify(m163Stable(r)))||lock.procedureLocatorDigest!==m163Hash(JSON.stringify(m163Stable(p)))||inv?.commentId!==H3500_COMMENT||inv?.repository!==M163_REPO||inv?.commentBodySha256!==m163Hash(source.body)||inv?.commentAuthorLogin!=='smansfield635-create'||inv?.commentAuthorAssociation!=='OWNER'||inv?.workflowRunId!==46107144054||inv?.workflowSha!==H3500_HEAD)return hFail('GEN3500_CANONICAL_LOCK_PROVENANCE_INVALID');
    return {eligible:true,operationId:H3500_OP,lockGeneration:3500,projectId:H_PROJECT,allowedPaths:H3500_PATHS,lockRefHead:head,activationAuthority:false,authorityEffect:'NONE_PATH_RECOGNITION_ONLY'};
  }catch{return hFail('GEN3500_EVIDENCE_PARSE_FAILED');}
}
function h3500Promote(raw,registry,proof){
  if(proof?.eligible!==true||proof.operationId!==H3500_OP||!h3500Exact(proof.allowedPaths))throw new Error('GEN3500_ADMISSION_MISSING');
  const projects=(registry?.projects??[]).filter(x=>x.projectId===H_PROJECT);
  if(projects.length!==1||projects[0].status!=='HELD'||!m163Equal(projects[0].ownedPathPrefixes,[])||!m163Equal([...(projects[0].ownedExactPaths??[])].sort(),[...H_PATHS].sort()))throw new Error('GEN3500_HELD_REGISTRATION_MISMATCH');
  const infra=registry?.routerInfrastructure?.projectId;
  if(infra!=='REPOSITORY_AI_ROUTER_INFRASTRUCTURE'||raw?.disposition!=='BLOCK'||!h3500Exact(raw.routes?.map(x=>x.path)))throw new Error('GEN3500_RAW_ROUTE_SCOPE_MISMATCH');
  const routes=raw.routes.map(x=>{
    const unregistered=x.routeClass==='UNREGISTERED'&&x.disposition==='BLOCK'&&x.projectId==null;
    if(H3500_PRODUCT.includes(x.path)){
      const held=H_PATHS.includes(x.path)&&x.routeClass==='REGISTERED_PROJECT'&&x.projectId===H_PROJECT&&x.disposition==='BLOCK';
      if(!unregistered&&!held)throw new Error('GEN3500_PRODUCT_ROUTE_CONFLICT:'+x.path);
      return {...x,routeClass:'GEN3500_AUTHENTIC_HELD_HARVEST_CANDIDATE',projectId:H_PROJECT,disposition:'PASS'};
    }
    if(!H3500_SHARED.includes(x.path))throw new Error('GEN3500_UNDECLARED_PATH');
    if(x.routeClass==='ROUTER_INFRASTRUCTURE'&&x.projectId===infra&&x.disposition==='PASS')return x;
    if(!unregistered||!['tools/publication-preflight.v1.mjs','tools/publication-preflight-self-test.v1.mjs'].includes(x.path))throw new Error('GEN3500_SHARED_ROUTE_CONFLICT:'+x.path);
    return {...x,routeClass:'GEN3500_AUTHENTIC_EXACT_PREFLIGHT_DEPENDENCY',projectId:infra,disposition:'PASS'};
  });
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,admittedCandidateScopeRecognition:'GEN3500_EXACT_NINETEEN_PATHS_ONLY',separateActivationRequired:true};
}
async function h3500Live(paths,task,mutationIntent){
  if(task!==H3500_OP||mutationIntent!==true||!h3500Exact(paths))throw new Error('GEN3500_EXACT_TASK_PATHS_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([fetchM163Json(api+'/issues/comments/'+H3500_COMMENT),fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('GEN3500_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('GEN3500_LEDGER_BLOB_INVALID');
  const blob=doc.encoding==='base64'&&doc.content?.trim()?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')throw new Error('GEN3500_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=h3500Evidence({source,ledger,head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('GEN3500_PROVENANCE_INVALID:'+proof.code);
  return proof;
}
function h3500ScopeSelfTest(){
  const paths=[...H3500_PATHS],r={operationId:H3500_OP,projectId:H_PROJECT,operationClass:'RUNTIME_OR_AUTHORITY',lockScope:H3500_SCOPE,exactGoverningHead:H3500_HEAD,allowedPaths:paths,fingerprintDomain:{domain:'DGB_HARVEST_CONSTRUCTION284_ORDINARY_PUBLIC_ASSET_INTEGRATION_V1',assetDeliveryClass:'ORDINARY_PUBLIC_RELEASE_ASSETS_ONLY'},subjectIdentity:{artisticAcceptance:'KEEP',ownerDirectionComment:7233892429,predecessorGeneration:3499}};
  const p={exactGoverningHead:H3500_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:H3500_COMMENT,user:{login:'smansfield635-create'},author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7163',body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',operationRequest:r,constructionProcedure:p})};
  const lock={operationId:H3500_OP,lockGeneration:3500,governingHead:H3500_HEAD,lockScope:H3500_SCOPE,state:'ADMITTED_LOCKED',released:false,scopeHash:m163Hash(H3500_SCOPE.toUpperCase()),requestDigest:m163Hash(JSON.stringify(m163Stable(r))),procedureLocatorDigest:m163Hash(JSON.stringify(m163Stable(p))),authorityProvenance:{invocation:{commentId:H3500_COMMENT,repository:M163_REPO,commentBodySha256:m163Hash(source.body),commentAuthorLogin:'smansfield635-create',commentAuthorAssociation:'OWNER',workflowRunId:46107144054,workflowSha:H3500_HEAD}}};
  const args={source,ledger:{activeScopes:{one:lock}},head:'a'.repeat(40),paths,task:H3500_OP,mutationIntent:true};
  const proof=h3500Evidence(args),infra='REPOSITORY_AI_ROUTER_INFRASTRUCTURE',registry={routerInfrastructure:{projectId:infra},projects:[{projectId:H_PROJECT,status:'HELD',ownedPathPrefixes:[],ownedExactPaths:H_PATHS}]};
  const raw={disposition:'BLOCK',routes:paths.map(path=>path.startsWith('.github/')||path==='tools/repository-ai-entry-router.mjs'?{path,routeClass:'ROUTER_INFRASTRUCTURE',projectId:infra,disposition:'PASS'}:{path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'})};
  const rejects=fn=>{try{fn();return false;}catch{return true;}};
  const results=[proof.eligible===true,h3500Promote(raw,registry,proof).disposition==='PASS',h3500Evidence({...args,task:'OTHER'}).eligible===false,h3500Evidence({...args,paths:paths.slice(1)}).eligible===false,h3500Evidence({...args,paths:[...paths,'unregistered.js']}).eligible===false,h3500Evidence({...args,ledger:{activeScopes:{one:{...lock,released:true}}}}).eligible===false,h3500Evidence({...args,ledger:{activeScopes:{one:lock,two:lock}}}).eligible===false,h3500Evidence({...args,ledger:{activeScopes:{one:lock,two:{lockGeneration:3498}}}}).eligible===false,h3500Evidence({...args,source:{...source,body:source.body+' '}}).eligible===false,rejects(()=>h3500Promote({...raw,routes:raw.routes.map(x=>x.path===H3500_PRODUCT[0]?{...x,routeClass:'REGISTERED_PROJECT',projectId:'OTHER',disposition:'PASS'}:x)},registry,proof)),rejects(()=>h3500Promote({...raw,routes:[...raw.routes,{path:'foreign.js'}]},registry,proof)),rejects(()=>h3500Promote(raw,{...registry,projects:[{...registry.projects[0],status:'ACTIVE_REGISTERED_PROJECT'}]},proof))];
  return {result:results.every(Boolean)?'PASS':'FAIL',passed:results.filter(Boolean).length,total:results.length};
}


/* Gen3501: exact successor recognition of the admitted first-party replacement.
 * This does not activate Harvest, transfer other authority or grant release rights. */
const H3501_OP='DGB_HARVEST_FIRST_PARTY_A7_R8B_C12_M8_REPLACEMENT_20261129_001';
const H3501_HEAD='185ac242696b4b732e74a8803bb2b89f8c4f395f';
const H3501_SCOPE='NINE_SUMMITS:GENEROSITY_HARVEST:FIRST_PARTY:A7_R8B_C12_M8:REPLACEMENT';
const H3501_COMMENT=7248247583;
const H3501_PATHS=Object.freeze([".github/ai-router/publication-surfaces/generosity-harvest.json",".github/ai-router/publication-surfaces/nine-summits-universe.json","nine-summits/generosity-harvest/ATTRIBUTION.txt","nine-summits/generosity-harvest/asset-manifest.json","nine-summits/generosity-harvest/boot.mjs","nine-summits/generosity-harvest/first-party-rabbit.c12.mjs","nine-summits/generosity-harvest/harvest.motion.js","nine-summits/generosity-harvest/index.html","nine-summits/generosity-harvest/integrity.mjs","nine-summits/generosity-harvest/preview.mjs","tools/repository-ai-entry-router.mjs"]);
const H3501_PRODUCT=H3501_PATHS.filter(p=>p.startsWith('nine-summits/generosity-harvest/'));
const h3501Exact=paths=>Array.isArray(paths)&&paths.length===H3501_PATHS.length&&m163Equal([...paths].sort(),H3501_PATHS);
const H3501_PIN=Object.freeze({request:'b6ba51ebe5fe66cbe0a4175b419e1720bb96e851c5269f7583acf95d5fef52c5',procedure:'d574af5226b92685f74d012cdc8e94871968e8b518082213c6c03d9e7166c695',body:'de3beca2bc04e7eaf5e4fa019cce38db20117b40ed849e844383bc59e0705047',binding:'52681863f4fb02c7da52c7e71fa93024556e20ae70cff061076c4b9f7581d037'});
function h3501Evidence({source,ledger,head,paths,task,mutationIntent}={},pin=H3501_PIN){
  try{
    if(task!==H3501_OP||mutationIntent!==true||!h3501Exact(paths))return hFail('GEN3501_EXACT_TASK_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(head??'')||source?.id!==H3501_COMMENT||source?.user?.login!=='smansfield635-create'||source?.author_association!=='OWNER'||!String(source?.issue_url).endsWith('/7163')||!source?.body?.startsWith('REMOTE_OPERATION_SUCCESSOR_REQUEST_V1\n')||m163Hash(source.body)!==pin.body)return hFail('GEN3501_OWNER_SUCCESSOR_COMMENT_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1)),r=packet.operationRequest,p=packet.constructionProcedure,t=packet.transition;
    if(packet.schema!=='REMOTE_OPERATION_SUCCESSOR_INVOCATION_REQUEST_v1'||packet.repository!==M163_REPO||r?.operationId!==H3501_OP||r?.projectId!==H_PROJECT||r?.operationClass!=='RUNTIME_OR_AUTHORITY'||r?.lockScope!==H3501_SCOPE||r?.exactGoverningHead!==H3501_HEAD||p?.exactGoverningHead!==H3501_HEAD||!h3501Exact(r?.allowedPaths)||!h3501Exact(p?.exactAllowedRepositoryPaths)||r?.subjectIdentity?.candidate!=='A7/R8b/C12/M8'||r?.subjectIdentity?.archiveSHA256!=='265216b3fa69b716fb2d07e4a0d8ea8c7f62dcbfb2a5f7fd474886c951018d9c'||t?.predecessor?.lockGeneration!==3500||t?.predecessor?.operationId!==H3500_OP||t?.successor?.operationId!==H3501_OP||t?.successor?.governingHead!==H3501_HEAD||t?.transitionId!=='HARVEST_GEN3500_TO_A7_R8B_C12_M8_20261129_001'||m163Hash(JSON.stringify(m163Stable(r)))!==pin.request||m163Hash(JSON.stringify(m163Stable(p)))!==pin.procedure)return hFail('GEN3501_PACKET_SCOPE_INVALID');
    const active=Object.values(ledger?.activeScopes??{}),locks=active.filter(x=>x?.operationId===H3501_OP);
    if(locks.length!==1||active.some(x=>[2983,3500].includes(x?.lockGeneration)))return hFail('GEN3501_ACTIVE_LOCK_OR_PREDECESSOR_INVALID');
    const lock=locks[0],prov=lock.authorityProvenance,inv=prov?.invocation,identity=prov?.authorityIdentity;
    if(lock.lockGeneration!==3501||lock.governingHead!==H3501_HEAD||lock.lockScope!==H3501_SCOPE||lock.released!==false||!['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||lock.scopeHash!==m163Hash(H3501_SCOPE.toUpperCase())||lock.requestDigest!==pin.request||lock.procedureLocatorDigest!==pin.procedure||prov?.origin!=='CANONICAL_SUCCESSOR'||prov?.bindingDigest!==pin.binding||identity?.operationId!==H3501_OP||identity?.lockGeneration!==3501||identity?.governingHead!==H3501_HEAD||identity?.lockScope!==H3501_SCOPE||identity?.scopeHash!==lock.scopeHash||identity?.requestDigest!==pin.request||identity?.procedureLocatorDigest!==pin.procedure||inv?.commentId!==H3501_COMMENT||inv?.repository!==M163_REPO||inv?.commentBodySha256!==pin.body||inv?.commentAuthorLogin!=='smansfield635-create'||inv?.commentAuthorAssociation!=='OWNER'||inv?.marker!=='REMOTE_OPERATION_SUCCESSOR_REQUEST_V1'||inv?.workflowRunId!==46207328110||inv?.workflowSha!==H3501_HEAD||lock.predecessor?.operationId!==H3500_OP||lock.predecessor?.lockGeneration!==3500||lock.predecessor?.terminalDisposition!=='SUPERSEDED'||lock.predecessor?.authorityInherited!==false||lock.predecessor?.transitionId!==t.transitionId)return hFail('GEN3501_CANONICAL_SUCCESSOR_PROVENANCE_INVALID');
    return {eligible:true,operationId:H3501_OP,lockGeneration:3501,projectId:H_PROJECT,allowedPaths:H3501_PATHS,lockRefHead:head,activationAuthority:false,authorityEffect:'NONE_PATH_RECOGNITION_ONLY'};
  }catch{return hFail('GEN3501_EVIDENCE_PARSE_FAILED');}
}
function h3501Promote(raw,registry,proof){
  if(proof?.eligible!==true||proof.operationId!==H3501_OP||proof.lockGeneration!==3501||!h3501Exact(proof.allowedPaths))throw new Error('GEN3501_ADMISSION_MISSING');
  const projects=(registry?.projects??[]).filter(x=>x.projectId===H_PROJECT);
  if(projects.length!==1||projects[0].status!=='HELD'||!m163Equal(projects[0].ownedPathPrefixes,[])||!m163Equal([...(projects[0].ownedExactPaths??[])].sort(),[...H_PATHS].sort()))throw new Error('GEN3501_HELD_REGISTRATION_MISMATCH');
  const infra=registry?.routerInfrastructure?.projectId;
  if(infra!=='REPOSITORY_AI_ROUTER_INFRASTRUCTURE'||raw?.disposition!=='BLOCK'||!h3501Exact(raw.routes?.map(x=>x.path)))throw new Error('GEN3501_RAW_ROUTE_SCOPE_MISMATCH');
  const routes=raw.routes.map(x=>{
    if(H3501_PRODUCT.includes(x.path)){
      const held=H_PATHS.includes(x.path)&&x.routeClass==='REGISTERED_PROJECT'&&x.projectId===H_PROJECT&&x.disposition==='BLOCK';
      const unregistered=x.routeClass==='UNREGISTERED'&&x.disposition==='BLOCK'&&x.projectId==null;
      if(!unregistered&&!held)throw new Error('GEN3501_PRODUCT_ROUTE_CONFLICT:'+x.path);
      return {...x,routeClass:'GEN3501_AUTHENTIC_HELD_HARVEST_CANDIDATE',projectId:H_PROJECT,disposition:'PASS'};
    }
    if(!H3501_PATHS.includes(x.path)||x.routeClass!=='ROUTER_INFRASTRUCTURE'||x.projectId!==infra||x.disposition!=='PASS')throw new Error('GEN3501_SHARED_ROUTE_CONFLICT:'+x.path);
    return x;
  });
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,admittedCandidateScopeRecognition:'GEN3501_EXACT_ELEVEN_PATHS_ONLY',separateActivationRequired:true};
}
async function h3501Live(paths,task,mutationIntent){
  if(task!==H3501_OP||mutationIntent!==true||!h3501Exact(paths))throw new Error('GEN3501_EXACT_TASK_PATHS_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([fetchM163Json(api+'/issues/comments/'+H3501_COMMENT),fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('GEN3501_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('GEN3501_LEDGER_BLOB_INVALID');
  const blob=doc.encoding==='base64'&&doc.content?.trim()?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')throw new Error('GEN3501_LEDGER_CONTENT_INVALID');
  const ledger=JSON.parse(Buffer.from(blob.content.replace(/\s/g,''),'base64').toString('utf8'));
  const proof=h3501Evidence({source,ledger,head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('GEN3501_PROVENANCE_INVALID:'+proof.code);
  return proof;
}
function h3501ScopeSelfTest(){
  const paths=[...H3501_PATHS],r={operationId:H3501_OP,projectId:H_PROJECT,operationClass:'RUNTIME_OR_AUTHORITY',lockScope:H3501_SCOPE,exactGoverningHead:H3501_HEAD,allowedPaths:paths,subjectIdentity:{candidate:'A7/R8b/C12/M8',archiveSHA256:'265216b3fa69b716fb2d07e4a0d8ea8c7f62dcbfb2a5f7fd474886c951018d9c'}},p={exactGoverningHead:H3501_HEAD,exactAllowedRepositoryPaths:paths},t={predecessor:{lockGeneration:3500,operationId:H3500_OP},successor:{operationId:H3501_OP,governingHead:H3501_HEAD},transitionId:'HARVEST_GEN3500_TO_A7_R8B_C12_M8_20261129_001'};
  const source={id:H3501_COMMENT,user:{login:'smansfield635-create'},author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7163',body:'REMOTE_OPERATION_SUCCESSOR_REQUEST_V1\n'+JSON.stringify({schema:'REMOTE_OPERATION_SUCCESSOR_INVOCATION_REQUEST_v1',repository:M163_REPO,operationRequest:r,constructionProcedure:p,transition:t})};
  const pin={request:m163Hash(JSON.stringify(m163Stable(r))),procedure:m163Hash(JSON.stringify(m163Stable(p))),body:m163Hash(source.body),binding:'a'.repeat(64)};
  const identity={operationId:H3501_OP,lockGeneration:3501,governingHead:H3501_HEAD,lockScope:H3501_SCOPE,scopeHash:m163Hash(H3501_SCOPE.toUpperCase()),requestDigest:pin.request,procedureLocatorDigest:pin.procedure};
  const lock={...identity,state:'ADMITTED_LOCKED',released:false,predecessor:{operationId:H3500_OP,lockGeneration:3500,terminalDisposition:'SUPERSEDED',authorityInherited:false,transitionId:t.transitionId},authorityProvenance:{origin:'CANONICAL_SUCCESSOR',bindingDigest:pin.binding,authorityIdentity:identity,invocation:{commentId:H3501_COMMENT,repository:M163_REPO,commentBodySha256:pin.body,commentAuthorLogin:'smansfield635-create',commentAuthorAssociation:'OWNER',marker:'REMOTE_OPERATION_SUCCESSOR_REQUEST_V1',workflowRunId:46207328110,workflowSha:H3501_HEAD}}};
  const args={source,ledger:{activeScopes:{one:lock}},head:'a'.repeat(40),paths,task:H3501_OP,mutationIntent:true};
  const proof=h3501Evidence(args,pin),infra='REPOSITORY_AI_ROUTER_INFRASTRUCTURE',registry={routerInfrastructure:{projectId:infra},projects:[{projectId:H_PROJECT,status:'HELD',ownedPathPrefixes:[],ownedExactPaths:H_PATHS}]};
  const raw={disposition:'BLOCK',routes:paths.map(path=>!H3501_PRODUCT.includes(path)?{path,routeClass:'ROUTER_INFRASTRUCTURE',projectId:infra,disposition:'PASS'}:H_PATHS.includes(path)?{path,routeClass:'REGISTERED_PROJECT',projectId:H_PROJECT,disposition:'BLOCK'}:{path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'})};
  const rejects=fn=>{try{fn();return false;}catch{return true;}};
  const negative=x=>h3501Evidence({...args,...x},pin).eligible===false;
  const results=[proof.eligible===true,h3501Promote(raw,registry,proof).disposition==='PASS',negative({task:'OTHER'}),negative({paths:paths.slice(1)}),negative({paths:[...paths,'foreign.js']}),negative({paths:[...paths.slice(1),paths[1]]}),negative({source:{...source,body:source.body+' '}}),negative({ledger:{activeScopes:{one:{...lock,released:true}}}}),negative({ledger:{activeScopes:{one:lock,two:lock}}}),negative({ledger:{activeScopes:{one:lock,two:{lockGeneration:3500}}}}),negative({ledger:{activeScopes:{one:{...lock,predecessor:{...lock.predecessor,terminalDisposition:'ACTIVE'}}}}}),h3501Evidence(args).eligible===false,rejects(()=>h3501Promote({...raw,routes:raw.routes.map(x=>x.path===H3501_PRODUCT[0]?{...x,routeClass:'REGISTERED_PROJECT',projectId:'OTHER',disposition:'PASS'}:x)},registry,proof)),rejects(()=>h3501Promote({...raw,routes:raw.routes.map(x=>x.path===paths[0]?{...x,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}:x)},registry,proof)),rejects(()=>h3501Promote(raw,{...registry,projects:[{...registry.projects[0],status:'ACTIVE_REGISTERED_PROJECT'}]},proof))];
  return {result:results.every(Boolean)?'PASS':'FAIL',passed:results.filter(Boolean).length,total:results.length};
}


/* Gen3507: exact authenticated admitted scheduling scope; no project activation,
 * prefix registration, new authority, or change to the seven product files. */
const H3507_OP='DGB_HARVEST_GEN3506_BEHAVIORAL_SCHEDULING_BALANCE_20261129_001';
const H3507_HEAD='a9279233e122bc0cb39461671a35fa8f533a2e51';
const H3507_SCOPE='NINE_SUMMITS:GENEROSITY_HARVEST:FIRST_PARTY:BEHAVIORAL_SCHEDULING_BALANCE';
const H3507_COMMENT=7263425277;
const H3507_RUN=46316026392;
const H3507_PATHS=Object.freeze([".github/ai-router/publication-surfaces/generosity-harvest.json",".github/ai-router/publication-surfaces/nine-summits-universe.json","nine-summits/generosity-harvest/asset-manifest.json","nine-summits/generosity-harvest/behavior-autonomy.v1.mjs","nine-summits/generosity-harvest/behavior-autonomy.v1.test.mjs","nine-summits/generosity-harvest/behavior-encounter.v1.mjs","nine-summits/generosity-harvest/behavior-encounter.v1.test.mjs","nine-summits/generosity-harvest/behavior-program.v1.json","nine-summits/generosity-harvest/integrity.mjs"]);
const H3507_PRODUCT=H3507_PATHS.slice(2);
const H3507_PIN=Object.freeze({request:'beca960f5234af5159264a407bd557545a042e1a577cc6ee008b7b98201be61b',procedure:'5d48a7240a60e8fe1acd9d3efec522d43cb20f60df29f4edae79c8ae4a76f538',body:'677e6577e64d354172fd3e7084ed101cb133d17e3017d0b93f89c256e69a6032',binding:'3197bb8d8b66e0b71eaa6734b2fd8868c3f470c49ecbe54204c1bf4d86df6347'});
const H3507_SCOPE_HASH='4c90d743018f3f6595bdb618f03151ba9ec9e4e0496562c885fc4d57061d1602';
const H3507_ANCHOR='7a78254a5a9e6f1089c97978f87ca262703d2a8f';
const h3507Exact=paths=>Array.isArray(paths)&&paths.length===9&&m163Equal([...paths].sort(),H3507_PATHS);
function h3507Identity(pin){return {operationId:H3507_OP,lockGeneration:3507,governingHead:H3507_HEAD,lockScope:H3507_SCOPE,scopeHash:H3507_SCOPE_HASH,requestDigest:pin.request,procedureLocatorDigest:pin.procedure};}
function h3507Evidence({source,ledger,head,paths,task,mutationIntent}={},pin=H3507_PIN){
  try{
    if(task!==H3507_OP||mutationIntent!==true||!h3507Exact(paths))return hFail('GEN3507_EXACT_TASK_PATHS_REQUIRED');
    if(!/^[a-f0-9]{40}$/.test(head??'')||source?.id!==H3507_COMMENT||source?.user?.login!=='smansfield635-create'||source?.author_association!=='OWNER'||source?.issue_url!=='https://api.github.com/repos/'+M163_REPO+'/issues/7163'||!source?.body?.startsWith('CANONICAL_OPERATION_INTAKE_REQUEST_V1\n')||m163Hash(source.body)!==pin.body)return hFail('GEN3507_OWNER_PACKET_INVALID');
    const packet=JSON.parse(source.body.slice(source.body.indexOf('\n')+1)),r=packet.operationRequest,p=packet.constructionProcedure;
    if(packet.schema!=='CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1'||!m163Equal(Object.keys(packet).sort(),['constructionProcedure','operationRequest','schema'])||r?.operationId!==H3507_OP||r?.projectId!==H_PROJECT||r?.operationClass!=='RUNTIME_OR_AUTHORITY'||p?.operationClass!=='RUNTIME_OR_AUTHORITY'||r?.lockScope!==H3507_SCOPE||r?.exactGoverningHead!==H3507_HEAD||p?.exactGoverningHead!==H3507_HEAD||!h3507Exact(r?.allowedPaths)||!h3507Exact(p?.exactAllowedRepositoryPaths)||r?.subjectIdentity?.baselineGeneration!==3506||r?.subjectIdentity?.baselineCommit!=='5d310ef078aaab583b072fe39ddca30669c022bf'||r?.subjectIdentity?.criteriaFreeze!==7263300046||r?.fingerprintDomain?.domain!=='HARVEST_GEN3506_SCHEDULING_ONLY_V1'||m163Hash(JSON.stringify(m163Stable(r)))!==pin.request||m163Hash(JSON.stringify(m163Stable(p)))!==pin.procedure)return hFail('GEN3507_PACKET_SCOPE_INVALID');
    const active=Object.values(ledger?.activeScopes??{}),locks=active.filter(x=>x?.operationId===H3507_OP);
    if(locks.length!==1||active.some(x=>x?.lockGeneration===3506))return hFail('GEN3507_ACTIVE_LOCK_NOT_UNIQUE_OR_BASELINE_NOT_CLOSED');
    const lock=locks[0],prov=lock.authorityProvenance,inv=prov?.invocation,identity=h3507Identity(pin);
    if(lock.schema!=='REPOSITORY_OPERATION_LOCK_v1'||lock.released!==false||!['ADMITTED_LOCKED','EXECUTING'].includes(lock.state)||!Object.entries(identity).every(([k,v])=>lock[k]===v)||H3507_SCOPE_HASH!==m163Hash(H3507_SCOPE.toUpperCase())||prov?.schema!=='REPOSITORY_OPERATION_AUTHORITY_PROVENANCE_v1'||prov?.origin!=='CANONICAL_INTAKE'||prov?.bindingDigest!==pin.binding||prov?.lineageAnchorCommitSha!==H3507_ANCHOR||!m163Equal(m163Stable(prov?.authorityIdentity),m163Stable(identity))||inv?.schema!=='REPOSITORY_OPERATION_AUTHORITY_INVOCATION_v1'||inv?.commentId!==H3507_COMMENT||inv?.issueNumber!==7163||inv?.repository!==M163_REPO||inv?.commentBodySha256!==pin.body||inv?.commentAuthorLogin!=='smansfield635-create'||inv?.commentAuthorAssociation!=='OWNER'||inv?.marker!=='CANONICAL_OPERATION_INTAKE_REQUEST_V1'||inv?.eventName!=='workflow_dispatch'||inv?.eventAction!=='dispatched'||inv?.dispatchActorLogin!=='github-actions[bot]'||inv?.workflowRunId!==H3507_RUN||inv?.workflowRunAttempt!==1||inv?.workflowSha!==H3507_HEAD||inv?.workflowRef!==M163_REPO+'/.github/workflows/canonical-operation-intake-transport-v1.yml@refs/heads/main')return hFail('GEN3507_CANONICAL_LOCK_PROVENANCE_INVALID');
    const {bindingDigest,...core}=prov;
    if(m163Hash(JSON.stringify(m163Stable(core)))!==bindingDigest)return hFail('GEN3507_PROVENANCE_BINDING_INVALID');
    return {eligible:true,operationId:H3507_OP,lockGeneration:3507,projectId:H_PROJECT,allowedPaths:H3507_PATHS,lockRefHead:head,authorityEffect:'NONE_PATH_RECOGNITION_ONLY',activationAuthority:false};
  }catch{return hFail('GEN3507_EVIDENCE_PARSE_FAILED');}
}
function h3507Promote(raw,registry,proof){
  if(proof?.eligible!==true||proof.operationId!==H3507_OP||proof.lockGeneration!==3507||!h3507Exact(proof.allowedPaths))throw new Error('GEN3507_ADMISSION_MISSING');
  const projects=(registry?.projects??[]).filter(x=>x.projectId===H_PROJECT);
  if(projects.length!==1||projects[0].status!=='HELD'||!m163Equal(projects[0].ownedPathPrefixes,[])||!m163Equal([...(projects[0].ownedExactPaths??[])].sort(),[...H_PATHS].sort()))throw new Error('GEN3507_HELD_REGISTRATION_MISMATCH');
  const infra=registry?.routerInfrastructure?.projectId;
  if(infra!=='REPOSITORY_AI_ROUTER_INFRASTRUCTURE'||raw?.disposition!=='BLOCK'||!h3507Exact(raw.routes?.map(x=>x.path)))throw new Error('GEN3507_RAW_ROUTE_SCOPE_MISMATCH');
  let promoted=0;
  const routes=raw.routes.map(x=>{
    if(H3507_PRODUCT.includes(x.path)){
      if(x.routeClass!=='UNREGISTERED'||x.disposition!=='BLOCK'||x.projectId!=null)throw new Error('GEN3507_PRODUCT_ROUTE_CONFLICT:'+x.path);
      promoted++;
      return {...x,routeClass:'GEN3507_AUTHENTIC_HELD_HARVEST_CANDIDATE',projectId:H_PROJECT,disposition:'PASS'};
    }
    if(!H3507_PATHS.slice(0,2).includes(x.path)||x.routeClass!=='ROUTER_INFRASTRUCTURE'||x.projectId!==infra||x.disposition!=='PASS')throw new Error('GEN3507_SHARED_ROUTE_CONFLICT:'+x.path);
    return x;
  });
  if(promoted!==7)throw new Error('GEN3507_SEVEN_PRODUCT_ROUTE_COUNT_MISMATCH');
  return {...raw,routes,disposition:'PASS',legacyDisposition:raw.disposition,admittedCandidateScopeRecognition:'GEN3507_EXACT_NINE_PATHS_ONLY',separateActivationRequired:true};
}
async function h3507Live(paths,task,mutationIntent){
  if(task!==H3507_OP||mutationIntent!==true||!h3507Exact(paths))throw new Error('GEN3507_EXACT_TASK_PATHS_REQUIRED');
  const api='https://api.github.com/repos/'+M163_REPO;
  const [source,ref]=await Promise.all([fetchM163Json(api+'/issues/comments/'+H3507_COMMENT),fetchM163Json(api+'/git/ref/heads/operation-locks/repository-operation-intake-v1')]);
  const head=ref?.object?.sha;
  if(!/^[a-f0-9]{40}$/.test(head??''))throw new Error('GEN3507_LOCK_REF_INVALID');
  const doc=await fetchM163Json(api+'/contents/.github/operation-intake/active-operation-ledger.v1.json?ref='+head);
  if(!/^[a-f0-9]{40}$/.test(doc?.sha??''))throw new Error('GEN3507_LEDGER_BLOB_INVALID');
  const blob=doc.encoding==='base64'&&doc.content?.trim()?doc:await fetchM163Json(api+'/git/blobs/'+doc.sha);
  if(blob?.encoding!=='base64'||typeof blob.content!=='string')throw new Error('GEN3507_LEDGER_CONTENT_INVALID');
  const bytes=Buffer.from(blob.content.replace(/\s/g,''),'base64');
  if(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')!==doc.sha)throw new Error('GEN3507_LEDGER_BLOB_HASH_MISMATCH');
  const proof=h3507Evidence({source,ledger:JSON.parse(bytes.toString('utf8')),head,paths,task,mutationIntent});
  if(!proof.eligible)throw new Error('GEN3507_PROVENANCE_INVALID:'+proof.code);
  return proof;
}
function h3507ScopeSelfTest(){
  const paths=[...H3507_PATHS],r={operationId:H3507_OP,projectId:H_PROJECT,operationClass:'RUNTIME_OR_AUTHORITY',lockScope:H3507_SCOPE,exactGoverningHead:H3507_HEAD,allowedPaths:paths,subjectIdentity:{baselineGeneration:3506,baselineCommit:'5d310ef078aaab583b072fe39ddca30669c022bf',criteriaFreeze:7263300046},fingerprintDomain:{domain:'HARVEST_GEN3506_SCHEDULING_ONLY_V1'}},p={operationClass:'RUNTIME_OR_AUTHORITY',exactGoverningHead:H3507_HEAD,exactAllowedRepositoryPaths:paths};
  const source={id:H3507_COMMENT,user:{login:'smansfield635-create'},author_association:'OWNER',issue_url:'https://api.github.com/repos/'+M163_REPO+'/issues/7163',body:'CANONICAL_OPERATION_INTAKE_REQUEST_V1\n'+JSON.stringify({schema:'CANONICAL_OPERATION_INTAKE_TRANSPORT_REQUEST_v1',operationRequest:r,constructionProcedure:p})};
  const pin={request:m163Hash(JSON.stringify(m163Stable(r))),procedure:m163Hash(JSON.stringify(m163Stable(p))),body:m163Hash(source.body)},identity=h3507Identity(pin);
  const core={schema:'REPOSITORY_OPERATION_AUTHORITY_PROVENANCE_v1',origin:'CANONICAL_INTAKE',authorityIdentity:identity,lineageAnchorCommitSha:H3507_ANCHOR,invocation:{schema:'REPOSITORY_OPERATION_AUTHORITY_INVOCATION_v1',commentId:H3507_COMMENT,issueNumber:7163,repository:M163_REPO,commentBodySha256:pin.body,commentAuthorLogin:'smansfield635-create',commentAuthorAssociation:'OWNER',marker:'CANONICAL_OPERATION_INTAKE_REQUEST_V1',eventName:'workflow_dispatch',eventAction:'dispatched',dispatchActorLogin:'github-actions[bot]',workflowRunId:H3507_RUN,workflowRunAttempt:1,workflowSha:H3507_HEAD,workflowRef:M163_REPO+'/.github/workflows/canonical-operation-intake-transport-v1.yml@refs/heads/main'}};
  pin.binding=m163Hash(JSON.stringify(m163Stable(core)));
  const lock={...identity,schema:'REPOSITORY_OPERATION_LOCK_v1',state:'ADMITTED_LOCKED',released:false,authorityProvenance:{...core,bindingDigest:pin.binding}};
  const args={source,ledger:{activeScopes:{one:lock}},head:'a'.repeat(40),paths,task:H3507_OP,mutationIntent:true};
  const proof=h3507Evidence(args,pin),infra='REPOSITORY_AI_ROUTER_INFRASTRUCTURE',registry={routerInfrastructure:{projectId:infra},projects:[{projectId:H_PROJECT,status:'HELD',ownedPathPrefixes:[],ownedExactPaths:H_PATHS}]};
  const raw={disposition:'BLOCK',routes:paths.map(path=>H3507_PRODUCT.includes(path)?{path,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}:{path,routeClass:'ROUTER_INFRASTRUCTURE',projectId:infra,disposition:'PASS'})};
  const rejects=fn=>{try{fn();return false;}catch{return true;}},negative=x=>h3507Evidence({...args,...x},pin).eligible===false,changedLock=x=>({ledger:{activeScopes:{one:{...lock,...x}}}});
  const promoted=h3507Promote(raw,registry,proof);
  const results=[proof.eligible===true,promoted.disposition==='PASS'&&promoted.routes.filter(x=>x.projectId===H_PROJECT).length===7&&m163Equal(promoted.routes.slice(0,2),raw.routes.slice(0,2)),negative({task:'OTHER'}),negative({mutationIntent:false}),negative({paths:paths.slice(1)}),negative({paths:[...paths,'other.js']}),negative({paths:[...paths.slice(1),paths[1]]}),negative({source:{...source,body:source.body+' '}}),negative({source:{...source,author_association:'COLLABORATOR'}}),negative(changedLock({released:true})),negative(changedLock({lockGeneration:3506})),negative(changedLock({governingHead:'0'.repeat(40)})),negative(changedLock({authorityProvenance:{...lock.authorityProvenance,bindingDigest:'0'.repeat(64)}})),negative({ledger:{activeScopes:{one:lock,two:lock}}}),negative({ledger:{activeScopes:{one:lock,two:{lockGeneration:3506}}}}),h3507Evidence(args).eligible===false,rejects(()=>h3507Promote({...raw,routes:raw.routes.map(x=>x.path===H3507_PRODUCT[0]?{...x,routeClass:'REGISTERED_PROJECT',projectId:'OTHER',disposition:'PASS'}:x)},registry,proof)),rejects(()=>h3507Promote({...raw,routes:raw.routes.map(x=>x.path===paths[0]?{...x,routeClass:'UNREGISTERED',projectId:null,disposition:'BLOCK'}:x)},registry,proof)),rejects(()=>h3507Promote(raw,{...registry,projects:[{...registry.projects[0],status:'ACTIVE_REGISTERED_PROJECT'}]},proof))];
  return {result:results.every(Boolean)?'PASS':'FAIL',passed:results.filter(Boolean).length,total:results.length};
}
/* Passive CI on the single repair PR is the clean live qualification of this
 * router change. No workflow or transport changes, no arbitrary caller input.
 * Unrelated PRs and later closed operations retain the deterministic fixtures. */
function h3507RepairLiveSelfTest(root){
  if(process.env.GITHUB_EVENT_NAME!=='pull_request'||process.env.GITHUB_HEAD_REF!=='router-gen3508-gen3507-exact-scope')return {result:'NOT_APPLICABLE'};
  const call=spawnSync(process.execPath,[path.join(root,'tools/repository-ai-entry-router.mjs'),'--mutation-intent','--task',H3507_OP,...H3507_PATHS.flatMap(p=>['--path',p])],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:1024*1024});
  let receipt=null;try{receipt=JSON.parse(call.stdout||'{}')}catch{}
  const pass=call.status===0&&receipt?.disposition==='PASS'&&receipt?.pageMutationClassification?.result==='PASS_GOVERNED_RUNTIME_OR_AUTHORITY'&&receipt?.harvest3507AdmissionProvenance?.lockGeneration===3507&&receipt?.governingHead===process.env.EXPECTED_HEAD&&receipt?.routes?.filter(x=>x.projectId===H_PROJECT&&x.disposition==='PASS').length===7&&receipt?.routes?.filter(x=>x.routeClass==='ROUTER_INFRASTRUCTURE'&&x.disposition==='PASS').length===2;
  return {result:pass?'PASS':'FAIL',exitCode:call.status,receipt,error:call.error?.message??null,stderr:call.stderr??null};
}

function selfTest(root) {
  const cases = [
    ['HTML_INSTRUCTION_COPY_IS_MICRO',['index.html'],'add approved instructions copy','STATIC_EDITORIAL_MICRO'],
    ['HTML_TYPO_IS_MICRO',['laws/index.html'],'fix typo in page text','STATIC_EDITORIAL_MICRO'],
    ['CSS_ORDER_IS_MICRO',['assets/compass/compass.capability-carousel.css'],'static presentation order change','STATIC_EDITORIAL_MICRO'],
    ['BOUNDED_CINEMATIC_JS_IS_PAGE_RELEASE',['index.html','assets/compass/compass.orientation-cinematic.js','assets/compass/compass.orientation-cinematic.css','assets/compass/compass.orientation-cinematic.render.js','assets/compass/compass.orientation-cinematic.media.js','scripts/verify-compass-orientation-cinematic.mjs'],'bounded non-interactive cinematic presentation playback','BOUNDED_PAGE_RELEASE'],
    ['CINEMATIC_CONTROLLER_MIX_REMAINS_RUNTIME',['index.html','assets/compass/compass.orientation-cinematic.js','assets/compass/compass.controller.js'],'bounded non-interactive cinematic presentation playback','RUNTIME_OR_AUTHORITY'],
    ['CINEMATIC_NAVIGATION_DECLARATION_REMAINS_RUNTIME',['index.html','assets/compass/compass.orientation-cinematic.js'],'non-interactive cinematic presentation with navigation change','RUNTIME_OR_AUTHORITY'],
    ['GENERIC_JS_REMAINS_RUNTIME',['assets/compass/example.js'],'bounded non-interactive cinematic presentation playback','RUNTIME_OR_AUTHORITY'],
    ['JS_CHANGE_IS_RUNTIME',['assets/compass/compass.controller.js'],'change guidance behavior','RUNTIME_OR_AUTHORITY'],
    ['HTML_NAVIGATION_CHANGE_IS_RUNTIME',['index.html'],'change navigation routing behavior','RUNTIME_OR_AUTHORITY'],
    ['AMBIGUOUS_HTML_FAILS_CLOSED',['index.html'],'update page','RUNTIME_OR_AUTHORITY'],
    ['CONTROL_PLANE_ALWAYS_GOVERNED',['.github/workflows/test.yml'],'edit copy','RUNTIME_OR_AUTHORITY']
  ].map(([id,paths,task,expected]) => {
    const actual = classifyPageMutation(paths,task);
    return {id,expected,actual:actual.mutationClass,pass:actual.mutationClass===expected};
  });
  const decisionFixtures = [
    buildWholeEstateExecutionDecision({mutationClass:'READ_ONLY',canonicalAdmissionRequired:false},['README.md'],'read status'),
    buildWholeEstateExecutionDecision(classifyPageMutation(['index.html'],'fix typo in page text'),['index.html'],'fix typo in page text'),
    buildWholeEstateExecutionDecision(classifyPageMutation(['.github/ai-router/router.v1.json'],'control plane repair'),['.github/ai-router/router.v1.json'],'control plane repair')
  ];
  const decisionChecks = [
    decisionFixtures[0].agentMode === 'NOT_REQUIRED' && decisionFixtures[0].invariants.readOnlyMayEscalateToMutationSemantics === false,
    decisionFixtures[1].gatePolicy.onlySelectedGatesMayBlock === true && decisionFixtures[1].candidateScopeRecognition.candidateCreatedPathNeedsSeparatePersistentRegistrationSolelyBecauseNew === false,
    decisionFixtures[1].precedentReuse.qualifyOnlyDeclaredDeltaAndDirectlyAffectedDependencies === true,
    decisionFixtures[2].agentMode === 'REQUIRED' && decisionFixtures[2].canonicalAdmissionRequired === true,
    decisionFixtures.every((decision) => decision.gatePolicy.filesystemDirectoryPrefixAloneMayBlock === false),
    decisionFixtures.every((decision) => decision.invariants.controlPlaneDefectMayManufactureProductPrerequisite === false),
    decisionFixtures.every((decision) => decision.continuity.mainMovementAloneForcesStrictSuccessor === false)
  ];
  const legacy = runLegacy(root,['--self-test']);
  let legacyReceipt=null;
  try { legacyReceipt=JSON.parse(legacy.stdout||'{}'); } catch {}
  const legacyPass=legacy.status===0&&legacyReceipt?.result==='PASS';
  const m163CandidateScope=m163ScopeSelfTest();
  const gen3290CandidateScope=gen3290ScopeSelfTest();
  const gen3323C2CCandidateScope=gen3323C2CScopeSelfTest();
  const harvestCandidateScope=hScopeSelfTest();
  const harvest3500Scope=h3500ScopeSelfTest();
  const harvest3501Scope=h3501ScopeSelfTest();
  const harvest3507Scope=h3507ScopeSelfTest();
  const harvest3507LiveScope=h3507RepairLiveSelfTest(root);
  return { schema:'PAGE_MUTATION_CLASSIFICATION_INSTRUMENT_SELF_TEST_v1', instrumentId:'PAGE_MUTATION_CLASSIFICATION_INSTRUMENT_v1', result:cases.every((c)=>c.pass)&&decisionChecks.every(Boolean)&&legacyPass&&m163CandidateScope.result==='PASS'&&gen3290CandidateScope.result==='PASS'&&gen3323C2CCandidateScope.result==='PASS'&&harvestCandidateScope.result==='PASS'&&harvest3500Scope.result==='PASS'&&harvest3501Scope.result==='PASS'&&harvest3507Scope.result==='PASS'&&['PASS','NOT_APPLICABLE'].includes(harvest3507LiveScope.result)?'PASS':'FAIL', scenarios:cases, wholeEstateExecutionDecisionChecks:decisionChecks, legacyRouterSelfTest:legacyPass?'PASS':'FAIL', m163CandidateScope,gen3290CandidateScope,gen3323C2CCandidateScope,harvestCandidateScope,harvest3500Scope,harvest3501Scope,harvest3507Scope,harvest3507LiveScope };
}
const root = discoverRoot(process.cwd());
const argv = process.argv.slice(2);
const parsed = parseArgs(argv);
if (parsed.selfTest) { const receipt=selfTest(root); writeReceipt(parsed.output,receipt); process.exit(receipt.result==='PASS'?0:1); }
const paths=collectPaths(root,parsed);
if (!parsed.mutationIntent) {
  const legacy=runLegacy(root,stripOutputArg(argv));
  const routeReceipt=parseLegacyReceipt(legacy);
  const classification={mutationClass:'READ_ONLY',reasonCode:'READ_ONLY_ROUTE',canonicalAdmissionRequired:false,pageExcellenceRequired:false};
  const receipt={...routeReceipt,schema:'REPOSITORY_AI_ENTRY_ROUTER_RECEIPT_v3',mutationIntent:false,wholeEstateExecutionDecision:buildWholeEstateExecutionDecision(classification,paths,parsed.task,routeReceipt)};
  writeReceipt(parsed.output,receipt);
  process.exit(legacy.status??1);
}
const classification=classifyPageMutation(paths,parsed.task);
const proportionalBypass = classification.mutationClass==='STATIC_EDITORIAL_MICRO' || classification.mutationClass==='BOUNDED_PAGE_RELEASE';
const legacy=runLegacy(root,proportionalBypass?stripMutationOnlyArgs(argv):stripOutputArg(argv));
const rawRouteReceipt=parseLegacyReceipt(legacy);
let routeReceipt=rawRouteReceipt;
let gen3096ScopeProof=null;
let gen3096ProofFailure=null;
// Legacy routing owns no general tools/ prefix. Only an authenticated active
// Gen3096 lock may recognize the three exact test paths for this operation.
if(parsed.task===GEN3096_OPERATION_ID && parsed.mutationIntent) {
  try {
    const { GEN3096_SCOPED_TEST_PATHS, verifyGen3096LiveAdmission } = await import('../h-earth-3d/registry/accepted-amendments/h-earth.repository-registry.gen3096-admitted-candidate-scope.js');
    const proof=await verifyGen3096LiveAdmission(paths,parsed.task,parsed.mutationIntent);
    const exactTests=new Set(GEN3096_SCOPED_TEST_PATHS.map(p=>p.slice(1)));
    let promoted=0;
    const routes=rawRouteReceipt.routes.map(route=>{
      if(!exactTests.has(route.path)){
        if(route.projectId!=='H_EARTH'||route.disposition!=='PASS')
          throw new Error('GEN3096_NONTEST_ROUTE_NOT_H_EARTH_PASS');
        return route;
      }
      if(route.routeClass!=='UNREGISTERED'||route.disposition!=='BLOCK')
        throw new Error('GEN3096_LEGACY_TEST_ROUTE_CHANGED');
      promoted+=1;
      return {...route,routeClass:'AUTHENTIC_GEN3096_ADMITTED_TEST_PATH',
        projectId:'H_EARTH',disposition:'PASS'};
    });
    if(routes.length!==8||promoted!==3)
      throw new Error('GEN3096_EIGHT_PATH_ROUTER_COUNT_MISMATCH');
    gen3096ScopeProof=proof;
    routeReceipt={...rawRouteReceipt,routes,disposition:'PASS',
      legacyDisposition:rawRouteReceipt.disposition,
      admittedCandidateScopeRecognition:'GEN3096_EXACT_EIGHT_PATHS_ONLY'};
  }catch(error){
    gen3096ProofFailure=String(error.code??error.message??'GEN3096_PROVENANCE_INVALID');
  }
}
let m163ScopeProof=null;
let m163ScopeFailure=null;
if(parsed.task===M163_OPERATION_ID && parsed.mutationIntent){
  try {
    const proof=await verifyM163LiveAdmission(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=promoteM163Routes(rawRouteReceipt,registry,proof);
    m163ScopeProof=proof;
  }catch(error){
    m163ScopeFailure=String(error.code??error.message??'M163_ADMISSION_INVALID');
  }
}
let gen3290ScopeProof=null;
let gen3290ScopeFailure=null;
if(parsed.task===GEN3290_SOURCE_OPERATION && parsed.mutationIntent){
  try{
    const proof=await verifyGen3290LiveAdmission(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=promoteGen3290Routes(rawRouteReceipt,registry,proof);
    gen3290ScopeProof=proof;
  }catch(error){
    gen3290ScopeFailure=String(error.code??error.message??'GEN3290_PROVENANCE_INVALID');
  }
}
let gen3323C2CScopeProof=null;
let gen3323C2CScopeFailure=null;
if(parsed.task===GEN3323_C2C_SOURCE_OPERATION&&parsed.mutationIntent){
  try{
    const proof=await verifyGen3323C2CLiveAdmission(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=promoteGen3323C2CRoutes(rawRouteReceipt,registry,proof);
    gen3323C2CScopeProof=proof;
  }catch(error){
    gen3323C2CScopeFailure=String(error.code??error.message??'GEN3323_INVALID_PROVENANCE');
  }
}
let harvestScopeProof=null;
let harvestScopeFailure=null;
if(parsed.task===H_OP&&parsed.mutationIntent){
  try{
    const proof=await hLive(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=hPromote(rawRouteReceipt,registry,proof);
    harvestScopeProof=proof;
  }catch(error){harvestScopeFailure=String(error.code??error.message??'HARVEST_PROVENANCE_INVALID');}
}
let harvest3500ScopeProof=null;
let harvest3500ScopeFailure=null;
if(parsed.task===H3500_OP&&parsed.mutationIntent){
  try{
    const proof=await h3500Live(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=h3500Promote(rawRouteReceipt,registry,proof);
    harvest3500ScopeProof=proof;
  }catch(error){harvest3500ScopeFailure=String(error.code??error.message??'GEN3500_PROVENANCE_INVALID');}
}
let harvest3501ScopeProof=null;
let harvest3501ScopeFailure=null;
if(parsed.task===H3501_OP&&parsed.mutationIntent){
  try{
    const proof=await h3501Live(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=h3501Promote(rawRouteReceipt,registry,proof);
    harvest3501ScopeProof=proof;
  }catch(error){harvest3501ScopeFailure=String(error.code??error.message??'GEN3501_PROVENANCE_INVALID');}
}
let harvest3507ScopeProof=null;
let harvest3507ScopeFailure=null;
if(parsed.task===H3507_OP&&parsed.mutationIntent){
  try{
    const proof=await h3507Live(paths,parsed.task,parsed.mutationIntent);
    const registry=JSON.parse(fs.readFileSync(path.join(root,'.github/ai-router/router.v1.json'),'utf8'));
    routeReceipt=h3507Promote(rawRouteReceipt,registry,proof);
    harvest3507ScopeProof=proof;
  }catch(error){harvest3507ScopeFailure=String(error.code??error.message??'GEN3507_PROVENANCE_INVALID');}
}
const blocked=(legacy.status!==0&&!gen3096ScopeProof&&!m163ScopeProof&&!gen3290ScopeProof&&!gen3323C2CScopeProof&&!harvestScopeProof&&!harvest3500ScopeProof&&!harvest3501ScopeProof&&!harvest3507ScopeProof)||routeReceipt.disposition!=='PASS';
const isStatic = classification.mutationClass==='STATIC_EDITORIAL_MICRO';
const passResult = isStatic ? 'PASS_STATIC_EDITORIAL_MICRO' : 'PASS_BOUNDED_PAGE_RELEASE';
const executionResult = isStatic ? 'NOT_REQUIRED_STATIC_EDITORIAL_MICRO' : 'NOT_REQUIRED_BOUNDED_PAGE_RELEASE';
const reasonCode = isStatic ? 'STATIC_EDITORIAL_MICRO_BYPASS_BY_DETERMINISTIC_CLASSIFIER' : 'BOUNDED_PAGE_RELEASE_BYPASS_BY_DETERMINISTIC_CLASSIFIER';
const successReason = isStatic ? 'STATIC_EDITORIAL_MICRO_CLASSIFIED_NO_CANONICAL_INTAKE_REQUIRED' : 'BOUNDED_PAGE_RELEASE_CLASSIFIED_NO_CANONICAL_INTAKE_REQUIRED';
const blockedReason = isStatic ? 'STATIC_EDITORIAL_ROUTE_NOT_PASS' : 'BOUNDED_PAGE_RELEASE_ROUTE_NOT_PASS';
const receipt={
  ...routeReceipt,
  schema:'REPOSITORY_AI_ENTRY_ROUTER_RECEIPT_v3',
  mutationIntent:true,
  ...(gen3096ScopeProof ? {gen3096AdmissionProvenance:gen3096ScopeProof} : {}),
  ...(gen3096ProofFailure ? {gen3096ProvenanceFailure:gen3096ProofFailure} : {}),
  ...(m163ScopeProof ? {gen3264AdmissionProvenance:m163ScopeProof} : {}),
  ...(gen3290ScopeProof ? {gen3290AdmissionProvenance:gen3290ScopeProof} : {}),
  ...(gen3290ScopeFailure ? {gen3290ProvenanceFailure:gen3290ScopeFailure} : {}),
  ...(gen3323C2CScopeProof ? {gen3323C2CAdmissionProvenance:gen3323C2CScopeProof} : {}),
  ...(gen3323C2CScopeFailure ? {gen3323C2CProvenanceFailure:gen3323C2CScopeFailure} : {}),
  ...(m163ScopeFailure ? {gen3264ProvenanceFailure:m163ScopeFailure} : {}),
  ...(harvestScopeProof?{harvestAdmissionProvenance:harvestScopeProof}:{}),
  ...(harvest3500ScopeProof?{harvest3500AdmissionProvenance:harvest3500ScopeProof}:{}),
  ...(harvest3500ScopeFailure?{harvest3500ProvenanceFailure:harvest3500ScopeFailure}:{}),
  ...(harvest3501ScopeProof?{harvest3501AdmissionProvenance:harvest3501ScopeProof}:{}),
  ...(harvest3501ScopeFailure?{harvest3501ProvenanceFailure:harvest3501ScopeFailure}:{}),
   ...(harvestScopeFailure?{harvestProvenanceFailure:harvestScopeFailure}:{}),
   ...(harvest3507ScopeProof?{harvest3507AdmissionProvenance:harvest3507ScopeProof}:{}),
   ...(harvest3507ScopeFailure?{harvest3507ProvenanceFailure:harvest3507ScopeFailure}:{}),
   pageMutationClassification:{
    schema:'PAGE_MUTATION_CLASSIFICATION_RECEIPT_v1',
    instrumentId:'PAGE_MUTATION_CLASSIFICATION_INSTRUMENT_v1',
    result:blocked?'BLOCK':(proportionalBypass?passResult:'PASS_GOVERNED_RUNTIME_OR_AUTHORITY'),
    ...classification,
    declaredPaths:paths,
    task:parsed.task||null,
    ambiguityPolicy:'RUNTIME_OR_AUTHORITY'
  },
  wholeEstateExecutionDecision:buildWholeEstateExecutionDecision(classification,paths,parsed.task,routeReceipt),
  ...(proportionalBypass?{operationIntakeExecution:blocked?null:{
    schema:'REPOSITORY_AI_EXECUTION_ROUTE_RESOLUTION_RECEIPT_v1',
    result:executionResult,
    backendId:null,
    canonicalAdmissionRequired:false,
    reasonCode
  }}:{}),
  disposition:proportionalBypass?(blocked?routeReceipt.disposition:'PASS'):routeReceipt.disposition,
  reasonCodes:[...new Set([...(routeReceipt.reasonCodes??[]),proportionalBypass?(blocked?blockedReason:successReason):'WHOLE_ESTATE_EXECUTION_DECISION_BOUND'])]
};
writeReceipt(parsed.output,receipt);
process.exit(blocked?1:0);
