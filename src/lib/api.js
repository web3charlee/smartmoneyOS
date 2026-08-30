// ─────────────────────────────────────────────────────────────────────────
// API LAYER — this is the file to edit to wire real data sources.
// Wallet connect, wallet balances, and marketplace yield data are wired to
// real sources (see src/lib/chainData.js). Simulation, activation, and
// monitoring are still mocked — clearly labeled as such in the UI per the
// playbook's "distinguish live vs. simulated data" rule.
// ─────────────────────────────────────────────────────────────────────────

import {
  PORTFOLIO, AGENTS, AGENT_CATEGORIES,
  RECOMMENDATIONS, ACTIVITY_LOG, AI_CANNED_RESPONSES,
} from "../data/mockData";
import { fetchRealPortfolio, fetchLiveBscPools } from "./chainData";
import { fetchVenusHealthFactor } from "./venus";

const delay = (ms = 350) => new Promise((res) => setTimeout(res, ms));

// ── WALLET ──────────────────────────────────────────────────────────────
// Real wallet connect is wired — see src/lib/useWallet.js (wagmi + viem,
// BNB Smart Chain / testnet, connects to MetaMask/Trust/Binance Wallet via
// window.ethereum).

// ── PORTFOLIO ───────────────────────────────────────────────────────────
// Real when a wallet is connected: BNB + tracked BEP-20 balances via direct
// on-chain reads (see chainData.js), priced via DefiLlama. Health factor
// and blended yield are also real when the wallet has an active Venus
// position (see venus.js) — both honestly show "no active position"
// rather than a placeholder number when there isn't one.
export async function fetchPortfolio(walletAddress) {
  if (!walletAddress) {
    await delay(400);
    return { ...PORTFOLIO, isLive: false };
  }
  try {
    const [real, venus, pools] = await Promise.all([
      fetchRealPortfolio(walletAddress),
      fetchVenusHealthFactor(walletAddress).catch((err) => {
        console.error("Venus health factor read failed:", err);
        return null;
      }),
      fetchLiveBscPools().catch(() => []),
    ]);

    const hasBorrow = venus?.hasPosition && venus.totalBorrowUsd > 0;
    const healthFactor = hasBorrow ? venus.healthFactor : null;
    const healthIsLive = venus !== null;

    // Blended yield: weight each Venus-supplied asset's real current APY
    // (from DefiLlama) by how much of it the wallet actually has supplied.
    // If nothing is supplied, this is honestly "no active positions" rather
    // than a made-up number.
    let yieldApyBlended = null;
    const supplyBreakdown = venus?.supplyBreakdown ?? [];
    if (supplyBreakdown.length > 0 && pools.length > 0) {
      let weightedSum = 0;
      let weightTotal = 0;
      for (const s of supplyBreakdown) {
        const pool = pools
          .filter((p) => p.project?.includes("venus") && (p.symbol || "").toUpperCase() === s.symbol.toUpperCase())
          .sort((a, b) => b.tvlUsd - a.tvlUsd)[0];
        if (pool) {
          weightedSum += pool.apy * s.suppliedUsd;
          weightTotal += s.suppliedUsd;
        }
      }
      if (weightTotal > 0) yieldApyBlended = weightedSum / weightTotal;
    }

    const alerts = [];
    if (real.totalValueUsd === 0) {
      alerts.push({ id: "empty", severity: "cyan", text: "This wallet holds no tracked balances on BNB Chain yet — connect a funded wallet or browse the marketplace." });
    }
    if (hasBorrow && healthFactor < 1.3) {
      alerts.push({ id: "hf-real", severity: healthFactor < 1.1 ? "amber" : "cyan", text: `Live Venus health factor is ${healthFactor.toFixed(2)} — approaching liquidation threshold.` });
    }

    return {
      // Real:
      totalValueUsd: real.totalValueUsd,
      allocations: real.allocations,
      isLive: true,
      healthFactor,
      healthIsLive,
      hasVenusBorrow: hasBorrow,
      venusSupplyUsd: venus?.totalSupplyUsd ?? 0,
      venusBorrowUsd: venus?.totalBorrowUsd ?? 0,
      yieldApyBlended,
      yieldIsLive: true,
      // Not yet wired to a live read — simulated, clearly flagged:
      change24h: PORTFOLIO.change24h,
      healthTrend: hasBorrow ? "live" : "no active borrows",
      healthHistory: PORTFOLIO.healthHistory,
      alerts: alerts.length > 0 ? alerts : PORTFOLIO.alerts,
    };
  } catch (err) {
    console.error("Live portfolio fetch failed, falling back to demo data:", err);
    return { ...PORTFOLIO, isLive: false, fetchError: true };
  }
}

