# TaxiLedger

> **Making taxi association contributions transparent.**

TaxiLedger is a blockchain-powered contribution tracking and verification platform designed for South African taxi associations, built on the **Avalanche Fuji C-Chain** (Chain ID `43113`) as part of the **Team1 x OKX Mini Hackathon**.

---

## 1. Project Overview

South African taxi associations collect regular levies, rank fees, and member contributions from taxi operators. Today, those records are frequently maintained in paper books or private spreadsheets that operators cannot independently inspect or verify.

TaxiLedger provides a shared, tamper-evident on-chain ledger so:
- **Taxi associations** can register taxi operators under clear administrative control.
- **Authorised administrators** can record operator contributions on-chain with verifiable events.
- **Taxi operators** can access their complete contribution history at any time.
- **Members and third parties** can independently verify payment receipts without trusting a single editable spreadsheet.

---

## 2. Problem Statement

Traditional contribution tracking in taxi associations relies on informal cash logs, paper receipt books, or centrally edited spreadsheets. These workflows create recurring disputes:
- Operators have limited visibility into whether their payments were accurately logged.
- Records can be lost, altered silently, or misattributed.
- Auditing association finances or proving payment history requires manual reconciliation and high trust.

---

## 3. Proposed Solution

TaxiLedger anchors operator registrations and contribution records onto the **Avalanche Fuji C-Chain**:
- **Role-based administration:** Only authorised association administrators can register operators and record contributions.
- **Immutable audit trail:** Every recorded contribution emits a structured on-chain event and generates a verifiable receipt record that nobody can quietly rewrite.
- **Independent verification:** Operators, committees, and external reviewers can verify any contribution receipt directly against the smart contract and the Avalanche Fuji block explorer ([Snowtrace Testnet](https://testnet.snowtrace.io)).
- **Fintech-grade interface (planned):** A clean, responsive Next.js web application styled in TaxiLedger's visual identity (deep forest black, mint green, soft aqua, pale green, and white) connects wallets via Wagmi and Viem.

---

## 4. Core Features

### Implemented (Starter Baseline & Engineering Foundation)
- Hardhat smart contract project configured for local testing and **Avalanche Fuji** (`chainId: 43113`).
- Baseline reference contract ([contracts/Starter.sol](contracts/Starter.sol)) demonstrating stored state, access control (`onlyOwner`), and event emission (`MessageUpdated`).
- Automated Hardhat/Chai test suite ([test/Starter.test.js](test/Starter.test.js)).
- Wallet readiness check, deployment, and transaction interaction scripts ([scripts/check.js](scripts/check.js), [scripts/deploy.js](scripts/deploy.js), [scripts/interact.js](scripts/interact.js)).
- Complete GitHub project management setup: YAML issue forms, PR template, labels, milestones, CI/security workflows, and technical documentation.

### Currently Under Development
- `TaxiLedger.sol` smart contract architecture and domain implementation (administrator permissions, operator registry, contribution recording, history retrieval, receipt verification, validation, and events).
- Comprehensive automated tests covering TaxiLedger domain rules and failure/unauthorised cases.

### Planned
- Deployment and verification of `TaxiLedger.sol` on Avalanche Fuji C-Chain.
- Responsive Next.js + TypeScript + Tailwind CSS frontend (`frontend/`) with:
  - Landing page and navigation.
  - Wallet connection (Wagmi + Viem) and live transaction status handling.
  - Association administrator dashboard, operator registration form, and contribution recording interface.
  - Operator contribution history view and public payment receipt verification interface.
- End-to-end integration testing and hackathon demonstration packaging.

---

## 5. Technology Stack

| Layer | Current Baseline | Planned / Target Stack |
| :--- | :--- | :--- |
| **Blockchain** | Avalanche Fuji C-Chain (`43113`) | Avalanche Fuji C-Chain (`43113`) |
| **Smart Contracts** | Solidity `0.8.24`, Hardhat `2.30.0` | Solidity `0.8.24`, Hardhat, OpenZeppelin Contracts |
| **Contract Testing** | Ethers.js `v6`, Chai, Hardhat Chai Matchers | Hardhat + Chai unit & integration tests |
| **Frontend** | Not yet scaffolded | Next.js, TypeScript, Tailwind CSS |
| **Web3 Integration** | Hardhat Ethers scripts | Wagmi, Viem |
| **CI / Quality** | GitHub Actions (`ci.yml`, `pr-validation.yml`, `security.yml`) | Smart contract + Frontend CI gates |

**Visual Identity Palette (Frontend Target):**
- Deep Forest Black · Mint Green · Soft Aqua · Pale Green · White

---

## 6. Architecture Overview

```mermaid
flowchart LR
    Admin["Association Admin"] -->|"Connect Wallet (Planned)"| UI["Next.js Web App\nWagmi + Viem + Tailwind\n(Planned)"]
    Operator["Taxi Operator / Verifier"] -->|"Read History & Verify Receipt"| UI
    Scripts["Hardhat Scripts\ncheck / deploy / interact\n(Implemented)"] -->|"JSON-RPC"| Fuji["Avalanche Fuji C-Chain\nChain ID: 43113"]
    UI -->|"Read / Write Tx (Planned)"| Fuji
    Fuji --> Contract["TaxiLedger.sol\n(Under Development)\nCurrently: Starter.sol"]
    Contract -->|"On-Chain Events"| Explorer["Snowtrace Testnet Explorer\ntestnet.snowtrace.io"]
```

For full technical design details, see [docs/architecture.md](docs/architecture.md).

---

## 7. Repository Structure

```text
TaxiLedger/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── config.yml
│   │   ├── feature_request.yml
│   │   ├── bug_report.yml
│   │   ├── technical_improvement.yml
│   │   ├── smart_contract_issue.yml
│   │   └── documentation_task.yml
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── pr-validation.yml
│   │   └── security.yml
│   ├── CODEOWNERS
│   ├── dependabot.yml
│   └── pull_request_template.md
├── contracts/
│   └── Starter.sol               # Starter reference contract (TaxiLedger.sol to be added)
├── docs/
│   ├── architecture.md           # System, contract, and frontend architecture
│   ├── demo-guide.md             # Hackathon demonstration script & checklist
│   ├── deployment.md             # Avalanche Fuji deployment & verification runbook
│   ├── project-board.md          # Kanban board blueprint & setup guide
│   └── roadmap.md                # Milestone-aligned development roadmap
├── scripts/
│   ├── check.js                  # Verify wallet, Fuji network, and AVAX balance
│   ├── deploy.js                 # Deploy contract to Avalanche Fuji
│   ├── helpers.js                # Shared wallet validation helper
│   └── interact.js               # Send verification transactions & save tx hashes
├── test/
│   └── Starter.test.js           # Automated Hardhat tests (TaxiLedger tests to be added)
├── .env.example                  # Placeholder environment variables (no secrets)
├── .gitignore                    # Secret, build artifact, and dependency exclusions
├── CONTRIBUTING.md               # Branching, commits, issues, and PR workflow
├── hardhat.config.js             # Solidity 0.8.24 + Fuji network (43113) config
├── package.json
├── package-lock.json
└── README.md
```

> **Note:** The `frontend/` workspace will be created during Milestone 4 (`Frontend Development`).

---

## 8. Installation Instructions

### Prerequisites
- **Node.js** `v20+` (verified locally on `v22.14.0`)
- **npm** `v10+`
- **Git**

### Clone & Install

```bash
git clone https://github.com/HarryMofoka/TaxiLedger.git
cd TaxiLedger
npm ci
```

---

## 9. Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows (Command Prompt / PowerShell)
   copy .env.example .env
   ```
2. Open `.env` and add a **dedicated Avalanche Fuji test wallet private key** under `PRIVATE_KEY=`.
3. Never use a wallet that holds real funds.
4. `.env` is ignored by `.gitignore` — **never commit `.env`, private keys, or wallet seed phrases**.

> Local compilation (`npm run compile`) and unit tests (`npm test`) run on Hardhat's local in-memory network and do **not** require a funded wallet or private key.

---

## 10. Local Development

| Command | Purpose |
| :--- | :--- |
| `npm run compile` | Compile Solidity contracts with Hardhat (`0.8.24`, EVM `paris`). |
| `npm test` | Run automated smart contract tests on the local Hardhat network. |
| `npm run check` | Verify `.env` wallet configuration, Fuji chain ID (`43113`), and test AVAX balance. |
| `npm run deploy` | Deploy the configured contract to Avalanche Fuji (`--network fuji`). |
| `npm run interact` | Execute verification transactions against the deployed Fuji contract. |

---

## 11. Smart Contract Compilation

```bash
npm run compile
```

Hardhat compiles contracts in `contracts/` using Solidity `0.8.24` with optimizer enabled (`runs: 200`) and EVM target `paris` for Avalanche C-Chain compatibility.

---

## 12. Automated Testing

```bash
npm test
```

Tests run against Hardhat's local blockchain at zero cost and without a live wallet. Currently, [test/Starter.test.js](test/Starter.test.js) verifies the baseline starter contract (3 passing tests). Dedicated `TaxiLedger` test suites will be added alongside `TaxiLedger.sol`.

---

## 13. Avalanche Fuji Deployment

See [docs/deployment.md](docs/deployment.md) for the complete deployment runbook.

Summary workflow once `TaxiLedger.sol` is ready:
```bash
npm run check
npm run deploy
```

### Deployment Record (Avalanche Fuji — Chain ID `43113`)
- **Status:** Not yet deployed (`TaxiLedger.sol` under development)
- **Contract address:** _Pending deployment_
- **Deployment transaction hash:** _Pending deployment_
- **Snowtrace Explorer link:** _Pending deployment_

---

## 14. Transaction Verification

Once deployed on Avalanche Fuji, run:
```bash
npm run interact
```

Transaction hashes will be recorded below and verifiable on [https://testnet.snowtrace.io](https://testnet.snowtrace.io):
- **Verification transaction #1:** _Pending deployment_
- **Verification transaction #2:** _Pending deployment_

---

## 15. GitHub Contribution Workflow

TaxiLedger follows a simplified feature-branch workflow anchored on `main`:
- **`main`** is the single permanent stable branch (no permanent `develop` branch).
- Create short-lived branches from `main` using prefixes such as `feat/`, `fix/`, `docs/`, `refactor/`, `test/`, and `style/`.
- Follow **Conventional Commits** (e.g., `feat: add operator registration`, `test: add contribution contract tests`).
- Track all work through **GitHub Issues** organised by **Labels**, **Milestones**, and the **TaxiLedger Development Board**.
- Submit small, focused **Pull Requests** linking the relevant issue (`Closes #<issue-number>`).

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the complete guide.

---

## 16. Current Project Status

| Area | Status | Details |
| :--- | :--- | :--- |
| Repository & GitHub Workflow | **Implemented** | Branch strategy, templates, labels, milestones, CI/security workflows, and docs configured. |
| Hardhat Starter Environment | **Implemented** | `Starter.sol` compiles cleanly; 3/3 baseline Hardhat tests pass; Fuji network configured. |
| `TaxiLedger.sol` Smart Contract | **Planned / Next Up** | Tracked in Milestone 2 issues (access control, operator registration, contributions, receipt verification). |
| Avalanche Fuji Deployment | **Planned** | Tracked in Milestone 3 issues. Not yet deployed. |
| Next.js Frontend & Wallet Integration | **Planned** | Tracked in Milestones 4 & 5 issues (`frontend/` not yet scaffolded). |
| Hackathon Demo & Presentation | **Planned** | Tracked in Milestone 6 issues; demo guide blueprint in [docs/demo-guide.md](docs/demo-guide.md). |

---

## 17. Hackathon Context

- **Event:** Team1 x OKX Mini Hackathon
- **Track:** TaxiLedger
- **Target Network:** Avalanche Fuji C-Chain (`43113`)
- **Maintainer:** [@HarryMofoka](https://github.com/HarryMofoka)

---

## Additional Documentation

- [Architecture Overview](docs/architecture.md)
- [Avalanche Fuji Deployment Guide](docs/deployment.md)
- [Hackathon Demo Guide](docs/demo-guide.md)
- [Development Roadmap](docs/roadmap.md)
- [Project Board Setup Guide](docs/project-board.md)
- [Contribution Guidelines](CONTRIBUTING.md)
