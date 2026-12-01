#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import cp from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  stable,
  hashObject,
  sha256,
  commandDigest,
  fail,
  readJson,
  writeJson,
  parseArgs,
  loadJsonAtIdentity,
  assertObject,
  assertRepositoryPath
} from './lib.v1.mjs';
import { resolveToolset } from './toolset-resolver.v1.mjs';
import { selectBackend } from './backend-selector.v1.mjs';
const PRE_ADMISSION_PACKET_COMPILER_DESCRIPTOR='CANONICAL_PACKET_COMPILER_EXECUTION_V1';

function run(command, args, options = {}) {
  const visible = options.visible === true;
  const result = cp.spawnSync(command, args, {
    cwd: options.cwd,
    env: options.env,
    encoding: visible ? undefined : 'utf8',
    stdio: visible ? 'inherit' : undefined,
    maxBuffer: 64 * 1024 * 1024
  });
  return {
    status: result.status ?? 1,
    stdout: visible ? '' : (result.stdout ?? ''),
    stderr: visible ? '' : (result.stderr ?? ''),
    error: result.error ? result.error.message : null,
    visible
  };
}

function git(root, args, allowFailure = false) {
  const result = run('git', args, { cwd: root, env: process.env });
  if (!allowFailure && (result.error || result.status !== 0)) fail('GIT_COMMAND_FAILED', `${args.join(' ')}:${result.stderr || result.error}`);
  return result;
}

function ensureToolingHead(root, head) {
  const present = git(root, ['cat-file', '-e', `${head}^{commit}`], true);
  if (present.status === 0) return;
  const fetched = git(root, ['fetch', '--no-tags', 'origin', head], true);
  if (fetched.status !== 0) fail('EXACT_TOOLING_HEAD_UNAVAILABLE', head);
  if (git(root, ['cat-file', '-e', `${head}^{commit}`], true).status !== 0) fail('EXACT_TOOLING_HEAD_UNAVAILABLE', head);
}

function safeEnvironment() {
  const keys = ['PATH', 'HOME', 'CI', 'RUNNER_TEMP', 'TMPDIR', 'TEMP', 'TMP', 'NODE_OPTIONS'];
  return Object.fromEntries(keys.filter(key => process.env[key] != null).map(key => [key, process.env[key]]));
}

// An exact, source-pinned credential exception for the previously admitted C2-C
// Gen3323 live provenance qualifier only. General fixed commands remain token-free.
const C2C_PROVENANCE_V2_DESCRIPTOR = 'DGB_GRAPHICS_C2C_GEN3323_LIVE_TWO_PATH_ROUTER_QUALIFICATION_DESCRIPTOR_V2';
const C2C_PROVENANCE_V2_TOOL = 'DGB_GRAPHICS_C2C_GEN3323_FIXED_LIVE_TWO_PATH_ROUTER_QUALIFIER_V2';
const C2C_PROVENANCE_OPERATION = 'DGB_GRAPHICS_C2C_GEN3323_FIXED_LIVE_TWO_PATH_ROUTER_QUALIFICATION_20261116_001';
const C2C_PROVENANCE_SCRIPT = 'tools/ai-room-transport/dgb-graphics-c2c-gen3323-live-router.v1.mjs';
const C2C_ORIGINAL_ROUTER_HEAD = '3a59780d37e4eaea4fa83e533ff311b5e752033e';
const C2C_ORIGINAL_ROUTER_BLOB = 'a6fb641242975150831f29be00c4e12eb8f230ed';
export function safeEnvironmentForDescriptor(descriptor, fixedCommand) {
  const env = safeEnvironment();
  const credential = descriptor?.authenticatedProvenanceCredential;
  if (credential === undefined) return env;
  const spec = descriptor?.commandSpecification;
  const args = fixedCommand?.args;
  const bound = descriptor?.descriptorId === C2C_PROVENANCE_V2_DESCRIPTOR
    && descriptor?.toolId === C2C_PROVENANCE_V2_TOOL
    && descriptor?.operationId === C2C_PROVENANCE_OPERATION
    && /^[0-9a-f]{40}$/.test(descriptor?.exactToolingHead ?? '')
    && descriptor?.exactToolingHead !== '3f19f84b7ff375690c57ed28d4037a1518db3f38'
    && spec?.scriptPath === C2C_PROVENANCE_SCRIPT
    && spec?.executable === 'node'
    && spec?.shell === false
    && spec?.extraArgumentsAllowed === false
    && spec?.environmentOverridesAllowed === false
    && fixedCommand?.executable === 'node'
    && Array.isArray(args) && args[0] === C2C_PROVENANCE_SCRIPT
    && args.includes('--candidate-head')
    && args[args.indexOf('--candidate-head') + 1] === C2C_ORIGINAL_ROUTER_HEAD
    && credential?.schema === 'C2C_GEN3323_EXACT_PROVENANCE_CREDENTIAL_v1'
    && credential?.status === 'ENABLED_EXACT_QUALIFIER_ONLY'
    && credential?.routerSourceHead === C2C_ORIGINAL_ROUTER_HEAD
    && credential?.routerGitBlob === C2C_ORIGINAL_ROUTER_BLOB
    && credential?.purpose === 'READ_ONLY_OWNER_COMMENT_AND_LOCK_LEDGER';
  if (!bound) fail('C2C_GEN3323_PROVENANCE_CREDENTIAL_SCOPE_REJECTED');
  const token = process.env.GITHUB_TOKEN;
  if (typeof token !== 'string' || token.length === 0) fail('C2C_GEN3323_PROVENANCE_GITHUB_TOKEN_MISSING');
  env.GITHUB_TOKEN = token; // never logged, serialized into arguments, or forwarded to other descriptor commands
  return env;
}

