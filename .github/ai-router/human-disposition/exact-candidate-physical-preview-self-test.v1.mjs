#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const readJson = rel => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const readText = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const fail = (code, detail) => { throw new Error(`${code}:${detail}`); };
const assert = (condition, code, detail) => { if (!condition) fail(code, detail); };

const contract = readJson('.github/ai-router/human-disposition/exact-candidate-physical-preview-contract.v1.json');
const applicability = readJson('.github/ai-router/human-disposition/exact-candidate-physical-preview-applicability.v1.json');
const entry = readJson('AI_ENTRYPOINT.json');
const agents = readText('AGENTS.md');
const gaps = readJson('.github/ai-router/system-continuity/gap-registry.v1.json');
const hEarth = readJson('.github/ai-router/projects/h-earth/entrypoint.v1.json');
const hEarthAgents = readText('h-earth-3d/AGENTS.md');
const showroomHEarthAgents = readText('showroom/globe/h-earth/AGENTS.md');
const audralia = readJson('.github/ai-router/human-disposition/projects/audralia/binding.v1.json');
const zionts = readJson('.github/ai-router/projects/showroom-globe-zionts/entrypoint.v1.json');
const community = readJson('.github/ai-router/publication-surfaces/consider-the-energy.json');

assert(contract.schema === 'EXACT_CANDIDATE_PHYSICAL_PREVIEW_V1', 'CONTRACT_SCHEMA', contract.schema);
assert(contract.status === 'ACTIVE_FAIL_CLOSED', 'CONTRACT_STATUS', contract.status);
assert(contract.transport.providerNeutral === false, 'TRANSPORT', 'providerNeutral: preserve existing first-party/owner-controlled policy');
assert(contract.transport.readOnly === true, 'TRANSPORT', 'readOnly');
assert(contract.transport.repositoryMutation === false, 'TRANSPORT', 'repositoryMutation');
assert(contract.transport.productionMutation === false, 'TRANSPORT', 'productionMutation');
assert(contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false, 'TRANSPORT', 'productionDeploymentAsPreviewWorkaroundAllowed');
assert(contract.candidateFinalization.declaredRequiredPhysicalReviewIsCandidateFinalizationStep === true, 'FINALIZATION', 'declaredRequiredPhysicalReviewIsCandidateFinalizationStep');
assert(contract.candidateFinalization.mutationClosedEvidenceContinuesBeforeDispositionAllowed === false, 'FINALIZATION', 'mutationClosedEvidenceContinuesBeforeDispositionAllowed');
assert(contract.checkpoint.checkpointType === 'CANDIDATE_PERCEPTUAL_ACCEPTANCE', 'CHECKPOINT', contract.checkpoint.checkpointType);
assert(contract.checkpoint.bindingClass === 'CANDIDATE_BOUND', 'CHECKPOINT', contract.checkpoint.bindingClass);
assert(contract.eligibility.finalPhysicalGateRequiresImmutableCandidateIdentity === true, 'IDENTITY', 'immutable candidate required');
assert(contract.eligibility.branchAliasAloneSufficientForFinalGate === false, 'IDENTITY', 'branch alias must not qualify final gate');

for (const disposition of ['KEEP', 'ONE_REPAIR', 'REJECT']) {
  assert(Object.hasOwn(contract.dispositions, disposition), 'DISPOSITION_MISSING', disposition);
}
const one = contract.dispositions.ONE_REPAIR;
assert(one.originalAdmittedScopeMustRemainActive === true, 'ONE_REPAIR', 'active scope required');
assert(one.allowedPathsMayExpand === false, 'ONE_REPAIR', 'allowed paths expansion');
assert(one.intentMayExpand === false, 'ONE_REPAIR', 'intent expansion');
assert(one.authorityMayExpand === false, 'ONE_REPAIR', 'authority expansion');
assert(one.architectureMayExpand === false, 'ONE_REPAIR', 'architecture expansion');
assert(one.newImmutableCandidateIdentityRequired === true, 'ONE_REPAIR', 'new identity required');
assert(contract.terminalClosureBoundary.oneRepairAfterTerminalClosureAllowed === false, 'TERMINAL_BOUNDARY', 'repair after closure');
assert(contract.terminalClosureBoundary.furtherMutationRequires === 'FRESH_ORDINARY_ADMISSION_OR_LAWFUL_SUCCESSOR', 'TERMINAL_BOUNDARY', 'fresh authority requirement');
assert(contract.releaseBoundary.keepCreatesMergeAuthority === false, 'RELEASE_BOUNDARY', 'merge authority');
assert(contract.releaseBoundary.keepCreatesDeploymentAuthority === false, 'RELEASE_BOUNDARY', 'deployment authority');
assert(contract.releaseBoundary.keepCreatesPublicationAuthority === false, 'RELEASE_BOUNDARY', 'publication authority');
assert(contract.releaseBoundary.finalPagesExactHeadVerificationRequired === true, 'RELEASE_BOUNDARY', 'live exact-head verification');

const binding = entry.exactCandidatePhysicalPreview;
assert(binding && binding.contract === '.github/ai-router/human-disposition/exact-candidate-physical-preview-contract.v1.json', 'ENTRYPOINT_BINDING', 'contract');
assert(binding.selfTest === '.github/ai-router/human-disposition/exact-candidate-physical-preview-self-test.v1.mjs', 'ENTRYPOINT_BINDING', 'selfTest');
assert(binding.checkpointType === 'CANDIDATE_PERCEPTUAL_ACCEPTANCE', 'ENTRYPOINT_BINDING', 'checkpointType');
assert(binding.bindingClass === 'CANDIDATE_BOUND', 'ENTRYPOINT_BINDING', 'bindingClass');
assert(binding.productionDeploymentAsPreviewWorkaroundAllowed === false, 'ENTRYPOINT_BINDING', 'production preview workaround');
assert(binding.publicationBoundary === 'PUBLICATION_RELEASE_CONTRACT_UNCHANGED', 'ENTRYPOINT_BINDING', 'publication boundary');