// ── AGENT MARKETPLACE ───────────────────────────────────────────────────
// Agent listings are curated (BNB Agent Studio / 8004scan Pro registry
// access is pending — see README), but every category's headline APY/TVL
// is overlaid with real, live DefiLlama pool data so no number on a card
// is invented. Rebalancing/Grid reference the actual PancakeSwap CAKE-BNB
// pool they'd operate on; Yield references the best live Venus/Lista rate;
// Health Factor references real aggregate Venus lending TVL.
let _liveOverlayCache = null;
async function getLiveOverlays() {
  if (_liveOverlayCache) return _liveOverlayCache;
  try {
    const pools = await fetchLiveBscPools();
    const bestOf = (predicate) => pools.filter(predicate).sort((a, b) => b.tvlUsd - a.tvlUsd)[0];

    const cakeBnbPool = bestOf((p) => p.project?.includes("pancakeswap") && /CAKE.*(WBNB|BNB)|(WBNB|BNB).*CAKE/i.test(p.symbol || ""));
    const bnbUsdtPool = bestOf((p) => p.project?.includes("pancakeswap") && /(WBNB|BNB).*USDT|USDT.*(WBNB|BNB)/i.test(p.symbol || ""));
    const yieldPool = bestOf((p) => (p.project?.includes("venus") || p.project?.includes("lista")) && p.apy > 0);
    const venusTvl = pools.filter((p) => p.project?.includes("venus")).reduce((sum, p) => sum + (p.tvlUsd || 0), 0);

    const toCard = (pool) => pool ? { apy: `${pool.apy?.toFixed(1) ?? "—"}%`, tvlManaged: `$${(pool.tvlUsd / 1e6).toFixed(1)}M`, isLive: true } : null;

    _liveOverlayCache = {
      rebalancing: toCard(cakeBnbPool),
      grid: toCard(bnbUsdtPool),
      yield: toCard(yieldPool),
      health: venusTvl > 0 ? { tvlManaged: `$${(venusTvl / 1e6).toFixed(0)}M monitored`, isLive: true } : null,
    };
  } catch (err) {
    console.error("Live pool overlay fetch failed:", err);
    _liveOverlayCache = {};
  }
  return _liveOverlayCache;
}

async function withLiveOverlay(agents) {
  const overlays = await getLiveOverlays();
  return agents.map((a) => {
    const o = overlays[a.category];
    return o ? { ...a, ...o } : a;
  });
}

export async function fetchAgents({ category, risk, query } = {}) {
  await delay(300);
  let results = await withLiveOverlay(AGENTS);
  if (category && category !== "all") results = results.filter((a) => a.category === category);
  if (risk && risk !== "all") results = results.filter((a) => a.risk.toLowerCase().includes(risk.toLowerCase()));
  if (query) {
    const q = query.toLowerCase();
    results = results.filter((a) => a.name.toLowerCase().includes(q) || a.protocol.toLowerCase().includes(q));
  }
  return results;
}

export async function fetchAgentById(agentId) {
  const [agent] = await withLiveOverlay(AGENTS.filter((a) => a.id === agentId));
  return agent ?? null;
}

export function getAgentCategories() {
  return AGENT_CATEGORIES;
}

// ── AI COPILOT ──────────────────────────────────────────────────────────
// Real: calls the /api/copilot serverless function (see api/copilot.js),
// which holds the Anthropic key server-side and injects the user's real
// portfolio data as guardrail context. Falls back to a canned response if
// the function isn't reachable — this happens under plain `npm run dev`
// (Vercel functions don't run there; use `vercel dev` locally to test them,
// or just test on the deployed Vercel URL) or if ANTHROPIC_API_KEY isn't
// set yet in Vercel's project settings.
export async function askCopilot(prompt, portfolio = null) {
  try {
    const res = await fetch("/api/copilot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, portfolio }),
    });
    if (!res.ok) throw new Error(`Copilot function returned ${res.status}`);
    const data = await res.json();
    return { answer: data.answer, recommendedAgentIds: [], isLive: true };
  } catch (err) {
    console.warn("Live copilot call failed, falling back to canned response:", err);
    await delay(500);
    const key = prompt.trim().toLowerCase();
    const canned = AI_CANNED_RESPONSES[key];
    return {
      answer: canned ?? "I can help with portfolio optimization, risk, and yield questions. Try one of the suggested prompts, or ask me something like \"what's my biggest risk right now?\"",
      recommendedAgentIds: canned ? RECOMMENDATIONS.map((r) => r.agentId) : [],
      isLive: false,
    };
  }
}

export async function fetchRecommendations(_walletAddress) {
  await delay(400);
  return RECOMMENDATIONS.map((r) => ({
    ...r,
    agent: AGENTS.find((a) => a.id === r.agentId),
  }));
}