export function buildFixedCommand(descriptor, inputs, payloadReceiptPath, manifestArtifactPath = null) {
  const specification = assertObject(descriptor.commandSpecification, 'COMMAND_SPECIFICATION_INVALID');
  if (specification.shell !== false) fail('SHELL_EXECUTION_PROHIBITED');
  if (specification.extraArgumentsAllowed !== false) fail('EXTRA_ARGUMENTS_PROHIBITION_MISSING');
  if (specification.environmentOverridesAllowed !== false) fail('ENVIRONMENT_OVERRIDE_PROHIBITION_MISSING');
  const executable = specification.executable;
  const scriptPath = assertRepositoryPath(specification.scriptPath, 'REGISTERED_SCRIPT_PATH_INVALID');
  const fixedArguments = specification.fixedArguments ?? [];
  const fixedArgumentsPosition = specification.fixedArgumentsPosition ?? 'AFTER_SCRIPT';
  if (!['BEFORE_SCRIPT', 'AFTER_SCRIPT'].includes(fixedArgumentsPosition)) fail('FIXED_ARGUMENTS_POSITION_INVALID', fixedArgumentsPosition);
  const args = fixedArgumentsPosition === 'BEFORE_SCRIPT'
    ? [...fixedArguments, scriptPath]
    : [scriptPath, ...fixedArguments];
  for (const binding of specification.inputArgumentBindings ?? []) {
    if (!Object.hasOwn(inputs, binding.inputField)) fail('REGISTERED_INPUT_BINDING_MISSING', binding.inputField);
    args.push(binding.argument, String(inputs[binding.inputField]));
  }
  for (const binding of specification.outputArgumentBindings ?? []) {
    let outputPath;
    if (binding.runtimeValue === 'COMMAND_PAYLOAD_RECEIPT_PATH') outputPath = payloadReceiptPath;
    else if (binding.runtimeValue === 'COMMAND_MANIFEST_ARTIFACT_PATH' && manifestArtifactPath) outputPath = manifestArtifactPath;
    else fail('UNSUPPORTED_OUTPUT_BINDING', binding.runtimeValue);
    args.push(binding.argument, outputPath);
  }
  return { executable, args, digest: commandDigest(executable, args) };
}