for (const marker of [
  'If physical/perceptual review is an admitted candidate-finalization gate',
  'preserve exact-candidate identity',
  'KEEP | ONE_REPAIR | REJECT',
  'MUTATION_CLOSED_EVIDENCE_CONTINUES',
  'Preview unavailability preserves the candidate',
  'it does not authorize production deployment'
]) {
  assert(agents.includes(marker), 'AGENTS_DISCOVERY', marker);
}

assert(applicability.schema === 'EXACT_CANDIDATE_PHYSICAL_PREVIEW_APPLICABILITY_v1', 'APPLICABILITY', 'schema');
assert(applicability.status === 'ACTIVE_FAIL_CLOSED', 'APPLICABILITY', 'status');
assert(applicability.rootContract === '.github/ai-router/human-disposition/exact-candidate-physical-preview-contract.v1.json', 'APPLICABILITY', 'rootContract');
assert(applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'APPLICABILITY', 'production preview workaround');
assert(applicability.genericHeadlessMayMasqueradeAsPhysicalDeviceAcceptance === false, 'APPLICABILITY', 'headless physical acceptance');
for (const surface of ['H_EARTH_CORE', 'AUDRALIA', 'H_EARTH_AWARDS', 'COMMUNITY_CONSIDER_THE_ENERGY', 'SHOWROOM_GLOBE_ZIONTS']) {
  assert(Boolean(applicability.surfaces[surface]), 'APPLICABILITY_SURFACE', surface);
  assert(applicability.surfaces[surface].finalLiveVerificationStillRequired === true, 'APPLICABILITY_LIVE_VERIFY', surface);
}
assert(applicability.surfaces.AUDRALIA.genericHeadlessCreatesPhysicalDeviceAcceptance === false, 'AUDRALIA_APPLICABILITY', 'generic headless');
assert(applicability.surfaces.COMMUNITY_CONSIDER_THE_ENERGY.genericHeadlessCreatesPhysicalDeviceAcceptance === false, 'COMMUNITY_APPLICABILITY', 'generic headless');
assert(applicability.oneRepairBoundary.originalAdmittedScopeMustRemainActive === true, 'APPLICABILITY_ONE_REPAIR', 'active scope');
assert(applicability.oneRepairBoundary.allowedPathIntentAuthorityOrArchitectureExpansionAllowed === false, 'APPLICABILITY_ONE_REPAIR', 'scope expansion');
assert(applicability.oneRepairBoundary.newImmutableCandidateIdentityRequired === true, 'APPLICABILITY_ONE_REPAIR', 'new identity');

assert(hEarth.exactCandidatePhysicalPreview?.status === 'ACTIVE_FAIL_CLOSED', 'H_EARTH_BINDING', 'status');
assert(hEarth.exactCandidatePhysicalPreview?.rootContract === applicability.rootContract, 'H_EARTH_BINDING', 'root contract');
assert(hEarth.exactCandidatePhysicalPreview?.candidateFinalizationBeforeTerminalClosureWhenDeclared === true, 'H_EARTH_BINDING', 'candidate finalization');
assert(hEarth.exactCandidatePhysicalPreview?.productionDeploymentAsPreviewWorkaroundAllowed === false, 'H_EARTH_BINDING', 'production preview workaround');
assert(hEarth.exactCandidatePhysicalPreview?.genericHeadlessCreatesPhysicalDeviceAcceptance === false, 'H_EARTH_BINDING', 'headless physical acceptance');
assert(hEarth.exactCandidatePhysicalPreview?.finalLiveExactHeadVerificationRequired === true, 'H_EARTH_BINDING', 'live verification');
for (const rel of [applicability.rootContract, '.github/ai-router/human-disposition/exact-candidate-physical-preview-applicability.v1.json']) {
  assert(hEarth.requiredInstructions.includes(rel), 'H_EARTH_REQUIRED_INSTRUCTION', rel);
}
for (const marker of ['exact-candidate-physical-preview-contract.v1.json', 'candidate-finalization', 'KEEP', 'ONE_REPAIR', 'REJECT', 'Do not deploy production merely to obtain preview evidence']) {
  assert(hEarthAgents.includes(marker), 'H_EARTH_AGENTS_PREVIEW', marker);
}
for (const marker of ['exact-candidate-physical-preview-contract.v1.json', 'candidate-finalization', 'KEEP', 'ONE_REPAIR', 'REJECT', 'Production deployment is not a preview workaround']) {
  assert(showroomHEarthAgents.includes(marker), 'SHOWROOM_H_EARTH_AGENTS_PREVIEW', marker);
}

