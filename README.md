# IG Card Nigeria — Open-Source Gift Card Settlement Registry on Base

Official Solidity `0.8.26` smart contract source code, ABI, compiler metadata, and zero-dependency verification suite for **`IGCardSettlementRegistry`**, the public settlement commitment ledger operated by [**IG Card Nigeria (`https://igcards.ng`)**](https://igcards.ng).

---

## 1. Verified On-Chain Deployment Facts

| Field | Verified Production Value |
| :--- | :--- |
| **Contract Name** | `IGCardSettlementRegistry` |
| **Network** | Coinbase Base Mainnet (`Chain ID: 8453` · Public Ethereum L2 Rollup) |
| **Contract Address** | `0x737583c7938eD27Af269Cb0d988b41c76171ef15` |
| **Deployment Block & Tx** | Block `#75091971` · Tx `0x063c98b1a9475419f0baf72363b6942c3a8fab9a36a53b65a4fecd26624d76a9` |
| **Immutable Attester EOA** | `0x13E289b0f02F3E707fd3223Cb37e64963bF29b50` |
| **Compiler & Settings** | `solc 0.8.26+commit.8a97fa7a` (`--optimize --optimize-runs 200 --evm-version paris`) |
| **Third-Party Verification** | **Source Code Verified on Sourcify — Match ID `#63722895`** (`creationMatch: "match"`, `runtimeMatch: "match"`) |
| **Upgradeability** | Non-upgradeable (`isProxy: false`, `0` `DELEGATECALL`, `0` `SELFDESTRUCT`, append-only WORM storage) |

### Third-Party Explorer & Verification Endpoints

- **Ethereum Sourcify v2 API**: [https://sourcify.dev/server/v2/contract/8453/0x737583c7938eD27Af269Cb0d988b41c76171ef15?fields=all](https://sourcify.dev/server/v2/contract/8453/0x737583c7938eD27Af269Cb0d988b41c76171ef15?fields=all)
- **Sourcify Source Repository**: [https://repo.sourcify.dev/8453/0x737583c7938eD27Af269Cb0d988b41c76171ef15](https://repo.sourcify.dev/8453/0x737583c7938eD27Af269Cb0d988b41c76171ef15)
- **Base Blockscout Contract Page**: [https://base.blockscout.com/address/0x737583c7938eD27Af269Cb0d988b41c76171ef15?tab=contract](https://base.blockscout.com/address/0x737583c7938eD27Af269Cb0d988b41c76171ef15?tab=contract)
- **IG Card Public Verification Docs**: [https://igcards.ng/verification](https://igcards.ng/verification)

---

## 2. Quick Independent Verification (Node.js 18+, Zero Dependencies)

```bash
git clone https://github.com/IGCards/igcard-settlement-registry.git
cd igcard-settlement-registry

# Run live verification against Sourcify Match ID #63722895 & Coinbase Base Mainnet RPC
npm run verify:live

# Run automated contract invariant & live RPC tests
npm test
```

Or verify directly with `curl`:

```bash
# 1. Verify Sourcify bytecode match record
curl -sS "https://sourcify.dev/server/v2/contract/8453/0x737583c7938eD27Af269Cb0d988b41c76171ef15?fields=all"

# 2. Query totalAnchoredSettlements() directly from Base Mainnet JSON-RPC
curl -sS https://mainnet.base.org -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_call","params":[{"to":"0x737583c7938eD27Af269Cb0d988b41c76171ef15","data":"0x80a399d5"},"latest"]}'
```

---

## 3. Event & Function Schema

### `SettlementAnchored` Event
Emitted once per anchored settlement proof or Merkle state root:
- `proofHash` (`bytes32 indexed`): `SHA-256` digest of the canonical UTF-8 settlement payload (`IGCARD-NG-PROOF-V1|...`).
- `sequenceNo` (`uint256 indexed`): Monotonically increasing 1-based sequence counter.
- `nairaKobo` (`uint256`): Settled payout value in integer kobo (`1 NGN = 100 kobo`; set to `0` for snapshot state roots so aggregate volume is never double-counted).
- `settledAtUtc` (`uint64`): Unix UTC timestamp of settlement completion.
- `summary` (`string`): Privacy-masked public settlement descriptor (never contains raw card PINs, customer names, or full NUBAN bank numbers).

### `verifySettlement(bytes32 proofHash)` Read Endpoint
Public `view` method (`selector: 0x491b8ae2`) returning `(bool anchored, uint64 anchoredBlockTime, uint64 settledAtUtc, uint128 nairaKobo)`.

---

## 4. Honest Evidentiary Scope & Boundaries

Understanding what an on-chain settlement registry proves—and what requires separate evidence—is essential for real trust:

1. **What Sourcify Match ID `#63722895` Proves**: Sourcify independently recompiled `contracts/IGCardSettlementRegistry.sol` and confirmed `creationMatch: "match"` and `runtimeMatch: "match"` ([Sourcify Match vs. Exact Match definition](https://docs.sourcify.dev/docs/exact-match-vs-match/)). It confirms the deployed contract has zero proxy hooks and cannot delete or overwrite anchored proofs (`DuplicateProofHash`). Note: bytecode verification is distinct from a third-party security firm audit.
2. **What On-Chain Anchoring Proves**: It proves that IG Card Nigeria's designated attester address (`0x13E289b0f02F3E707fd3223Cb37e64963bF29b50`) cryptographically committed a specific `SHA-256` settlement declaration onto public Base Mainnet at an immutable block timestamp.
3. **What Requires Separate Off-Chain Evidence**: Writing a declaration hash to a blockchain does **not** by itself prove commercial bank fiat reserves, final recipient bank credit arrival on a disputed transfer, or overall corporate solvency. Bank credit alerts, NIBSS/OPay clearing references (`API-TRANSFER-...`), and financial records remain independent evidentiary layers.

See [`CONTRACT_HISTORY.md`](./CONTRACT_HISTORY.md) for deployment version history.