export function extractRegisteredStructuredFailurePayload(descriptor, execution) {
  if (descriptor?.descriptorId !== 'FIXED_EXACT_HEAD_QUALIFICATION_EXECUTION') return null;
  if (!Number.isInteger(execution?.status) || execution.status === 0 || execution.error != null) return null;
  const allowedKeys = ['detail', 'errorCode', 'result', 'schema'];
  const candidates = [];
  for (const line of String(execution.stderr ?? '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) continue;
    let value;
    try { value = JSON.parse(trimmed); } catch { continue; }
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    if (value.schema !== 'RESUME_BOUND_EXACT_HEAD_QUALIFICATION_FAILURE_v1') continue;
    if (value.result !== 'FAIL_CLOSED') continue;
    if (typeof value.errorCode !== 'string' || value.errorCode.length === 0) continue;
    if (!(value.detail === null || typeof value.detail === 'string')) continue;
    const keys = Object.keys(value).sort();
    if (keys.length !== allowedKeys.length || keys.some((key, index) => key !== allowedKeys[index])) continue;
    candidates.push(value);
  }
  return candidates.length === 1 ? stable(candidates[0]) : null;
}

function changedPaths(toolRoot) {
  const status = git(toolRoot, ['status', '--porcelain=v1', '--untracked-files=all'], true);
  if (status.status !== 0) fail('TOOLING_WORKTREE_STATUS_FAILED');
  return status.stdout.split(/\r?\n/).filter(Boolean).map(line => line.slice(3).trim()).sort();
}

function validateChangedPaths(descriptor, paths) {
  const allowed = descriptor.allowedMutationPaths ?? [];
  const prohibited = descriptor.prohibitedPaths ?? [];
  for (const changed of paths) {
    if (prohibited.some(prefix => changed === prefix || changed.startsWith(prefix))) fail('PROHIBITED_PATH_MUTATED', changed);
    if (!allowed.includes(changed)) fail('UNAUTHORIZED_PATH_MUTATED', changed);
  }
}

function materializeToolingRoot(root, descriptor, worktreeParent) {
  const toolRoot = path.join(worktreeParent, 'tooling');
  const materialization = descriptor.toolingMaterialization ?? null;
  if (materialization?.mode !== 'BOUNDED_SPARSE_INDEX') {
    git(root, ['worktree', 'add', '--detach', toolRoot, descriptor.exactToolingHead]);
    return { toolRoot, mode: 'LEGACY_FULL_WORKTREE', cleanup: () => git(root, ['worktree', 'remove', '--force', toolRoot], true) };
  }

  const sparsePaths = Array.isArray(materialization.sparsePaths) ? materialization.sparsePaths.map(value => assertRepositoryPath(value, 'TOOLING_SPARSE_PATH_INVALID')) : [];
  if (sparsePaths.length === 0) fail('TOOLING_SPARSE_PATHS_REQUIRED');
  const entryLimitExclusive = Number(materialization.sparseIndexEntryLimitExclusive ?? 5000);
  if (!Number.isInteger(entryLimitExclusive) || entryLimitExclusive < 2) fail('TOOLING_SPARSE_ENTRY_LIMIT_INVALID');
  const origin = git(root, ['config', '--get', 'remote.origin.url']).stdout.trim();
  if (!origin) fail('TOOLING_ORIGIN_URL_UNAVAILABLE');

  fs.mkdirSync(toolRoot, { recursive: true });
  git(toolRoot, ['init', '.']);
  git(toolRoot, ['remote', 'add', 'origin', origin]);
  const fetched = run('git', ['-c', 'protocol.version=2', 'fetch', '--no-tags', '--depth=1', '--filter=blob:none', 'origin', descriptor.exactToolingHead], { cwd: toolRoot, env: process.env });
  if (fetched.status !== 0 || fetched.error) fail('EXACT_TOOLING_HEAD_SPARSE_FETCH_FAILED', fetched.stderr || fetched.error);
  git(toolRoot, ['sparse-checkout', 'init', '--cone', '--sparse-index']);
  git(toolRoot, ['sparse-checkout', 'set', ...sparsePaths]);
  git(toolRoot, ['checkout', '--detach', 'FETCH_HEAD']);
  if (git(toolRoot, ['config', '--bool', 'index.sparse']).stdout.trim() !== 'true') fail('TOOLING_SPARSE_INDEX_NOT_ACTIVE');
  const entries = git(toolRoot, ['ls-files', '--sparse']).stdout.split(/\r?\n/).filter(Boolean).length;
  if (entries >= entryLimitExclusive) fail('TOOLING_SPARSE_INDEX_BOUND_EXCEEDED', `${entries}:${entryLimitExclusive}`);
  console.log(`AI_TOOLING_PHASE BOUNDED_SPARSE_TOOLING_READY entries=${entries}`);
  return { toolRoot, mode: 'BOUNDED_SPARSE_INDEX', cleanup: () => fs.rmSync(toolRoot, { recursive: true, force: true }) };
}

function readRemoteHead(toolRoot, targetBranchRef) {
  const result = git(toolRoot, ['ls-remote', '--heads', 'origin', targetBranchRef], true);
  if (result.status !== 0 || result.error) fail('WRITEBACK_REMOTE_HEAD_UNAVAILABLE', result.stderr || result.error || targetBranchRef);
  const lines = result.stdout.split(/\r?\n/).filter(Boolean);
  if (lines.length !== 1) fail('WRITEBACK_REMOTE_BRANCH_NOT_EXACTLY_ONE', `${targetBranchRef}:${lines.length}`);
  const [head, ref] = lines[0].trim().split(/\s+/);
  if (ref !== targetBranchRef || !/^[0-9a-f]{40}$/.test(head ?? '')) fail('WRITEBACK_REMOTE_HEAD_INVALID', lines[0]);
  return head;
}

export function validateWritebackSpecification(descriptor, selectedBackend = 'GITHUB_ACTIONS_CLEAN_EXECUTION') {
  const specification = descriptor.writebackSpecification ?? null;
  if (specification == null) return null;
  if (selectedBackend !== 'GITHUB_ACTIONS_CLEAN_EXECUTION') fail('WRITEBACK_BACKEND_NOT_AUTHORIZED', selectedBackend);
  if (!specification || typeof specification !== 'object' || Array.isArray(specification)) fail('WRITEBACK_SPECIFICATION_INVALID');
  if (!['FAST_FORWARD_EXACT_BRANCH','FAST_FORWARD_EXACT_BRANCH_TREE_GRAFT'].includes(specification.mode)) fail('WRITEBACK_MODE_NOT_AUTHORIZED', specification.mode ?? null);
  const targetBranchRef = String(specification.targetBranchRef ?? '');
  if (!/^refs\/heads\/[A-Za-z0-9][A-Za-z0-9._\/-]*$/.test(targetBranchRef) || targetBranchRef.includes('..') || targetBranchRef.includes('//') || targetBranchRef.endsWith('/')) fail('WRITEBACK_BRANCH_NOT_FIXED', targetBranchRef);
  if (targetBranchRef === 'refs/heads/main' || targetBranchRef === 'refs/heads/master') fail('WRITEBACK_MAIN_TARGET_PROHIBITED', targetBranchRef);
  const expectedBranchHead = String(specification.expectedBranchHead ?? '');
  if (!/^[0-9a-f]{40}$/.test(expectedBranchHead)) fail('WRITEBACK_EXPECTED_HEAD_NOT_FIXED', expectedBranchHead);
  if (specification.mode === 'FAST_FORWARD_EXACT_BRANCH' && expectedBranchHead !== descriptor.exactToolingHead) fail('WRITEBACK_EXPECTED_HEAD_TOOLING_HEAD_MISMATCH', `${expectedBranchHead}:${descriptor.exactToolingHead}`);
  const commitMessage = String(specification.commitMessage ?? '');
  if (!commitMessage || commitMessage.length > 200 || /[\r\n]/.test(commitMessage)) fail('WRITEBACK_COMMIT_MESSAGE_INVALID');
  if (specification.fastForwardOnly !== true) fail('WRITEBACK_FAST_FORWARD_ONLY_REQUIRED');
  if (specification.mode === 'FAST_FORWARD_EXACT_BRANCH') {
    if (specification.requireChangedPaths !== true) fail('WRITEBACK_CHANGED_PATHS_REQUIRED');
    if (!Array.isArray(descriptor.allowedMutationPaths) || descriptor.allowedMutationPaths.length === 0) fail('WRITEBACK_ALLOWED_MUTATION_PATHS_REQUIRED');
    return stable({ mode: specification.mode, targetBranchRef, expectedBranchHead, commitMessage, fastForwardOnly: true, requireChangedPaths: true });
  }
  if (specification.requireChangedPaths !== false) fail('TREE_GRAFT_CHANGED_PATHS_MUST_BE_FALSE');
  const recoveryRemoteHead = specification.recoveryRemoteHead == null ? null : String(specification.recoveryRemoteHead);
  if (recoveryRemoteHead != null && !/^[0-9a-f]{40}$/.test(recoveryRemoteHead)) fail('TREE_GRAFT_RECOVERY_REMOTE_HEAD_INVALID', recoveryRemoteHead);
  const graft = assertObject(specification.treeGraft, 'TREE_GRAFT_SPECIFICATION_REQUIRED');
  const directoryPath = assertRepositoryPath(graft.directoryPath, 'TREE_GRAFT_DIRECTORY_PATH_INVALID');
  const indexObjectSha = String(graft.indexObjectSha ?? '');
  const snapshotTreeSha = String(graft.snapshotTreeSha ?? '');
  const sourceCandidateCommit = String(graft.sourceCandidateCommit ?? '');
  if (!/^[0-9a-f]{40}$/.test(sourceCandidateCommit)) fail('TREE_GRAFT_SOURCE_COMMIT_INVALID', sourceCandidateCommit);
  if (!/^[0-9a-f]{40}$/.test(indexObjectSha)) fail('TREE_GRAFT_INDEX_OBJECT_INVALID', indexObjectSha);
  if (!/^[0-9a-f]{40}$/.test(snapshotTreeSha)) fail('TREE_GRAFT_SNAPSHOT_TREE_INVALID', snapshotTreeSha);
  return stable({ mode: specification.mode, targetBranchRef, expectedBranchHead, recoveryRemoteHead, commitMessage, fastForwardOnly: true, requireChangedPaths: false, treeGraft: { directoryPath, indexObjectSha, snapshotTreeSha, sourceCandidateCommit } });
}

function pushFastForwardWithToken(toolRoot, targetBranchRef) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) fail('WRITEBACK_GITHUB_TOKEN_UNAVAILABLE');
  const authorization = Buffer.from(`x-access-token:${token}`, 'utf8').toString('base64');
  const args = ['-c', `http.https://github.com/.extraheader=AUTHORIZATION: basic ${authorization}`, 'push', '--porcelain', 'origin', `HEAD:${targetBranchRef}`];
  const result = run('git', args, { cwd: toolRoot, env: process.env });
  if (result.status !== 0 || result.error) fail('WRITEBACK_FAST_FORWARD_PUSH_FAILED', result.stderr || result.error || 'git push failed');
}