assert(audralia.exactCandidatePhysicalPreview?.contract === applicability.rootContract, 'AUDRALIA_BINDING', 'contract');
assert(audralia.exactCandidatePhysicalPreview?.candidateFinalizationWhenDeclared === true, 'AUDRALIA_BINDING', 'candidate finalization');
assert(audralia.exactCandidatePhysicalPreview?.productionDeploymentAsPreviewWorkaroundAllowed === false, 'AUDRALIA_BINDING', 'production preview workaround');
assert(audralia.exactCandidatePhysicalPreview?.genericHeadlessCreatesPhysicalDeviceAcceptance === false, 'AUDRALIA_BINDING', 'headless physical acceptance');
assert(audralia.exactCandidatePhysicalPreview?.finalLiveExactHeadVerificationRequired === true, 'AUDRALIA_BINDING', 'live verification');
assert(audralia.startupLoadOrder.includes(applicability.rootContract), 'AUDRALIA_STARTUP', 'contract');
assert(audralia.startupLoadOrder.includes('.github/ai-router/human-disposition/exact-candidate-physical-preview-applicability.v1.json'), 'AUDRALIA_STARTUP', 'applicability');
assert(audralia.rules.includes('DO_NOT_DEPLOY_PRODUCTION_MERELY_TO_OBTAIN_PREVIEW_OR_PHYSICAL_REVIEW_EVIDENCE'), 'AUDRALIA_RULE', 'no production preview workaround');

assert(zionts.exactCandidatePhysicalPreview?.contract === applicability.rootContract, 'ZIONTS_BINDING', 'contract');
assert(zionts.exactCandidatePhysicalPreview?.candidateFinalizationBeforeTerminalClosureWhenDeclared === true, 'ZIONTS_BINDING', 'candidate finalization');
assert(zionts.exactCandidatePhysicalPreview?.productionDeploymentAsPreviewWorkaroundAllowed === false, 'ZIONTS_BINDING', 'production preview workaround');
const zOrder = zionts.procedures?.implementationOrder || [];
for (const stage of [
  'FREEZE_IMMUTABLE_EXACT_CANDIDATE',
  'EXACT_CANDIDATE_PHYSICAL_PREVIEW_WHEN_PHYSICAL_OR_PERCEPTUAL_REVIEW_IS_DECLARED',
  'CANDIDATE_PERCEPTUAL_ACCEPTANCE_KEEP_ONE_REPAIR_OR_REJECT',
  'ONE_REPAIR_IF_SELECTED_REQUALIFY_DELTA_FREEZE_NEW_SHA_AND_PREVIEW_AGAIN',
  'TERMINAL_MUTATION_CLOSURE_AFTER_KEEP_OR_REJECT',
  'SEPARATE_EXACT_HEAD_MERGE_AND_PUBLICATION_AUTHORITY',
  'FINAL_LIVE_EXACT_HEAD_VERIFICATION'
]) {
  assert(zOrder.includes(stage), 'ZIONTS_SEQUENCE', stage);
}
assert(zOrder.indexOf('EXACT_CANDIDATE_PHYSICAL_PREVIEW_WHEN_PHYSICAL_OR_PERCEPTUAL_REVIEW_IS_DECLARED') < zOrder.indexOf('TERMINAL_MUTATION_CLOSURE_AFTER_KEEP_OR_REJECT'), 'ZIONTS_SEQUENCE', 'preview must precede terminal closure');
assert(zOrder.indexOf('TERMINAL_MUTATION_CLOSURE_AFTER_KEEP_OR_REJECT') < zOrder.indexOf('SEPARATE_EXACT_HEAD_MERGE_AND_PUBLICATION_AUTHORITY'), 'ZIONTS_SEQUENCE', 'closure must precede release authority');

assert(!community.description.includes('Physical-device lifecycle acceptance occurs only after exact-head publication'), 'COMMUNITY_BINDING', 'historical post-publication-only rule survived');
assert(community.description.includes('exact-head publication verification'), 'COMMUNITY_BINDING', 'published scope');
assert(contract.candidateFinalization.declaredRequiredPhysicalReviewIsCandidateFinalizationStep === true, 'CONTRACT_BINDING', 'candidate finalization');
assert(contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false, 'CONTRACT_BINDING', 'production preview default prohibition');
assert(applicability.genericHeadlessMayMasqueradeAsPhysicalDeviceAcceptance === false, 'CONTRACT_BINDING', 'generic headless boundary');
assert(community.description.includes('final authoritative live exact-head verification remains required'), 'COMMUNITY_BINDING', 'live verification');

const gap = gaps.records.find(record => record.gapId === 'EXACT_CANDIDATE_PHYSICAL_PREVIEW_CONTINUITY');
assert(Boolean(gap), 'GAP_REGISTRY', 'missing exact-candidate preview gap');
assert(gap.status === 'OPEN', 'GAP_REGISTRY', `unexpected status ${gap.status}`);
assert(gap.authorityCreated === false, 'GAP_REGISTRY', 'authorityCreated');
assert(gap.coordinationIssue === 3464, 'GAP_REGISTRY', 'coordination issue');


