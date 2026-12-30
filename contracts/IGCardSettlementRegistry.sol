// SPDX-License-Identifier: UNLICENSED
pragma solidity 0.8.26;

/// @title IGCardSettlementRegistry - Official On-Chain Proof-of-Settlement Ledger for igcards.ng
/// @notice Operated under dual-jurisdiction corporate governance:
///         1) Nigeria: MIKO TECH LIMITED (CAC RC 9000557, FIRS TIN 33700338-0001)
///         2) United States: GLOBECART LTD (3043 N Gaylord St, Denver, CO 80205, US Treasury IRS EIN 98-1971160)
/// @dev 100% proprietary first-party contract with zero external imports or third-party templates.
contract IGCardSettlementRegistry {
    string public constant PLATFORM_DOMAIN = "https://igcards.ng";
    string public constant NIGERIA_ENTITY = "MIKO TECH LIMITED (CAC RC 9000557, TIN 33700338-0001)";
    string public constant US_ENTITY = "GLOBECART LTD (Colorado SOS / US IRS EIN 98-1971160)";

    address public immutable attester;
    uint256 public totalAnchoredSettlements;
    uint256 public totalAnchoredNairaKobo;

    struct ProofMeta {
        uint64 blockTimestamp;
        uint64 settledAtUtc;
        uint128 nairaKobo;
    }

    mapping(bytes32 => ProofMeta) private _proofs;

    event SettlementAnchored(
        bytes32 indexed proofHash,
        uint256 indexed sequenceNo,
        uint256 nairaKobo,
        uint64 settledAtUtc,
        string summary
    );

    error UnauthorizedAttester();
    error DuplicateProofHash();

    constructor() {
        attester = msg.sender;
    }

    /// @notice Anchor a verified gift card settlement or 0-fee NUBAN/OPay payout onto Base Mainnet.
    function anchorSettlement(
        bytes32 proofHash,
        uint128 nairaKobo,
        uint64 settledAtUtc,
        string calldata summary
    ) external returns (uint256 seq) {
        if (msg.sender != attester) revert UnauthorizedAttester();
        if (_proofs[proofHash].blockTimestamp != 0) revert DuplicateProofHash();

        unchecked {
            seq = ++totalAnchoredSettlements;
            totalAnchoredNairaKobo += uint256(nairaKobo);
        }

        _proofs[proofHash] = ProofMeta({
            blockTimestamp: uint64(block.timestamp),
            settledAtUtc: settledAtUtc,
            nairaKobo: nairaKobo
        });

        emit SettlementAnchored(proofHash, seq, uint256(nairaKobo), settledAtUtc, summary);
    }

    /// @notice Public read-only verification endpoint for customers, auditors, and AI search agents.
    function verifySettlement(bytes32 proofHash)
        external
        view
        returns (
            bool anchored,
            uint64 anchoredBlockTime,
            uint64 settledAtUtc,
            uint128 nairaKobo
        )
    {
        ProofMeta memory m = _proofs[proofHash];
        return (m.blockTimestamp != 0, m.blockTimestamp, m.settledAtUtc, m.nairaKobo);
    }
}