export function stageValidatedWritebackPaths({ descriptor, toolRoot, changed }) {
  if (!Array.isArray(changed) || changed.length === 0) fail('WRITEBACK_NO_CHANGED_PATHS');
  validateChangedPaths(descriptor, changed);
  git(toolRoot, ['add', '--sparse', '-A', '--', ...changed]);
  const staged = git(toolRoot, ['diff', '--cached', '--name-only']).stdout.split(/\r?\n/).filter(Boolean).sort();
  if (JSON.stringify(staged) !== JSON.stringify(changed)) fail('WRITEBACK_STAGED_PATH_SET_MISMATCH', `${JSON.stringify(changed)}:${JSON.stringify(staged)}`);
  return staged;
}

function performRegisteredTreeGraftWriteback({ descriptor, specification, toolRoot, payloadReceiptPath }) {
  const actualToolingHead = git(toolRoot, ['rev-parse', 'HEAD^{commit}']).stdout.trim();
  if (actualToolingHead !== descriptor.exactToolingHead) fail('TOOLING_HEAD_MISMATCH', `${descriptor.exactToolingHead}:${actualToolingHead}`);
  const remoteBefore = readRemoteHead(toolRoot, specification.targetBranchRef);
  const acceptedRemoteHeads = new Set([specification.expectedBranchHead, specification.recoveryRemoteHead].filter(Boolean));
  if (!acceptedRemoteHeads.has(remoteBefore)) fail('WRITEBACK_REMOTE_HEAD_MISMATCH', `${[...acceptedRemoteHeads].join('|')}:${remoteBefore}`);
  if (changedPaths(toolRoot).length !== 0) fail('TREE_GRAFT_WORKTREE_MUST_REMAIN_CLEAN');
  if (git(toolRoot,['cat-file','-e',`${specification.expectedBranchHead}^{commit}`],true).status !== 0) {
    const baseFetch=git(toolRoot,['fetch','--no-tags','origin',specification.expectedBranchHead],true);
    if (baseFetch.status !== 0 || git(toolRoot,['cat-file','-e',`${specification.expectedBranchHead}^{commit}`],true).status !== 0) fail('TREE_GRAFT_BASE_COMMIT_UNAVAILABLE',specification.expectedBranchHead);
  }

  const graft = specification.treeGraft;
  if (git(toolRoot, ['cat-file','-e',`${graft.indexObjectSha}^{blob}`], true).status !== 0) fail('TREE_GRAFT_INDEX_OBJECT_UNAVAILABLE', graft.indexObjectSha);
  if (git(toolRoot, ['cat-file','-e',`${graft.snapshotTreeSha}^{tree}`], true).status !== 0) {
    const fetched = git(toolRoot, ['fetch','--no-tags','origin',graft.sourceCandidateCommit], true);
    if (fetched.status !== 0 || git(toolRoot, ['cat-file','-e',`${graft.snapshotTreeSha}^{tree}`], true).status !== 0) fail('TREE_GRAFT_SNAPSHOT_TREE_UNAVAILABLE', graft.snapshotTreeSha);
  }
  const sourceRootTree = git(toolRoot,['rev-parse',`${graft.sourceCandidateCommit}^{tree}`]).stdout.trim();
  if (sourceRootTree !== graft.snapshotTreeSha) fail('TREE_GRAFT_SOURCE_ROOT_MISMATCH', `${graft.snapshotTreeSha}:${sourceRootTree}`);

  const mktreeInput = `100644 blob ${graft.indexObjectSha}\tindex.html\n040000 tree ${graft.snapshotTreeSha}\tsnapshot\n`;
  const mk = cp.spawnSync('git',['mktree'],{cwd:toolRoot,env:process.env,encoding:'utf8',input:mktreeInput});
  if (mk.status !== 0 || mk.error) fail('TREE_GRAFT_CANDIDATE_DIRECTORY_FAILED', mk.stderr || mk.error?.message);
  const candidateDirTree = mk.stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(candidateDirTree)) fail('TREE_GRAFT_CANDIDATE_DIRECTORY_INVALID', candidateDirTree);

  const pathParts = graft.directoryPath.split('/');
  let replacementTree = candidateDirTree;
  for (let depth = pathParts.length - 1; depth >= 0; depth -= 1) {
    const parentPath = pathParts.slice(0, depth).join('/');
    const childName = pathParts[depth];
    const baseTreeish = parentPath
      ? `${specification.expectedBranchHead}:${parentPath}`
      : `${specification.expectedBranchHead}^{tree}`;
    const listed = run('git',['ls-tree','-z',baseTreeish],{cwd:toolRoot,env:process.env});
    if (listed.status !== 0 || listed.error) fail('TREE_GRAFT_ANCESTOR_READ_FAILED', listed.stderr || listed.error || baseTreeish);
    const entries = listed.stdout.split('\0').filter(Boolean);
    const retained = entries.filter(entry => {
      const tab = entry.indexOf('\t');
      return tab < 0 || entry.slice(tab + 1) !== childName;
    });
    retained.push(`040000 tree ${replacementTree}\t${childName}`);
    retained.sort((a,b) => {
      const an = a.slice(a.indexOf('\t') + 1);
      const bn = b.slice(b.indexOf('\t') + 1);
      return an.localeCompare(bn, 'en');
    });
    const rebuilt = cp.spawnSync('git',['mktree'],{
      cwd:toolRoot,
      env:process.env,
      encoding:'utf8',
      input:retained.join('\n')+'\n'
    });
    if (rebuilt.status !== 0 || rebuilt.error) fail('TREE_GRAFT_ANCESTOR_REBUILD_FAILED', rebuilt.stderr || rebuilt.error?.message || parentPath || '<root>');
    replacementTree = rebuilt.stdout.trim();
    if (!/^[0-9a-f]{40}$/.test(replacementTree)) fail('TREE_GRAFT_ANCESTOR_TREE_INVALID', replacementTree);
  }
  const rootTree = replacementTree;
  let r;

  const resolvedDirTree = git(toolRoot,['rev-parse',`${rootTree}:${graft.directoryPath}`],true);
  if (resolvedDirTree.status !== 0 || resolvedDirTree.error || resolvedDirTree.stdout.trim() !== candidateDirTree) fail('TREE_GRAFT_ROOT_READBACK_MISMATCH', resolvedDirTree.stderr || resolvedDirTree.error || resolvedDirTree.stdout.trim());
  const observedEntries = git(toolRoot,['ls-tree',candidateDirTree]).stdout.trim().split(/\r?\n/).filter(Boolean);
  if (observedEntries.length !== 2 || !observedEntries.some(line=>line.includes(graft.indexObjectSha+'\tindex.html')) || !observedEntries.some(line=>line.includes(graft.snapshotTreeSha+'\tsnapshot'))) fail('TREE_GRAFT_DIRECTORY_READBACK_MISMATCH', observedEntries.join('|'));

  git(toolRoot, ['config','user.name','github-actions[bot]']);
  git(toolRoot, ['config','user.email','41898282+github-actions[bot]@users.noreply.github.com']);
  r = run('git',['commit-tree',rootTree,'-p',specification.expectedBranchHead,'-m',specification.commitMessage],{cwd:toolRoot,env:process.env});
  if (r.status !== 0 || r.error) fail('TREE_GRAFT_COMMIT_FAILED', r.stderr || r.error);
  const candidateHead = r.stdout.trim();
  const remoteImmediatelyBeforePush = readRemoteHead(toolRoot, specification.targetBranchRef);
  if (!acceptedRemoteHeads.has(remoteImmediatelyBeforePush)) fail('WRITEBACK_REMOTE_HEAD_MOVED', `${[...acceptedRemoteHeads].join('|')}:${remoteImmediatelyBeforePush}`);
  const token = process.env.GITHUB_TOKEN;
  if (!token) fail('WRITEBACK_GITHUB_TOKEN_UNAVAILABLE');
  const authorization = Buffer.from(`x-access-token:${token}`,'utf8').toString('base64');
  const pushArgs = ['-c',`http.https://github.com/.extraheader=AUTHORIZATION: basic ${authorization}`,'push','--porcelain'];
  if (remoteImmediatelyBeforePush === specification.recoveryRemoteHead) pushArgs.push('--force-with-lease='+specification.targetBranchRef+':'+specification.recoveryRemoteHead);
  pushArgs.push('origin',`${candidateHead}:${specification.targetBranchRef}`);
  r = run('git',pushArgs,{cwd:toolRoot,env:process.env});
  if (r.status !== 0 || r.error) fail('WRITEBACK_FAST_FORWARD_PUSH_FAILED', r.stderr || r.error);
  const remoteAfter = readRemoteHead(toolRoot, specification.targetBranchRef);
  if (remoteAfter !== candidateHead) fail('WRITEBACK_REMOTE_READBACK_MISMATCH', `${candidateHead}:${remoteAfter}`);

  const payload=stable({schema:'REGISTERED_GENERATOR_WRITEBACK_RECEIPT_v1',result:'REGISTERED_TREE_GRAFT_COMMITTED_FAST_FORWARD',operationId:descriptor.operationId,descriptorId:descriptor.descriptorId,targetBranchRef:specification.targetBranchRef,expectedBranchHead:specification.expectedBranchHead,candidateHead,changedPaths:[graft.directoryPath],fastForwardOnly:true,treeGraftDirectory:graft.directoryPath,indexObjectSha:graft.indexObjectSha,snapshotTreeSha:graft.snapshotTreeSha,sourceCandidateCommit:graft.sourceCandidateCommit,candidateDirectoryTree:candidateDirTree,rootTree,remoteHeadVerifiedBeforeCommit:remoteBefore,remoteHeadVerifiedBeforePush:remoteImmediatelyBeforePush,remoteHeadVerifiedAfterPush:remoteAfter,childCommandGitHubTokenExposed:false,mainMutationPerformed:false,mergePerformed:false,deploymentPerformed:false,releasePerformed:false});
  fs.writeFileSync(payloadReceiptPath,`${JSON.stringify(payload,null,2)}\n`);
  return payload;
}

