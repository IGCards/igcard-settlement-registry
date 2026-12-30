#!/usr/bin/env node
/**
 * Zero-dependency third-party verifier for IGCardSettlementRegistry on Coinbase Base Mainnet.
 * Checks:
 *  1. Local contracts/IGCardSettlementRegistry.sol matches Sourcify Match ID #63722895 verbatim;
 *  2. Live Base Mainnet RPC (https://mainnet.base.org) state counters & attester address.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTRACT = '0x737583c7938eD27Af269Cb0d988b41c76171ef15';
const BASE_RPC = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
const SOURCIFY_URL = `https://sourcify.dev/server/v2/contract/8453/${CONTRACT}?fields=all`;

// 4-byte function selectors compiled by solc 0.8.26
const SEL_TOTAL_SETTLEMENTS = '0x80a399d5'; // totalAnchoredSettlements()
const SEL_TOTAL_NAIRA_KOBO  = '0x5d94792c'; // totalAnchoredNairaKobo()
const SEL_ATTESTER          = '0x47b0c3b3'; // attester()
const SEL_VERIFY_SETTLEMENT = '0x491b8ae2'; // verifySettlement(bytes32)

async function ethCall(data) {
  const res = await fetch(BASE_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_call',
      params: [{ to: CONTRACT, data }, 'latest']
    })
  });
  const json = await res.json();
  if (json.error) throw new Error(`Base RPC error: ${JSON.stringify(json.error)}`);
  return json.result;
}

export async function verifyRegistryLive() {
  const localSol = fs.readFileSync(path.join(__dirname, '..', 'contracts', 'IGCardSettlementRegistry.sol'), 'utf8');
  const localSha = crypto.createHash('sha256').update(localSol).digest('hex');

  const sfRes = await fetch(SOURCIFY_URL);
  if (!sfRes.ok) throw new Error(`Sourcify HTTP ${sfRes.status}`);
  const sf = await sfRes.json();

  const sfSources = sf.sources || {};
  const sfEntry = Object.values(sfSources)[0];
  const remoteSol = sfEntry ? sfEntry.content : '';
  const exactSourceIdentical = remoteSol === localSol;

  const [rawCount, rawKobo, rawAttester] = await Promise.all([
    ethCall(SEL_TOTAL_SETTLEMENTS),
    ethCall(SEL_TOTAL_NAIRA_KOBO),
    ethCall(SEL_ATTESTER)
  ]);

  const totalAnchoredSettlements = BigInt(rawCount).toString();
  const totalAnchoredNairaKobo = BigInt(rawKobo);
  const attester = '0x' + rawAttester.slice(-40);

  return {
    chainId: 8453,
    contract: CONTRACT,
    sourcifyMatchId: String(sf.matchId),
    sourcifyLevel: sf.match,
    creationMatch: sf.creationMatch,
    runtimeMatch: sf.runtimeMatch,
    localSolSha256: localSha,
    localMatchesSourcifyVerbatim: exactSourceIdentical,
    attesterLower: attester.toLowerCase(),
    totalAnchoredSettlements,
    totalAnchoredNaira: (Number(totalAnchoredNairaKobo) / 100).toFixed(2),
    verifySettlementSelector: SEL_VERIFY_SETTLEMENT
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  verifyRegistryLive()
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));
      if (!report.localMatchesSourcifyVerbatim || report.sourcifyLevel !== 'match') {
        process.exitCode = 1;
      }
    })
    .catch((err) => {
      console.error('Verification failed:', err.message);
      process.exitCode = 1;
    });
}
