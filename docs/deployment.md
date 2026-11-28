# Avalanche Fuji Deployment Guide

This guide explains how to validate your wallet, deploy a smart contract to the **Avalanche Fuji C-Chain** (`Chain ID: 43113`), run verification transactions, and inspect results on **Snowtrace Testnet**.

> **Important:** Do **not** deploy until the target smart contract is implemented, compiled cleanly, and passes all automated tests. Never use a wallet holding real funds.

---

## 1. Network Details

| Parameter | Value |
| :--- | :--- |
| **Network Name** | Avalanche Fuji C-Chain (Testnet) |
| **Chain ID** | `43113` |
| **RPC URL** | `https://api.avax-test.network/ext/bc/C/rpc` |
| **Currency Symbol** | `AVAX` (Testnet AVAX — no real monetary value) |
| **Block Explorer** | https://testnet.snowtrace.io |

---

## 2. Prerequisites

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Create a dedicated test wallet exclusively for hackathon development.
3. Fund the test wallet with Fuji test AVAX from an Avalanche Fuji faucet.
4. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env      # macOS / Linux
   copy .env.example .env    # Windows
   ```
5. Set `PRIVATE_KEY=<your-64-hex-char-test-private-key>` in `.env`.

---

## 3. Pre-Deployment Verification

Run local compilation and tests first:

```bash
npm run compile
npm test
```

Verify wallet loading, network chain ID (`43113`), and non-zero test AVAX balance:

```bash
npm run check
```

Expected output confirms:
- Network name: `fuji`
- Chain ID: `43113`
- Wallet address matches your test wallet
- Balance is greater than `0 AVAX`

---

## 4. Deploying to Avalanche Fuji

Before deploying `TaxiLedger.sol`, ensure `scripts/deploy.js` is updated to target `TaxiLedger` with its constructor arguments.

Run deployment:

```bash
npm run deploy
```

What `scripts/deploy.js` does:
1. Validates the Fuji signer via `scripts/helpers.js`.
2. Deploys the configured contract to Avalanche Fuji.
3. Prints the deployed **contract address**, **deployment transaction hash**, and **Snowtrace URL**.
4. Writes deployment metadata to `deployed.fuji.json` for `scripts/interact.js`.

---

## 5. Running & Verifying Transactions

Update `scripts/interact.js` to invoke `TaxiLedger` functions (e.g., registering an operator and recording a contribution), then run:

```bash
npm run interact
```

This script sends real testnet transactions, waits for confirmation, prints Snowtrace transaction links, and records hashes in `transactions.fuji.json`.

### Verifying on Snowtrace Testnet
1. Open `https://testnet.snowtrace.io/address/<CONTRACT_ADDRESS>`.
2. Confirm the contract creation transaction succeeded (`Status: Success`).
3. Inspect each transaction hash at `https://testnet.snowtrace.io/tx/<TX_HASH>`.
4. Verify emitted contract events in the **Logs** tab.

---

## 6. Deployment Log

> Updated only after verified on-chain deployment. Do not commit placeholder guesses as live addresses.

| Environment | Contract | Address | Deployment Tx Hash | Status |
| :--- | :--- | :--- | :--- | :--- |
| Avalanche Fuji (`43113`) | `TaxiLedger` | _Not yet deployed_ | _Not yet deployed_ | Pending Milestone 3 |

---

## 7. Security Checklist

- [ ] `.env` is never staged or committed (`git status` shows clean working tree).
- [ ] Only a dedicated test wallet is used on Fuji.
- [ ] All automated tests pass (`npm test`) prior to deployment.
- [ ] Contract address and verified transaction hashes are copied into `README.md` and this document after deployment.