function performRegisteredWriteback({ descriptor, selectedBackend, toolRoot, changed, payloadReceiptPath }) {
  const specification = validateWritebackSpecification(descriptor, selectedBackend);
  if (!specification) return null;
  if (specification.mode === 'FAST_FORWARD_EXACT_BRANCH_TREE_GRAFT') return performRegisteredTreeGraftWriteback({ descriptor, specification, toolRoot, payloadReceiptPath });
  if (changed.length === 0) fail('WRITEBACK_NO_CHANGED_PATHS');
  validateChangedPaths(descriptor, changed);
  const actualHead = git(toolRoot, ['rev-parse', 'HEAD^{commit}']).stdout.trim();
  if (actualHead !== specification.expectedBranchHead) fail('WRITEBACK_LOCAL_HEAD_MISMATCH', `${specification.expectedBranchHead}:${actualHead}`);
  const remoteBefore = readRemoteHead(toolRoot, specification.targetBranchRef);
  if (remoteBefore !== specification.expectedBranchHead) fail('WRITEBACK_REMOTE_HEAD_MISMATCH', `${specification.expectedBranchHead}:${remoteBefore}`);

  git(toolRoot, ['config', 'user.name', 'github-actions[bot]']);
  git(toolRoot, ['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
  stageValidatedWritebackPaths({ descriptor, toolRoot, changed });
  git(toolRoot, ['commit', '--no-gpg-sign', '-m', specification.commitMessage]);
  const candidateHead = git(toolRoot, ['rev-parse', 'HEAD^{commit}']).stdout.trim();
  const parentHead = git(toolRoot, ['rev-parse', 'HEAD^1']).stdout.trim();
  if (parentHead !== specification.expectedBranchHead) fail('WRITEBACK_PARENT_HEAD_MISMATCH', `${specification.expectedBranchHead}:${parentHead}`);
  if (!/^[0-9a-f]{40}$/.test(candidateHead) || candidateHead === specification.expectedBranchHead) fail('WRITEBACK_CANDIDATE_HEAD_INVALID', candidateHead);
  const remoteImmediatelyBeforePush = readRemoteHead(toolRoot, specification.targetBranchRef);
  if (remoteImmediatelyBeforePush !== specification.expectedBranchHead) fail('WRITEBACK_REMOTE_HEAD_MOVED', `${specification.expectedBranchHead}:${remoteImmediatelyBeforePush}`);
  pushFastForwardWithToken(toolRoot, specification.targetBranchRef);
  const remoteAfter = readRemoteHead(toolRoot, specification.targetBranchRef);
  if (remoteAfter !== candidateHead) fail('WRITEBACK_REMOTE_READBACK_MISMATCH', `${candidateHead}:${remoteAfter}`);

  const payload = stable({
    schema: 'REGISTERED_GENERATOR_WRITEBACK_RECEIPT_v1',
    result: 'REGISTERED_GENERATOR_COMMITTED_FAST_FORWARD',
    operationId: descriptor.operationId,
    descriptorId: descriptor.descriptorId,
    targetBranchRef: specification.targetBranchRef,
    expectedBranchHead: specification.expectedBranchHead,
    candidateHead,
    changedPaths: changed,
    fastForwardOnly: true,
    remoteHeadVerifiedBeforeCommit: remoteBefore,
    remoteHeadVerifiedBeforePush: remoteImmediatelyBeforePush,
    remoteHeadVerifiedAfterPush: remoteAfter,
    childCommandGitHubTokenExposed: false,
    mainMutationPerformed: false,
    mergePerformed: false,
    deploymentPerformed: false,
    releasePerformed: false
  });
  fs.writeFileSync(payloadReceiptPath, `${JSON.stringify(payload, null, 2)}\n`);
  return payload;
}

function failClosedReceipt(request, error, selectedBackend = null) {
  const descriptorId = request?.descriptorId ?? 'UNRESOLVED_DESCRIPTOR';
  const operationId = request?.operationId ?? 'UNRESOLVED_OPERATION';
  return stable({
    schema: 'COMMAND_EXECUTION_RECEIPT_v1',
    requestId: request?.requestId ?? 'UNRESOLVED_REQUEST',
    descriptorId,
    operationId,
    authorizedOperationId: operationId,
    successorCompatibilityUsed: false,
    toolId: 'UNRESOLVED_TOOL',
    exactToolingHead: '0000000000000000000000000000000000000000',
    selectedBackend: selectedBackend ?? 'NONE',
    commandDigest: hashObject({ notExecuted: true, errorCode: error.code ?? 'UNEXPECTED_DISPATCH_ERROR' }),
    inputDigest: hashObject(request?.inputs ?? {}),
    outputDigests: {},
    changedPaths: [],
    exitStatus: null,
    executionDisposition: 'COMMAND_NOT_EXECUTED_FAIL_CLOSED',
    prohibitedSideEffectsObserved: false,
    writebackPerformed: false,
    writebackCandidateHead: null,
    errorCode: error.code ?? 'UNEXPECTED_DISPATCH_ERROR',
    detail: error.detail ?? error.message,
    workflowRunId: process.env.GITHUB_RUN_ID ?? null,
    workflowJobId: process.env.GITHUB_JOB ?? null
  });
}

// Harvest only: provision the three encoder prerequisites in the same authorized
// disposable execution host, before the immutable playback command starts.
function ensureHarvestEncodingPrerequisites(resolution, selection, toolRoot, fixed) {
  const d = resolution.descriptor;
  if (d.descriptorId !== 'HARVEST_GEN3522_FIXED_EXACT_PLAYBACK_DESCRIPTOR_V1') return null;
  if (resolution.authorizationMode !== 'CANONICAL_ONE_HOP_SUCCESSOR' ||
      resolution.authorizedOperationId !== 'DGB_HARVEST_GEN3522_CAPTURE_NETWORK_CORRECTION_SUCCESSOR_20261201_001' ||
      resolution.admissionLockGeneration !== 3524 ||
      d.exactToolingHead !== '823522f9a6659d9cf832735aa411d75e8295b395' ||
      resolution.validatedInputs.candidateHead !== 'a872faf665cebe602ad11f5c42d521dfc0d67348' ||
      selection.selectedBackend !== 'GITHUB_ACTIONS_CLEAN_EXECUTION' ||
      fixed.executable !== 'node' || fixed.args[0] !== 'tools/ai-room-transport/dgb-graphics-gen3310-served-webgl12.v1.mjs') {
    fail('HARVEST_ENCODER_PROVISIONING_SCOPE_REJECTED');
  }
  const options = { cwd: toolRoot, env: safeEnvironmentForDescriptor(d, fixed) };
  const ok = r => r.status === 0 && r.error == null;
  const probe = () => {
    const ffmpeg = run('ffmpeg', ['-version'], options);
    const ffprobe = run('ffprobe', ['-version'], options);
    const encoders = run('ffmpeg', ['-hide_banner', '-encoders'], options);
    return { ffmpeg: ok(ffmpeg), ffprobe: ok(ffprobe),
      libx264: ok(encoders) && /^\s*V\S*\s+libx264\s/m.test(encoders.stdout),
      ffmpegVersion: ffmpeg.stdout.split(/\r?\n/, 1)[0], ffprobeVersion: ffprobe.stdout.split(/\r?\n/, 1)[0] };
  };
  const ready = p => p.ffmpeg && p.ffprobe && p.libx264;
  const before = probe();
  let provisioned = false;
  if (!ready(before)) {
    const osRelease = fs.readFileSync('/etc/os-release', 'utf8');
    if (process.platform !== 'linux' || !/^ID="?ubuntu"?$/m.test(osRelease) || !/^VERSION_ID="?24\.04"?$/m.test(osRelease)) {
      fail('HARVEST_ENCODER_PROVISIONING_UNSUPPORTED_OS');
    }
    const update = run('timeout', ['180', 'sudo', '-n', 'apt-get', 'update', '-qq'], options);
    if (!ok(update)) fail('HARVEST_ENCODER_APT_UPDATE_FAILED', update.error || update.stderr.slice(-1500));
    const install = run('timeout', ['300', 'sudo', '-n', 'apt-get', 'install', '-y', '--no-install-recommends', 'ffmpeg'], options);
    if (!ok(install)) fail('HARVEST_ENCODER_APT_INSTALL_FAILED', install.error || install.stderr.slice(-1500));
    provisioned = true;
  }
  const after = probe();
  if (!ready(after)) fail('HARVEST_ENCODER_PREREQUISITES_UNAVAILABLE', JSON.stringify(after));
  const test = run(process.execPath, [fixed.args[0], '--self-test-harvest-gen3521-playback'], options);
  if (!ok(test) || !test.stdout.includes('HARVEST_GEN3521_PLAYBACK_SELF_TEST_PASS_SYNTHETIC_TRANSPORT_ONLY')) {
    fail('HARVEST_ENCODER_NATIVE_PREFLIGHT_FAILED', test.error || test.stderr.slice(-1500));
  }
  return { schema: 'HARVEST_PLAYBACK_ENCODING_PREREQUISITE_RECEIPT_v1', result: 'PASS',
    provisioned, package: 'ffmpeg', before, after, syntheticNativeEncodeProbePassed: true,
    expectedFrames: 180, fps: 30, durationSeconds: 6, captureStarted: false };
}

export function dispatchLoaded({ request, registry, admissionReceipt, admissionReceiptIdentity = null, routerReceipt, root, allowCandidate = false }) {
  let selection = null;
  let cleanupTooling = null;
  try {
    const resolution = resolveToolset({ request, registry, admissionReceipt, admissionReceiptIdentity, routerReceipt, allowCandidate });
    selection = selectBackend({ resolutionReceipt: resolution, capabilities: request.availableCapabilities });
    const descriptor = resolution.descriptor;
    if (selection.selectedBackend !== 'GITHUB_ACTIONS_CLEAN_EXECUTION' && selection.selectedBackend !== 'LOCAL_CLEAN_GIT') fail('SELECTED_BACKEND_NOT_EXECUTABLE', selection.selectedBackend);
    const writebackSpecification = validateWritebackSpecification(descriptor, selection.selectedBackend);
    ensureToolingHead(root, descriptor.exactToolingHead);
    const worktreeParent = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-room-tool-'));
    const tooling = materializeToolingRoot(root, descriptor, worktreeParent);
    const toolRoot = tooling.toolRoot;
    cleanupTooling = tooling.cleanup;
    const actualHead = git(toolRoot, ['rev-parse', 'HEAD^{commit}']).stdout.trim();
    if (actualHead !== descriptor.exactToolingHead) fail('EXACT_TOOLING_HEAD_MISMATCH', `${descriptor.exactToolingHead}:${actualHead}`);
    if (changedPaths(toolRoot).length !== 0) fail('TOOLING_WORKTREE_NOT_CLEAN_BEFORE_EXECUTION');
    const payloadReceiptPath = path.join(worktreeParent, 'command-payload-receipt.json');
    const manifestArtifactPath = path.join(worktreeParent, 'command-manifest-artifact.json');
    const fixed = buildFixedCommand(descriptor, resolution.validatedInputs, payloadReceiptPath, manifestArtifactPath);
    const streamOutput = descriptor.commandSpecification?.streamOutput === true;
    if (streamOutput) console.log('AI_TOOLING_PHASE REGISTERED_COMMAND_START');
    const encoderPrerequisites = ensureHarvestEncodingPrerequisites(resolution, selection, toolRoot, fixed);
    const execution = run(fixed.executable, fixed.args, { cwd: toolRoot, env: safeEnvironmentForDescriptor(descriptor, fixed), visible: streamOutput });
    if (streamOutput) console.log(`AI_TOOLING_PHASE REGISTERED_COMMAND_END status=${execution.status}`);
    const afterPaths = changedPaths(toolRoot);
    validateChangedPaths(descriptor, afterPaths);

    if (!fs.existsSync(payloadReceiptPath)) {
      const structuredFailurePayload = extractRegisteredStructuredFailurePayload(descriptor, execution);
      if (structuredFailurePayload) fs.writeFileSync(payloadReceiptPath, `${JSON.stringify(structuredFailurePayload, null, 2)}\n`);
    }

    let writebackPayload = null;
    if (writebackSpecification && execution.status === 0 && execution.error == null) {
      writebackPayload = performRegisteredWriteback({ descriptor, selectedBackend: selection.selectedBackend, toolRoot, changed: afterPaths, payloadReceiptPath });
    }

    const outputDigests = {};
    let payloadSchema = null;
    if (fs.existsSync(manifestArtifactPath)) outputDigests.commandManifestArtifactSha256 = sha256(fs.readFileSync(manifestArtifactPath));
    if (fs.existsSync(payloadReceiptPath)) {
      const bytes = fs.readFileSync(payloadReceiptPath);
      outputDigests.commandPayloadReceiptSha256 = sha256(bytes);
      try { payloadSchema = JSON.parse(bytes.toString('utf8')).schema ?? null; } catch { payloadSchema = null; }
    }
    const passed = execution.status === 0 && execution.error == null && Object.keys(outputDigests).length > 0 && (!writebackSpecification || ['REGISTERED_GENERATOR_COMMITTED_FAST_FORWARD','REGISTERED_TREE_GRAFT_COMMITTED_FAST_FORWARD'].includes(writebackPayload?.result));
    const compatibility = resolution.successorCompatibilityReceipt;
    return stable({
      schema: 'COMMAND_EXECUTION_RECEIPT_v1',
      requestId: request.requestId,
      descriptorId: descriptor.descriptorId,
      operationId: descriptor.operationId,
      descriptorOperationId: descriptor.operationId,
      authorizedOperationId: resolution.authorizedOperationId,
      authorizationMode: resolution.authorizationMode,
      successorCompatibilityUsed: resolution.successorCompatibilityUsed,
      successorProofSha256: compatibility?.successorProofSha256 ?? null,
      successorReceiptDigest: compatibility?.successorReceiptDigest ?? null,
      successorOperationId: compatibility?.successorOperationId ?? null,
      predecessorOperationId: compatibility?.predecessorOperationId ?? null,
      toolId: descriptor.toolId,
      exactToolingHead: descriptor.exactToolingHead,
      selectedBackend: selection.selectedBackend,
      toolingMaterializationMode: tooling.mode,
      commandDigest: fixed.digest,
      inputDigest: hashObject(resolution.validatedInputs),
      outputDigests,
      ...(encoderPrerequisites ? { encoderPrerequisites } : {}),
      commandPayloadSchema: payloadSchema,
      changedPaths: afterPaths,
      exitStatus: execution.status,
      executionDisposition: passed ? 'COMMAND_EXECUTED_AND_PASSED' : 'COMMAND_EXECUTED_AND_FAILED',
      prohibitedSideEffectsObserved: false,
      writebackPerformed: writebackPayload != null,
      writebackTargetBranchRef: writebackPayload?.targetBranchRef ?? null,
      writebackExpectedBranchHead: writebackPayload?.expectedBranchHead ?? null,
      writebackCandidateHead: writebackPayload?.candidateHead ?? null,
      writebackFastForwardOnly: writebackPayload?.fastForwardOnly ?? null,
      childCommandGitHubTokenExposed: writebackPayload ? false : null,
      outputStreamingMode: streamOutput ? 'INHERITED_LIVE' : 'CAPTURED',
      stdoutSha256: streamOutput ? null : sha256(Buffer.from(execution.stdout, 'utf8')),
      stderrSha256: streamOutput ? null : sha256(Buffer.from(execution.stderr, 'utf8')),
      workflowRunId: process.env.GITHUB_RUN_ID ?? null,
      workflowJobId: process.env.GITHUB_JOB ?? null,
      descriptorDigest: resolution.descriptorDigest,
      admissionLockGeneration: resolution.admissionLockGeneration
    });
  } catch (error) {
    return failClosedReceipt(request, error, selection?.selectedBackend ?? null);
  } finally {
    try { cleanupTooling?.(); } catch {}
  }
}

export function dispatchFromIdentities({ request, registry, root, allowCandidate = false }) {
  if (request?.descriptorId === PRE_ADMISSION_PACKET_COMPILER_DESCRIPTOR) {
    return dispatchLoaded({ request, registry, admissionReceipt: null, admissionReceiptIdentity: null, routerReceipt: null, root, allowCandidate });
  }
  const admission = loadJsonAtIdentity(root, request.admissionReceiptIdentity);
  const router = loadJsonAtIdentity(root, request.routerReceiptIdentity);
  return dispatchLoaded({
    request,
    registry,
    admissionReceipt: admission.value,
    admissionReceiptIdentity: admission.identity,
    routerReceipt: router.value,
    root,
    allowCandidate
  });
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.root ?? '.');
  const request = readJson(args.request);
  const registry = readJson(args.registry);
  const receipt = dispatchFromIdentities({ request, registry, root, allowCandidate: args['allow-candidate'] === 'true' });
  writeJson(args.output, receipt);
  if (receipt.executionDisposition !== 'COMMAND_EXECUTED_AND_PASSED') process.exitCode = 1;
}

const invoked = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) main();