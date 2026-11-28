# TaxiLedger Development Roadmap

This roadmap aligns directly with the six **GitHub Milestones** configured in the repository. Due dates are intentionally left unset until the official hackathon schedule is confirmed.

---

## Milestone 1 – Project Foundation
**Goal:** Establish a clean, collaborative engineering workspace before domain feature development.

- [x] Inspect starter repository and confirm baseline Hardhat compilation & tests pass
- [x] Organise repository structure, `.gitignore`, and `.env.example`
- [x] Configure GitHub issue forms, PR template, `CODEOWNERS`, and `CONTRIBUTING.md`
- [x] Configure GitHub Actions CI, PR validation, and security checks
- [x] Configure GitHub labels, milestones, and initial issue backlog
- [ ] Complete local environment setup across team members & activate Kanban board

---

## Milestone 2 – Smart Contract Development
**Goal:** Build and thoroughly test `TaxiLedger.sol` on Hardhat.

- Design `TaxiLedger.sol` contract architecture and data structures
- Implement role-based administrator permissions (OpenZeppelin)
- Implement taxi operator registration with validation
- Implement contribution recording, retrieval, and receipt verification
- Emit structured on-chain events for auditability
- Write comprehensive automated tests (happy paths, unauthorised callers, invalid amounts, receipt verification)

**Suggested branches:** `feat/smart-contract`, `feat/operator-registration`, `feat/contribution-recording`, `feat/receipt-verification`, `test/contribution-contract`

---

## Milestone 3 – Avalanche Fuji Deployment
**Goal:** Deploy `TaxiLedger.sol` to Avalanche Fuji (`chainId: 43113`) and verify on-chain activity.

- Confirm Fuji network settings and wallet checks (`npm run check`)
- Update `scripts/deploy.js` and `scripts/interact.js` for `TaxiLedger`
- Deploy `TaxiLedger.sol` to Avalanche Fuji
- Execute and verify at least two live transactions on Snowtrace Testnet
- Document deployed contract address and transaction hashes in `README.md` and `docs/deployment.md`

**Suggested branches:** `feat/fuji-deployment`, `docs/deployment-guide`

---

## Milestone 4 – Frontend Development
**Goal:** Deliver a responsive, fintech-grade web application under `frontend/` using Next.js, TypeScript, and Tailwind CSS.

- Scaffold Next.js + TypeScript + Tailwind CSS app with TaxiLedger visual identity (deep forest black, mint green, soft aqua, pale green, white)
- Build responsive landing page and main navigation
- Build Association Administrator dashboard
- Build Operator Registration and Contribution Recording interfaces
- Build Operator Contribution History and Payment Receipt Verification views

**Suggested branches:** `feat/landing-page`, `feat/admin-dashboard`, `feat/contribution-ui`, `style/landing-page`

---

## Milestone 5 – Integration and Testing
**Goal:** Connect the frontend to the live Avalanche Fuji contract and validate end-to-end reliability.

- Implement wallet connection with Wagmi + Viem configured for Avalanche Fuji (`43113`)
- Connect UI flows to deployed `TaxiLedger.sol` ABI and address
- Implement transaction lifecycle feedback (pending, confirmed, reverted, wallet disconnected)
- Test wallet disconnection, responsive layouts, and end-to-end user journeys
- Fix integration defects prior to submission

**Suggested branches:** `feat/wallet-integration`, `fix/wallet-connection`, `test/e2e-integration`

---

## Milestone 6 – Hackathon Submission
**Goal:** Finalise documentation, live demo readiness, and presentation materials.

- Finalise `README.md` with verified contract address, transaction hashes, and screenshots
- Review architecture and deployment docs for accuracy
- Rehearse live hackathon demonstration using `docs/demo-guide.md`
- Prepare final pitch deck and submission artefacts

**Suggested branches:** `docs/readme-update`, `docs/submission-polish`
