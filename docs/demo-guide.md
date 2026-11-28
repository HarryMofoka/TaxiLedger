# TaxiLedger Hackathon Demo Guide

This guide structures the live demonstration for **TaxiLedger** at the **Team1 x OKX Mini Hackathon**.

> **Current Status:** Blueprint prepared in Milestone 1. Complete Milestones 2–5 (smart contract, Fuji deployment, frontend, and end-to-end integration) before executing the live demo steps below.

---

## 1. Pitch Framing (30 Seconds)

- **Headline:** *TaxiLedger — Making taxi association contributions transparent.*
- **Problem:** South African taxi associations track operator levies and contributions using paper books and spreadsheets that members cannot independently verify, leading to distrust and accounting disputes.
- **Why Blockchain:** Avalanche Fuji provides a shared, tamper-evident ledger where only authorised association administrators can log payments, while every operator and auditor can independently verify receipts without anyone silently editing history.

---

## 2. Pre-Demo Checklist

Run these checks at least 30 minutes before presenting:

- [ ] `TaxiLedger.sol` deployed on Avalanche Fuji (`chainId: 43113`) and address documented in `README.md`.
- [ ] Association Admin test wallet funded with sufficient Fuji test AVAX.
- [ ] At least two confirmed verification transactions visible on `https://testnet.snowtrace.io`.
- [ ] Frontend running cleanly with MetaMask/Core wallet connected to **Avalanche Fuji (43113)**.
- [ ] Browser tab open to the deployed contract on Snowtrace Testnet.
- [ ] Backup screenshots or recorded walkthrough ready in case venue Wi-Fi drops.

---

## 3. Live Walkthrough Flow (3–4 Minutes)

### Step 1: Landing Page & Problem Context
- Open TaxiLedger's landing page.
- Highlight the fintech design and clear user roles: **Association Admin**, **Taxi Operator**, and **Public Verifier**.
- Connect the Association Admin wallet on Avalanche Fuji (`43113`).

### Step 2: Register a Taxi Operator
- Navigate to the **Operator Registration** view in the Admin Dashboard.
- Register a taxi operator (wallet/ID + operator metadata).
- Confirm the wallet transaction and show live pending/confirmed status feedback.

### Step 3: Record a Member Contribution
- Navigate to the **Record Contribution** form.
- Enter the registered operator, contribution amount, and payment period/reference.
- Submit and confirm the transaction on Fuji.
- Show the generated **on-chain receipt ID** and Snowtrace transaction link.

### Step 4: Inspect History & Independently Verify Receipt
- Open the **Contribution History** view for that operator to display the newly logged payment.
- Open the **Payment Verification** interface and enter the receipt ID to confirm authenticity directly from the smart contract.
- Click through to **Snowtrace Testnet** to show the immutable transaction record and emitted event logs.

### Step 5: Demonstrate Access Control (Bonus Trust Proof)
- Mention (or demonstrate via Hardhat tests / non-admin wallet) that unauthorised accounts cannot register operators or forge contributions, and invalid zero-amount contributions are rejected on-chain.

---

## 4. Contingency Plan (If Network / RPC Is Slow)

1. Run `npm test` in a terminal to demonstrate live passing smart contract tests (operator registration, contribution recording, unauthorised rejection, invalid amount validation, and receipt verification).
2. Show the pre-verified Avalanche Fuji contract and transaction logs on `https://testnet.snowtrace.io`.
3. Walk through the architecture diagram in `docs/architecture.md`.