// Gen3273 one-time exception: keep the global fail-closed prohibition and all hard gates.
const exceptionKey = 'H_EARTH_GEN3273_PR7399_20261114';
const contractExceptions = contract.ownerDirectedProductionReviewExceptions || {};
const applicabilityExceptions = applicability.ownerDirectedProductionReviewExceptions || {};
assert(Object.keys(contractExceptions).includes(exceptionKey), 'H_EARTH_EXCEPTION', 'original exact exception retained');
assert(Object.keys(applicabilityExceptions).includes(exceptionKey), 'H_EARTH_EXCEPTION', 'original exact applicability exception retained');
const exception = contractExceptions[exceptionKey];
assert(Boolean(exception), 'H_EARTH_EXCEPTION', 'missing one-time exception');
assert(JSON.stringify(exception) === JSON.stringify(applicabilityExceptions[exceptionKey]), 'H_EARTH_EXCEPTION', 'contract/applicability identity drift');
assert(exception.scope === 'H_EARTH_CORE' && exception.product.pullRequest === 7399, 'H_EARTH_EXCEPTION', 'scope or PR drift');
assert(exception.product.headSha === 'cf8d6acae2e3c095419037556afe9c19a22f6ad2', 'H_EARTH_EXCEPTION', 'product head drift');
assert(exception.product.rendererGitObject === '01fc835791064945ad2f1b45fc5d68ae90e81444', 'H_EARTH_EXCEPTION', 'renderer digest drift');
assert(exception.ownerVisualDisposition === 'PENDING_OWNER_REVIEW' && exception.artisticKeepDeclared === false, 'H_EARTH_EXCEPTION', 'aesthetic acceptance must remain pending');
assert(exception.createsPrecedent === false && exception.appliesToOtherProducts === false, 'H_EARTH_EXCEPTION', 'unbounded precedent forbidden');
assert(exception.releaseAuthorityCreatedByException === false && exception.finalizationRequiresSeparateCanonicalAdmission === true, 'H_EARTH_EXCEPTION', 'admission not a release');
assert(exception.experienceAnchorHardGateRequired === true && exception.sourceIntegrityAndAssetGatesRequired === true && exception.selectedPreflightPassBeforeDeploymentRequired === true, 'H_EARTH_EXCEPTION', 'hard gates must remain');
assert(exception.liveExactHeadVerificationRequired === true && exception.explicitExactHeadPagesDeploymentRequired === true, 'H_EARTH_EXCEPTION', 'exact Pages proof required');
assert(exception.grassRootCount === 3805291 && exception.grassGpuBytes === 60884656, 'H_EARTH_EXCEPTION', 'grass source identity drift');
assert(contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'H_EARTH_EXCEPTION', 'default prohibition remains');

