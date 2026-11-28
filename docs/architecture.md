# TaxiLedger Architecture

This document describes both the **current starter baseline** in this repository and the **target TaxiLedger architecture** being built on the Avalanche Fuji C-Chain (`chainId: 43113`).

---

## 1. System Overview

TaxiLedger replaces opaque paper or spreadsheet contribution logs for South African taxi associations with an auditable smart contract ledger and a fintech-grade web application.

```mermaid
flowchart TB
    subgraph Users["Stakeholders"]
        Admin["Association Administrator\n(Owner / Admin Wallet)"]
        Operator["Taxi Operator\n(Member Wallet / ID)"]
        Verifier["Public / Committee Verifier"]
    end

    subgraph Frontend["Web Application (Planned — frontend/)"]
        Next["Next.js + TypeScript + Tailwind CSS"]
        Web3["Wagmi + Viem Wallet & Contract Hooks"]
        Next --> Web3
    end

    subgraph Blockchain["Avalanche Fuji C-Chain (Chain ID: 43113)"]
        Contract["TaxiLedger.sol\n(Under Development)"]
        Access["Role-Based Access Control\n(OpenZeppelin)"]
        State["On-Chain State\nOperators, Contributions, Receipts"]
        Events["Indexed Solidity Events"]
        Contract --> Access
        Contract --> State
        Contract --> Events
    end

    subgraph Tooling["Developer & Verification Tooling (Implemented)"]
        Hardhat["Hardhat 2.30 + Ethers v6 + Chai"]
        Snowtrace["Snowtrace Fuji Explorer\ntestnet.snowtrace.io"]
    end

    Admin --> Next
    Operator --> Next
    Verifier --> Next
    Web3 -->|"Signed Writes / RPC Reads"| Contract
    Hardhat -->|"Compile / Test / Deploy / Interact"| Contract
    Events --> Snowtrace
```

---

## 2. Current Repository Baseline (Implemented)

At the current stage (Milestone 1 — Project Foundation):
- **Solidity & Hardhat:** Configured in `hardhat.config.js` with Solidity `0.8.24`, optimizer enabled (`runs: 200`), EVM version `paris`, and Avalanche Fuji RPC (`https://api.avax-test.network/ext/bc/C/rpc`, `chainId: 43113`).
- **Starter Contract:** `contracts/Starter.sol` serves as a working reference verifying compilation, owner-gated writes, event emission, and deployment scripts.
- **Scripts:** `scripts/check.js`, `scripts/deploy.js`, `scripts/helpers.js`, and `scripts/interact.js` handle wallet validation, deployment metadata (`deployed.fuji.json`), and sample transaction logging (`transactions.fuji.json`).
- **Tests:** `test/Starter.test.js` runs 3 passing automated tests via `npm test`.

---

## 3. Target Smart Contract Architecture (`contracts/TaxiLedger.sol`)

> **Status:** Designed and tracked in Milestone 2 GitHub Issues; not yet implemented.

### Actors & Permissions
- **Association Owner / Super Admin:** Deploys the contract and can authorise or revoke Association Administrators (using OpenZeppelin `AccessControl` or `Ownable` + admin mapping).
- **Authorised Administrator:** Can register/update taxi operators and record operator contributions.
- **Taxi Operator / Anyone (Read-Only):** Can inspect operator registration status, query contribution history, and verify payment receipts without gas fees.

### Core Domain Data Model (Proposed)

```text
Operator
├── operatorAddress / operatorId
├── name / registrationRef (e.g., association member ID or vehicle/route ref)
├── active (bool)
└── registeredAt (uint256)

Contribution
├── contributionId / receiptId (uint256 or bytes32)
├── operator (address or bytes32)
├── amount (uint256, strictly > 0)
├── category / period (string, e.g., "Weekly Rank Levy - Week 48")
├── recordedBy (address)
├── timestamp (uint256)
└── referenceHash / note (optional receipt metadata)
```

### Core Smart Contract Capabilities
1. **Administrator Permissions:** Enforce role checks on all state-mutating functions; revert unauthorised callers cleanly.
2. **Operator Registration:** Register taxi operators with input validation (non-zero address / non-empty identifier, prevent duplicate active registration).
3. **Contribution Recording:** Allow authorised administrators to log validated contributions (`amount > 0`, registered active operator), storing an immutable record and incrementing receipt IDs.
4. **Contribution Retrieval:** Provide view functions to fetch a single contribution by ID, list contribution IDs/records for an operator, and read aggregate totals.
5. **Receipt Verification:** Expose deterministic read-only verification (`verifyReceipt(...)`) confirming existence, operator, amount, recorder, and timestamp.
6. **Events:** Emit indexed events (`AdminUpdated`, `OperatorRegistered`, `ContributionRecorded`) so both the frontend and Snowtrace provide real-time, searchable audit trails.

---

## 4. Target Frontend Architecture (`frontend/`)

> **Status:** Planned for Milestones 4 & 5; `frontend/` is not yet scaffolded.

### Proposed Directory Layout
```text
frontend/
├── app/           # Next.js App Router pages (Landing, Admin Dashboard, History, Verify)
├── components/    # Reusable UI components (Navbar, WalletButton, Tables, StatusToasts)
├── hooks/         # Wagmi/Viem contract read/write hooks & transaction lifecycle hooks
├── lib/           # Chain config (Avalanche Fuji 43113), ABI & contract address helpers
└── public/        # Brand assets and icons
```

### Visual Identity & Design System
TaxiLedger targets a **premium fintech aesthetic** built around a restrained, high-contrast palette:
- **Deep Forest Black:** Primary dark canvas, high-trust navigation, and authority headers.
- **Mint Green:** Primary call-to-action accents, verified badges, and confirmed transaction states.
- **Soft Aqua:** Secondary highlights, active states, and subtle data visualisations.
- **Pale Green:** Soft surface tints, badge backgrounds, and positive status indicators.
- **White:** Clean content surfaces, high-legibility forms, and ledger tables.

---

## 5. Security Architecture

- **No secrets in source control:** `.env` and key files are ignored via `.gitignore` and verified by `.github/workflows/security.yml`.
- **Immutable records:** Contributions cannot be silently edited or deleted after confirmation; corrections, if ever needed, must be additive audit entries.
- **Strict input validation:** Zero addresses, zero amounts, unregistered operators, and unauthorised callers must revert at the smart contract layer (never relying solely on frontend validation).
- **Least-privilege CI:** GitHub Actions workflows run with `contents: read` and never store deployment private keys or perform automated mainnet/testnet deployments.
