# SmartMoney OS

AI-powered DeFi agent operating system for BNB Chain — built for the
"Smart Money Era: Build the Era" hackathon.

## Quick start

```bash
npm install
npm run dev
```

Open the printed localhost URL. No wallet or API keys are required to
demo the app — everything runs on mock data out of the box (see below).

## What's built

The full judged journey works end-to-end right now, on mock data:

- **Landing** (`/`) — value prop, four agent categories, journey overview
- **Connect wallet** (mock) → **Dashboard** (`/dashboard`) — portfolio value,
  health factor trend, allocation chart, alerts, AI-generated recommendations,
  and the **Ask SmartMoney** copilot (chat-style, canned responses)
- **Marketplace** (`/marketplace`) — all four agent categories, filterable,
  searchable
- **Agent detail** (`/agent/:id`) — inputs/outputs/risk/assumptions →
  **Simulate** (current vs. proposed vs. expected impact vs. fees/risks) →
  session limits (spend cap + expiry, for the Altana track) → **Approve &
  activate** → confirmation with a tx hash
- **Monitoring** (`/monitoring`) — active agents, status, last/next action,
  pause control, activity log
- **Agent Advantage Report** (`/advantage-report`) — template for the
  required TermiX-track report (3 real tasks, with-agent vs. without,
  time/cost/quality) — **placeholder data, needs your real runs before
  submission**

## Where to wire real APIs — `src/lib/api.js`

Wallet connect, wallet balances, and marketplace yield data are wired to
real sources now. Simulation is estimated math over live inputs where
possible; the AI copilot still needs a key from you.

**Note on BscScan:** an earlier version of this used the BscScan REST API
for balances and tx history. BNB Chain deprecated that API in December
2025 (replaced by Etherscan API V2, which has no free tier for BSC). So
portfolio balances now read directly from the chain via public RPC —
no API key needed anywhere in this app anymore, and nothing left that a
third-party deprecation can break out from under you.

| Piece | Status | Source |
|---|---|---|
| Wallet connect | **Real** | `src/lib/useWallet.js` — wagmi + viem, BNB Smart Chain / testnet, MetaMask/Trust/Binance Wallet |
| Portfolio balances | **Real** | `src/lib/chainData.js` — direct on-chain reads (BNB + tracked BEP-20 balances via public RPC), priced via DefiLlama. No key needed |
| Yield agent APY/TVL | **Real** | `src/lib/chainData.js` `fetchLiveBscPools()` — live DefiLlama pool data for Venus/Lista/PancakeSwap on BSC, no key needed |
| Agent activation | **Real** (when wallet connected) | `useWallet().sendActivationTx()` — sends an actual signed transaction on BSC Testnet, verifiable on `testnet.bscscan.com` (the block explorer website still works fine — only the old REST API was deprecated). Falls back to a labeled preview if no wallet is connected |
| Monitoring — activity log | **Real for this session** | Real activations (actual signed tx hashes) from the current session are shown as real; older history falls back to a labeled demo log, since there's no free way left to pull a wallet's full historical tx list (see BscScan note above) |
| Health factor | **Real** (when wallet has a Venus borrow) | `src/lib/venus.js` — direct on-chain reads of Venus's Comptroller + vToken contracts via public RPC, no key needed. Shows "no active Venus borrows" honestly when the wallet has none — that's a true reading, not a gap |
| Agent card APY/TVL — all 4 categories | **Real** | `getLiveOverlays()` in `api.js` — Rebalancing/Grid reference the actual live PancakeSwap CAKE-BNB and BNB-USDT pools; Yield references the best live Venus/Lista rate; Health Factor shows real aggregate Venus lending TVL. All from DefiLlama, no key needed |
| Blended yield | **Real** (when wallet has Venus supply) | Weighted by actual Venus-supplied balances against live DefiLlama APY per asset (`fetchVenusHealthFactor`'s `supplyBreakdown` in `venus.js`, matched in `api.js`). Shows "no active Venus supply" honestly when there isn't one |
| Active agents | **Real, for this session** | Count of agents actually activated (real signed tx) since the page loaded — the same `sessionTxs` used in Monitoring. A demo app with no backend can't persist this across sessions/reloads, only within one — that's an inherent limit of "no backend," not a gap |
| Rebalancing / Grid / Health-factor agent *listings* (the specific named agents, not their backing numbers) | Curated, backed by real data | 8004scan Pro API access is still pending for the actual agent registry (apply at 8004scan.io/developers) — the numbers on these cards are real (see row above), but the listings themselves are our own curated entries until that access comes through |
| AI copilot (`askCopilot()`) | **Real** (once you add the key) | Calls `api/copilot.js`, a Vercel serverless function that holds `GEMINI_API_KEY` server-side (free tier, no card — aistudio.google.com) and injects the user's real portfolio as guardrail context. Falls back to a canned response if the function isn't reachable (e.g. plain `npm run dev` locally — Vercel functions only run when deployed, or via `vercel dev`) |
| Simulation (`simulateAgentAction()`) | Estimated math | Uses live yield-agent APY where available; other categories use deterministic estimates, clearly labeled "estimated, not live" |

### Before you demo

- The activation flow needs BSC **testnet** BNB in your wallet to pay gas for the real tx — get some free from a BSC testnet faucet (search "BSC testnet faucet") if your demo wallet is empty
- The app will prompt you to switch networks automatically when you hit Activate
- No `.env` file or API key is required to run this app — everything real in it reads directly from the chain or from DefiLlama's free public API

## Before you submit

- [ ] Wire at least `connectWallet`, `fetchPortfolio`, and `fetchAgents` to real data — judges score Data Quality directly
- [ ] Make sure agents listed are actually live on BSC (eligibility requirement)
- [ ] Fill in real numbers on `/advantage-report` if going for the TermiX track
- [ ] If going for the Altana track: real testnet session-key transactions visible in the Altana explorer
- [ ] Deploy somewhere publicly accessible (Vercel/Netlify) — submission must be live during judging
- [ ] Update this README with your live demo link before the Sep 9 deadline

## Stack

React + Vite, React Router, Tailwind CSS, Recharts, lucide-react. No
backend included — this is a frontend scaffold with a clean API boundary
to wire against.
