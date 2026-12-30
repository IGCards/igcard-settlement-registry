import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyRegistryLive } from '../scripts/verify-onchain.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

test('Solidity contract source enforces append-only WORM & immutable attester invariants', () => {
  const sol = fs.readFileSync(path.join(root, 'contracts', 'IGCardSettlementRegistry.sol'), 'utf8');
  assert.match(sol, /pragma solidity 0\.8\.26;/);
  assert.match(sol, /address public immutable attester;/);
  assert.match(sol, /if \(msg\.sender != attester\) revert UnauthorizedAttester\(\);/);
  assert.match(sol, /if \(_proofs\[proofHash\]\.blockTimestamp != 0\) revert DuplicateProofHash\(\);/);
  assert.doesNotMatch(sol, /selfdestruct|delegatecall/i);
});

test('ABI JSON exposes verifySettlement, anchorSettlement, and SettlementAnchored event', () => {
  const abi = JSON.parse(fs.readFileSync(path.join(root, 'abi', 'IGCardSettlementRegistry.abi.json'), 'utf8'));
  const names = abi.filter((x) => x.name).map((x) => x.name);
  assert.ok(names.includes('verifySettlement'));
  assert.ok(names.includes('anchorSettlement'));
  assert.ok(names.includes('SettlementAnchored'));
  assert.ok(names.includes('totalAnchoredSettlements'));
});

test('Live Sourcify Match ID #63722895 and Base Mainnet RPC match local Solidity source', async () => {
  const report = await verifyRegistryLive();
  assert.equal(report.sourcifyMatchId, '63722895');
  assert.equal(report.creationMatch, 'match');
  assert.equal(report.runtimeMatch, 'match');
  assert.equal(report.localMatchesSourcifyVerbatim, true);
  assert.equal(report.attesterLower, '0x13e289b0f02f3e707fd3223cb37e64963bf29b50');
  assert.ok(Number(report.totalAnchoredSettlements) > 0);
});