// ── SIMULATION ──────────────────────────────────────────────────────────
// TODO: replace with a real simulation — e.g. a forked-mainnet dry run, or
// deterministic math against current pool/oracle state. Never label mock
// output as live data in the UI (see playbook DOs/DON'Ts).
export async function simulateAgentAction(agentId) {
  await delay(900);
  const agent = AGENTS.find((a) => a.id === agentId);
  return {
    agentId,
    current: { label: "Current state", detail: agentSimCurrent(agent) },
    proposed: { label: "Proposed state", detail: agentSimProposed(agent) },
    expectedImpact: agentSimImpact(agent),
    fees: { gasEstimateUsd: 1.85, protocolFee: agent?.price ?? "—" },
    risks: [
      "Simulation uses current oracle prices; on-chain price may move before execution.",
      "Past performance and backtests are not guaranteed future results.",
    ],
  };
}

function agentSimCurrent(agent) {
  if (!agent) return "—";
  if (agent.category === "rebalancing") return "LP range 68% out of bounds, earning $0 in fees on the out-of-range portion.";
  if (agent.category === "grid") return "No active grid; capital sitting idle in wallet.";
  if (agent.category === "yield") return "4,200 USDT earning 6.1% APY on Venus.";
  if (agent.category === "health") return "Health factor 1.42, no automated monitoring active.";
  return "—";
}
function agentSimProposed(agent) {
  if (!agent) return "—";
  if (agent.category === "rebalancing") return "Range re-centered ±8% around current price, 100% of capital fee-earning.";
  if (agent.category === "grid") return "12-level grid deployed between -6% / +6% of current price.";
  if (agent.category === "yield") return `4,200 USDT migrated to ${agent.protocol.split(" + ")[1] || "the best route"}, earning ${agent.apy} APY.`;
  if (agent.category === "health") return "Continuous monitoring active, alerts below 1.3 HF, action plan below 1.15 HF.";
  return "—";
}
function agentSimImpact(agent) {
  if (!agent) return "—";
  if (agent.category === "rebalancing") return "+2.1% fee capture over 7 days (est.)";
  if (agent.category === "grid") return "+24.1% annualized in backtested range-bound conditions";
  if (agent.category === "yield") return `Target ${agent.apy} APY based on current live rates`;
  if (agent.category === "health") return "Est. 3-5 days earlier warning before liquidation risk";
  return "—";
}

// ── ACTIVATION ──────────────────────────────────────────────────────────
// Real when a wallet is connected and on BSC testnet: `sendTx` comes from
// useWallet().sendActivationTx and triggers an actual wallet signature +
// broadcast — this is a real, verifiable testnet transaction, not a faked
// one (see playbook: "provide a credible testnet/sandbox path, clearly
// labeled"). Falls back to a simulated hash if no wallet/sender is passed,
// so the flow still demos without a connected wallet.
export async function activateAgent(agentId, { network = "testnet", sendTx } = {}) {
  if (sendTx) {
    const txHash = await sendTx({ agentId });
    return {
      agentId,
      status: "active",
      network,
      txHash,
      isLive: true,
      activatedAt: new Date().toISOString(),
    };
  }
  await delay(1200);
  return {
    agentId,
    status: "active",
    network,
    txHash: "0x" + Math.random().toString(16).slice(2).padEnd(64, "0").slice(0, 64),
    isLive: false,
    activatedAt: new Date().toISOString(),
  };
}

// ── MONITORING ──────────────────────────────────────────────────────────
// Real activity is whatever the user actually activated this session —
// passed in as sessionTxs (real signed tx hashes from useWallet().sendActivationTx).
// There's no free, no-key way left to pull a wallet's full historical tx
// list (BscScan's API — the old free option — was deprecated Dec 2025; its
// replacement, Etherscan API V2, has no free tier for BSC). Rather than
// depend on a paid key, real per-session activity is shown as real, and
// pre-existing history falls back to a clearly labeled demo log.
export async function fetchActivity(sessionTxs = []) {
  await delay(200);
  const live = sessionTxs.map((tx) => ({
    id: tx.hash,
    time: new Date(tx.activatedAt).toLocaleString(),
    type: "action",
    text: `Activated ${tx.agentName} — real testnet tx ${tx.hash.slice(0, 10)}…`,
    isLive: true,
  }));
  return live.length > 0 ? [...live, ...ACTIVITY_LOG] : ACTIVITY_LOG;
}

export async function fetchActiveAgents() {
  await delay(300);
  return AGENTS.slice(0, 2).map((a) => ({
    ...a,
    status: "active",
    lastAction: "Rebalanced 2h ago",
    nextAction: "Next check in 4h",
  }));
}