// Gen3536 one-time exception: independent exact candidate; no inherited exception authority.
const doorExploreExceptionKey = 'DOOR_EXPLORE_GEN3536_PR7765_20261202';
const doorExploreException = contractExceptions[doorExploreExceptionKey];
assert(Object.keys(contractExceptions).sort().join('|') === [exceptionKey, doorExploreExceptionKey, 'DOOR_EXPLORE_GEN3546_PR7776_20261202', 'EDUCATION_LEAF_HOME_BATH_GEN3567_PR7798_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3571_PR7804_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3575_PR7809_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3579_PR7814_20261210'].sort().join('|'), 'DOOR_EXPLORE_EXCEPTION', 'only seven explicitly bound exception records');
assert(Object.keys(applicabilityExceptions).sort().join('|') === [exceptionKey, doorExploreExceptionKey, 'DOOR_EXPLORE_GEN3546_PR7776_20261202', 'EDUCATION_LEAF_HOME_BATH_GEN3567_PR7798_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3571_PR7804_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3575_PR7809_20261210', 'EDUCATION_LEAF_HOME_BATH_GEN3579_PR7814_20261210'].sort().join('|'), 'DOOR_EXPLORE_EXCEPTION', 'applicability allowlist');
assert(Boolean(doorExploreException), 'DOOR_EXPLORE_EXCEPTION', 'missing record');
assert(JSON.stringify(doorExploreException) === JSON.stringify(applicabilityExceptions[doorExploreExceptionKey]), 'DOOR_EXPLORE_EXCEPTION', 'contract/applicability identity drift');
assert(doorExploreException.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && doorExploreException.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES', 'DOOR_EXPLORE_EXCEPTION', 'schema/status');
assert(doorExploreException.scope === 'DOOR_EXPLORE_SPATIAL' && doorExploreException.product.pullRequest === 7765 && doorExploreException.product.headSha === 'fa7947d0a07029724525d057b98a958ed2905183', 'DOOR_EXPLORE_EXCEPTION', 'exact scope/PR/head');
assert(doorExploreException.canonicalAdmission.issue === 2910 && doorExploreException.canonicalAdmission.commentId === 7358485873 && doorExploreException.canonicalAdmission.lockGeneration === 3537 && doorExploreException.ownerAuthorization.commentId === 7358390427, 'DOOR_EXPLORE_EXCEPTION', 'admission and owner binding');
assert(JSON.stringify(doorExploreException.product.preparedGitObjects) === JSON.stringify({"assets/door-explore/earth-instrument-v2.mjs":"0e4c7ea68b386bc57fa2300e09118560588a9070","door/index.html":"0e8f2f3fd8daf4ff8d5e34c9ce2a97ff61c05327","explore/index.html":"75cc528f760c0822bad253d52ab4d3fafef1537c"}), 'DOOR_EXPLORE_EXCEPTION', 'prepared product object identities');
assert(doorExploreException.appliesToOtherProducts === false && doorExploreException.createsPrecedent === false, 'DOOR_EXPLORE_EXCEPTION', 'no inherited or general exception');
assert(doorExploreException.ownerVisualDisposition === 'PENDING_OWNER_REVIEW' && doorExploreException.artisticKeepDeclared === false && doorExploreException.physicalDeviceAcceptanceClaimed === false, 'DOOR_EXPLORE_EXCEPTION', 'no false acceptance');
assert(doorExploreException.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'DOOR_EXPLORE_EXCEPTION', 'global prohibition unchanged');
assert(doorExploreException.applicableProductGatesRequired === true && doorExploreException.sourceIntegrityAndAssetGatesRequired === true && doorExploreException.selectedPreflightPassBeforeDeploymentRequired === true, 'DOOR_EXPLORE_EXCEPTION', 'all product gates remain');
assert(doorExploreException.retainedPreflight.runId === 46962502700 && doorExploreException.retainedPreflight.artifactId === 15648967094 && doorExploreException.retainedPreflight.targetHead === 'fa7947d0a07029724525d057b98a958ed2905183', 'DOOR_EXPLORE_EXCEPTION', 'retained exact-head preflight');
assert(doorExploreException.explicitExactHeadPagesDeploymentRequired === true && doorExploreException.liveExactHeadVerificationRequired === true && doorExploreException.releaseAuthorityCreatedByException === false && doorExploreException.finalizationRequiresSeparateCanonicalAdmission === true, 'DOOR_EXPLORE_EXCEPTION', 'separate release gate');
assert(doorExploreException.rollback.originalProductParent === '497bd30e7428b83fc0aeea3ebf969ee0ed6e52da' && JSON.stringify(doorExploreException.rollback.originalProductGitObjects) === JSON.stringify({"assets/door-explore/earth-instrument-v2.mjs":"a733f481ba0344be52c3779590a08db56f926629","door/index.html":"9ae444da718a2d3512b0915058a8cf7efb5db44b","explore/index.html":"bd5b09ae62b99cf93dd9c3c901eb671aae9b4be1"}), 'DOOR_EXPLORE_EXCEPTION', 'reversible original product identity');
assert(doorExploreException.experimentalDisposition === 'HOLD_COLD_TAIL_QUALIFICATION', 'DOOR_EXPLORE_EXCEPTION', 'hold preserved');


// Gen3546 one-time exception: exact single-literal correction, no inherited exception or waiver.
const gen3546Key = 'DOOR_EXPLORE_GEN3546_PR7776_20261202';
const gen3546 = contractExceptions[gen3546Key];
assert(Boolean(gen3546) && JSON.stringify(gen3546) === JSON.stringify(applicabilityExceptions[gen3546Key]), 'GEN3546_EXCEPTION', 'exact identical exception records');
assert(gen3546.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && gen3546.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES' && gen3546.scope === 'DOOR_EXPLORE_SPATIAL', 'GEN3546_EXCEPTION', 'schema/status/scope');
assert(gen3546.operationId === 'DOOR_EXPLORE_GEN3546_ONE_TIME_PRODUCTION_REVIEW_POLICY_EXCEPTION_20261202_001' && gen3546.canonicalAdmission.issue === 2910 && gen3546.canonicalAdmission.commentId === 7365292344 && gen3546.canonicalAdmission.lockGeneration === 3547 && gen3546.ownerAuthorization.issue === 2910 && gen3546.ownerAuthorization.commentId === 7364355350, 'GEN3546_EXCEPTION', 'exact canonical admission and owner authorization');
assert(gen3546.product.pullRequest === 7776 && gen3546.product.headSha === 'ab00d69e7c3abc65b81cdaf7fdb5e1c6dda080af' && JSON.stringify(gen3546.product.preparedGitObjects) === JSON.stringify({"assets/door-explore/earth-instrument-v2.mjs":"0e4c7ea68b386bc57fa2300e09118560588a9070","door/index.html":"0e8f2f3fd8daf4ff8d5e34c9ce2a97ff61c05327","explore/index.html":"4367d62c6d117c3a56623d6a05662230e055f2b3"}), 'GEN3546_EXCEPTION', 'exact candidate and computational object identities');
assert(gen3546.appliesToOtherProducts === false && gen3546.createsPrecedent === false && gen3546.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'GEN3546_EXCEPTION', 'global prohibition retained');
assert(gen3546.ownerVisualDisposition === 'PENDING_OWNER_REVIEW' && gen3546.artisticKeepDeclared === false && gen3546.physicalDeviceAcceptanceClaimed === false && gen3546.experimentalDisposition === 'HOLD_COLD_TAIL_QUALIFICATION', 'GEN3546_EXCEPTION', 'owner review and cold tail hold');
assert(gen3546.applicableProductGatesRequired === true && gen3546.sourceIntegrityAndAssetGatesRequired === true && gen3546.selectedPreflightPassBeforeDeploymentRequired === true && gen3546.explicitExactHeadPagesDeploymentRequired === true && gen3546.liveExactHeadVerificationRequired === true && gen3546.releaseAuthorityCreatedByException === false && gen3546.finalizationRequiresSeparateCanonicalAdmission === true, 'GEN3546_EXCEPTION', 'separate release authority and gates');
assert(gen3546.retainedPreflight.runId === 47005236042 && gen3546.retainedPreflight.artifactId === 15671832616 && gen3546.retainedPreflight.targetHead === 'ab00d69e7c3abc65b81cdaf7fdb5e1c6dda080af' && gen3546.retainedPreflight.stage === 'STAGED_NOT_LIVE' && gen3546.retainedPreflight.directionalMovementCssPx === 401 && gen3546.retainedPreflight.elapsedMs === 34 && gen3546.retainedPreflight.interactionTimeoutMs === 1500 && gen3546.actualLiveEarlyNormalMotionDirectionalMovementRequired === true && gen3546.liveInteractionTimeoutMs === 1500, 'GEN3546_EXCEPTION', 'retained qualification is not live acceptance');
assert(gen3546.rollback.originalProductParent === 'f19cf4b311c2e378a053f2b8ae609eacb2363c46' && JSON.stringify(gen3546.rollback.originalProductGitObjects) === JSON.stringify({"assets/door-explore/earth-instrument-v2.mjs":"0e4c7ea68b386bc57fa2300e09118560588a9070","door/index.html":"0e8f2f3fd8daf4ff8d5e34c9ce2a97ff61c05327","explore/index.html":"75cc528f760c0822bad253d52ab4d3fafef1537c"}) && gen3546.rollback.originalProductGitObjects['assets/door-explore/earth-instrument-v2.mjs'] === gen3546.product.preparedGitObjects['assets/door-explore/earth-instrument-v2.mjs'] && gen3546.rollback.originalProductGitObjects['door/index.html'] === gen3546.product.preparedGitObjects['door/index.html'], 'GEN3546_EXCEPTION', 'rollback preserves computational improvements');

// Gen3567 controlled personal-use release: exact candidate, explicit outstanding requirements.
const lhbKey = 'EDUCATION_LEAF_HOME_BATH_GEN3567_PR7798_20261210';
const lhb = contractExceptions[lhbKey];
assert(Boolean(lhb) && JSON.stringify(lhb) === JSON.stringify(applicabilityExceptions[lhbKey]), 'LHB_V9_EXCEPTION', 'identical records');
assert(lhb.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && lhb.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES' && lhb.scope === 'EDUCATION:LEAF_HOME_BATH:LIVE_TRAINING_STUDIO', 'LHB_V9_EXCEPTION', 'bounded schema and scope');
assert(lhb.operationId === 'EDUCATION_LEAF_HOME_BATH_GEN3567_CONTROLLED_RELEASE_EXCEPTION_20261210_001' && lhb.canonicalAdmission.issue === 7791 && lhb.canonicalAdmission.commentId === 7600721945 && lhb.canonicalAdmission.lockGeneration === 3568 && lhb.originalProductAdmission.lockGeneration === 3567 && lhb.ownerAuthorization.commentId === 7600592854, 'LHB_V9_EXCEPTION', 'authority bindings');
assert(lhb.product.pullRequest === 7798 && lhb.product.headSha === '9fde1ff9937be59114ad456bd393ba039dc150c6' && JSON.stringify(lhb.product.preparedGitObjects) === JSON.stringify({".github/ai-router/publication-surfaces/leaf-home-bath.json":"0d06b30b7cd83a17d350d06c560c8083beeb97eb","products/education/leaf-home-bath/index.html":"35f00144b903f88185ba6a821e64c771d78406dd","products/education/leaf-home-bath/verify.mjs":"49713635220d859f646921792d0d44c99609e0dc"}), 'LHB_V9_EXCEPTION', 'exact product identities');
assert(lhb.appliesToOtherProducts === false && lhb.createsPrecedent === false && lhb.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'LHB_V9_EXCEPTION', 'global policy preserved');
assert(JSON.stringify(lhb.deferredQualification) === JSON.stringify({"physicalDeviceAcceptance":"OUTSTANDING_NOT_PASS","browserCloseReopen":"OUTSTANDING_NOT_PASS","nativeBackupRestore":"OUTSTANDING_NOT_PASS","multipleTabContention":"OUTSTANDING_NOT_PASS"}) && lhb.physicalDeviceAcceptanceClaimed === false && lhb.fullInstructionalAcceptanceClaimed === false && lhb.artisticKeepDeclared === false && lhb.ownerVisualDisposition === 'PENDING_OWNER_REVIEW', 'LHB_V9_EXCEPTION', 'no false acceptance');
assert(lhb.allOtherApplicableAcceptanceRetained === true && lhb.applicableProductGatesRequired === true && lhb.sourceIntegrityAndAssetGatesRequired === true && lhb.selectedPreflightPassBeforeDeploymentRequired === true && lhb.explicitExactHeadPagesDeploymentRequired === true && lhb.liveExactHeadVerificationRequired === true && lhb.releaseAuthorityCreatedByException === false && lhb.finalizationRequiresSeparateCanonicalAdmission === true, 'LHB_V9_EXCEPTION', 'all other gates and separate authority');
assert(JSON.stringify(lhb.retainedPreflight) === JSON.stringify({"runId":48646505999,"artifactId":16454309016,"targetHead":"9fde1ff9937be59114ad456bd393ba039dc150c6","stage":"STAGED_NOT_LIVE","interactionsPassed":27,"interactionsTotal":27,"pageErrors":0,"consoleErrors":0}) && lhb.rollback.originalProductParent === '3fae207ea7cc6e17ecd326491f8f2ded3609ee02' && lhb.privateEditionAndExistingProgressPreserved === true, 'LHB_V9_EXCEPTION', 'preflight and rollback custody');

// Gen3571 controlled personal-use release: exact candidate, explicit outstanding requirements.
const lhb10Key = 'EDUCATION_LEAF_HOME_BATH_GEN3571_PR7804_20261210';
const lhb10 = contractExceptions[lhb10Key];
assert(Boolean(lhb10) && JSON.stringify(lhb10) === JSON.stringify(applicabilityExceptions[lhb10Key]), 'LHB_V10_EXCEPTION', 'identical records');
assert(lhb10.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && lhb10.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES' && lhb10.scope === 'EDUCATION:LEAF_HOME_BATH:LIVE_TRAINING_STUDIO', 'LHB_V10_EXCEPTION', 'bounded schema and scope');
assert(lhb10.operationId === 'EDUCATION_LEAF_HOME_BATH_GEN3571_CONTROLLED_RELEASE_EXCEPTION_20261210_001' && lhb10.canonicalAdmission.issue === 7791 && lhb10.canonicalAdmission.commentId === 7603301472 && lhb10.canonicalAdmission.lockGeneration === 3572 && lhb10.originalProductAdmission.lockGeneration === 3571 && lhb10.ownerAuthorization.commentId === 7603248616, 'LHB_V10_EXCEPTION', 'authority bindings');
assert(lhb10.product.pullRequest === 7804 && lhb10.product.headSha === '2229d593f195baddd480a539a6fc5316ddacb3dc' && JSON.stringify(lhb10.product.preparedGitObjects) === JSON.stringify({".github/ai-router/publication-surfaces/leaf-home-bath.json":"0b347de8900b5e0846562d36d02a0dad71002427","products/education/leaf-home-bath/index.html":"baf680f25e4ac5b4c47cb23152a33e75272c32be","products/education/leaf-home-bath/verify.mjs":"8d3016e1da3db0be5e708ce260c2c57ddadc6855"}), 'LHB_V10_EXCEPTION', 'exact product identities');
assert(lhb10.appliesToOtherProducts === false && lhb10.createsPrecedent === false && lhb10.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'LHB_V10_EXCEPTION', 'global policy preserved');
assert(JSON.stringify(lhb10.deferredQualification) === JSON.stringify({"physicalDeviceAcceptance":"OUTSTANDING_NOT_PASS","browserCloseReopen":"OUTSTANDING_NOT_PASS","nativeBackupRestore":"OUTSTANDING_NOT_PASS","multipleTabContention":"OUTSTANDING_NOT_PASS","audiblePlayback":"OUTSTANDING_NOT_PASS"}) && lhb10.physicalDeviceAcceptanceClaimed === false && lhb10.fullInstructionalAcceptanceClaimed === false && lhb10.artisticKeepDeclared === false && lhb10.ownerVisualDisposition === 'PENDING_OWNER_REVIEW', 'LHB_V10_EXCEPTION', 'no false acceptance');
assert(lhb10.allOtherApplicableAcceptanceRetained === true && lhb10.applicableProductGatesRequired === true && lhb10.sourceIntegrityAndAssetGatesRequired === true && lhb10.selectedPreflightPassBeforeDeploymentRequired === true && lhb10.explicitExactHeadPagesDeploymentRequired === true && lhb10.liveExactHeadVerificationRequired === true && lhb10.releaseAuthorityCreatedByException === false && lhb10.finalizationRequiresSeparateCanonicalAdmission === true, 'LHB_V10_EXCEPTION', 'all other gates and separate authority');
assert(JSON.stringify(lhb10.retainedPreflight) === JSON.stringify({"runId":48665880634,"artifactId":16464078734,"targetHead":"2229d593f195baddd480a539a6fc5316ddacb3dc","stage":"STAGED_NOT_LIVE","interactionsPassed":30,"interactionsTotal":30,"pageErrors":0,"consoleErrors":0}) && lhb10.rollback.originalProductParent === 'c6c2d2a0bc094eab5731d889ada9d6dc5fd7c5e0' && lhb10.privateEditionAndExistingProgressPreserved === true, 'LHB_V10_EXCEPTION', 'preflight and rollback custody');

// Gen3575 controlled personal-use release: exact candidate, explicit outstanding requirements.
const lhb11Key = 'EDUCATION_LEAF_HOME_BATH_GEN3575_PR7809_20261210';
const lhb11 = contractExceptions[lhb11Key];
assert(Boolean(lhb11) && JSON.stringify(lhb11) === JSON.stringify(applicabilityExceptions[lhb11Key]), 'LHB_V11_EXCEPTION', 'identical records');
assert(lhb11.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && lhb11.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES' && lhb11.scope === 'EDUCATION:LEAF_HOME_BATH:LIVE_TRAINING_STUDIO', 'LHB_V11_EXCEPTION', 'bounded schema and scope');
assert(lhb11.operationId === 'EDUCATION_LEAF_HOME_BATH_GEN3575_CONTROLLED_RELEASE_EXCEPTION_20261210_001' && lhb11.canonicalAdmission.issue === 7791 && lhb11.canonicalAdmission.commentId === 7605668261 && lhb11.canonicalAdmission.lockGeneration === 3576 && lhb11.originalProductAdmission.lockGeneration === 3575 && lhb11.ownerAuthorization.commentId === 7605564263, 'LHB_V11_EXCEPTION', 'authority bindings');
assert(lhb11.product.pullRequest === 7809 && lhb11.product.headSha === '9968eba71cc0fb719af4099e8c1b313e38658d40' && JSON.stringify(lhb11.product.preparedGitObjects) === JSON.stringify({".github/ai-router/publication-surfaces/leaf-home-bath.json":"9c1d39dc5ecf1e5341a6126442f0733f58b6e98b","products/education/leaf-home-bath/index.html":"9ccc720447de787824fbb18e36817ddd0bd31ae0","products/education/leaf-home-bath/verify.mjs":"cf692d759df64d77ee247550378f2b6f9da205d8"}), 'LHB_V11_EXCEPTION', 'exact product identities');
assert(lhb11.appliesToOtherProducts === false && lhb11.createsPrecedent === false && lhb11.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'LHB_V11_EXCEPTION', 'global policy preserved');
assert(JSON.stringify(lhb11.deferredQualification) === JSON.stringify({"physicalDeviceAcceptance":"OUTSTANDING_NOT_PASS","browserCloseReopen":"OUTSTANDING_NOT_PASS","nativeBackupRestore":"OUTSTANDING_NOT_PASS","multipleTabContention":"OUTSTANDING_NOT_PASS","audiblePlayback":"OUTSTANDING_NOT_PASS"}) && lhb11.physicalDeviceAcceptanceClaimed === false && lhb11.fullInstructionalAcceptanceClaimed === false && lhb11.artisticKeepDeclared === false && lhb11.ownerVisualDisposition === 'PENDING_OWNER_REVIEW', 'LHB_V11_EXCEPTION', 'no false acceptance');
assert(lhb11.allOtherApplicableAcceptanceRetained === true && lhb11.applicableProductGatesRequired === true && lhb11.sourceIntegrityAndAssetGatesRequired === true && lhb11.selectedPreflightPassBeforeDeploymentRequired === true && lhb11.explicitExactHeadPagesDeploymentRequired === true && lhb11.liveExactHeadVerificationRequired === true && lhb11.releaseAuthorityCreatedByException === false && lhb11.finalizationRequiresSeparateCanonicalAdmission === true, 'LHB_V11_EXCEPTION', 'all other gates and separate authority');
assert(JSON.stringify(lhb11.retainedPreflight) === JSON.stringify({"runId":48683320021,"artifactId":16473068484,"targetHead":"9968eba71cc0fb719af4099e8c1b313e38658d40","stage":"STAGED_NOT_LIVE","interactionsPassed":26,"interactionsTotal":26,"pageErrors":0,"consoleErrors":0}) && lhb11.rollback.originalProductParent === '9bebf523171a429328a6837d2ceed679589692c8' && lhb11.privateEditionAndExistingProgressPreserved === true, 'LHB_V11_EXCEPTION', 'preflight and rollback custody');

// Gen3579 controlled personal-use release: exact candidate, explicit outstanding requirements.
const lhb12Key = 'EDUCATION_LEAF_HOME_BATH_GEN3579_PR7814_20261210';
const lhb12 = contractExceptions[lhb12Key];
assert(Boolean(lhb12) && JSON.stringify(lhb12) === JSON.stringify(applicabilityExceptions[lhb12Key]), 'LHB_V12_EXCEPTION', 'identical records');
assert(lhb12.schema === 'EXACT_CANDIDATE_OWNER_DIRECTED_PRODUCTION_REVIEW_EXCEPTION_v1' && lhb12.status === 'AUTHORIZED_ONE_TIME_PENDING_RELEASE_GATES' && lhb12.scope === 'EDUCATION:LEAF_HOME_BATH:LIVE_TRAINING_STUDIO', 'LHB_V12_EXCEPTION', 'bounded schema and scope');
assert(lhb12.operationId === 'EDUCATION_LEAF_HOME_BATH_GEN3579_CONTROLLED_RELEASE_EXCEPTION_20261210_001' && lhb12.canonicalAdmission.issue === 7791 && lhb12.canonicalAdmission.commentId === 7607181895 && lhb12.canonicalAdmission.lockGeneration === 3580 && lhb12.originalProductAdmission.lockGeneration === 3579 && lhb12.ownerAuthorization.commentId === 7607172279, 'LHB_V12_EXCEPTION', 'authority bindings');
assert(lhb12.product.pullRequest === 7814 && lhb12.product.headSha === '488bdecb06ee6c4e9aed8a6e536a6b70ecf55efb' && JSON.stringify(lhb12.product.preparedGitObjects) === JSON.stringify({".github/ai-router/publication-surfaces/leaf-home-bath.json":"6c1b7c82d2ededa534c351ab2733b1473facca1c","products/education/leaf-home-bath/index.html":"5d1242b6dee7888491fb086be13ce8c5f3d36f2d","products/education/leaf-home-bath/verify.mjs":"25d042cb41fb52743250e41e310eb2f93e4bbff5"}), 'LHB_V12_EXCEPTION', 'exact product identities');
assert(lhb12.appliesToOtherProducts === false && lhb12.createsPrecedent === false && lhb12.globalPreviewDefaultUnchanged === true && contract.transport.productionDeploymentAsPreviewWorkaroundAllowed === false && applicability.productionDeploymentAsPreviewWorkaroundAllowed === false, 'LHB_V12_EXCEPTION', 'global policy preserved');
assert(JSON.stringify(lhb12.deferredQualification) === JSON.stringify({"physicalDeviceAcceptance":"OUTSTANDING_NOT_PASS","browserCloseReopen":"OUTSTANDING_NOT_PASS","nativeBackupRestore":"OUTSTANDING_NOT_PASS","multipleTabContention":"OUTSTANDING_NOT_PASS","audiblePlayback":"OUTSTANDING_NOT_PASS"}) && lhb12.physicalDeviceAcceptanceClaimed === false && lhb12.fullInstructionalAcceptanceClaimed === false && lhb12.artisticKeepDeclared === false && lhb12.ownerVisualDisposition === 'PENDING_OWNER_REVIEW', 'LHB_V12_EXCEPTION', 'no false acceptance');
assert(lhb12.allOtherApplicableAcceptanceRetained === true && lhb12.applicableProductGatesRequired === true && lhb12.sourceIntegrityAndAssetGatesRequired === true && lhb12.selectedPreflightPassBeforeDeploymentRequired === true && lhb12.explicitExactHeadPagesDeploymentRequired === true && lhb12.liveExactHeadVerificationRequired === true && lhb12.releaseAuthorityCreatedByException === false && lhb12.finalizationRequiresSeparateCanonicalAdmission === true, 'LHB_V12_EXCEPTION', 'all other gates and separate authority');
assert(JSON.stringify(lhb12.retainedPreflight) === JSON.stringify({"runId":48694117549,"artifactId":16477763157,"targetHead":"488bdecb06ee6c4e9aed8a6e536a6b70ecf55efb","stage":"STAGED_NOT_LIVE","interactionsPassed":30,"interactionsTotal":30,"pageErrors":0,"consoleErrors":0}) && lhb12.rollback.originalProductParent === '475f8ac14e98d59ba6284c0eed69bdd825bbc7f7' && lhb12.privateEditionAndExistingProgressPreserved === true, 'LHB_V12_EXCEPTION', 'preflight and rollback custody');

console.log('EXACT_CANDIDATE_PHYSICAL_PREVIEW_SELF_TEST_PASS');
