// ─────────────────────────────────────────────────────────────────────────
// MOCK DATA — replace with live reads once APIs are wired (see src/lib/api.js)
// Kept here so every screen has realistic numbers to render against while
// you wire real BSC / Agent Studio / Altana / 8004scan calls.
// ─────────────────────────────────────────────────────────────────────────

export const WALLET_DEMO = {
  address: "0x8f3Cc1...4aE0",
  fullAddress: "0x8f3Cc19b2e7D4a1F6b9C0e8D2A5F3B1c8E4D4aE0",
  chain: "BNB Smart Chain",
  chainId: 56,
  bnbBalance: 4.82,
};

export const PORTFOLIO = {
  totalValueUsd: 48210.32,
  change24h: 2.34,
  healthFactor: 1.42,           // < 1.0 = liquidatable
  healthTrend: "declining",     // "improving" | "stable" | "declining"
  yieldApyBlended: 8.7,
  activeAgents: 2,
  allocations: [
    { asset: "BNB", pct: 34, usd: 16391.5, color: "#2FD866" },
    { asset: "USDT", pct: 26, usd: 12534.6, color: "#3DD9EB" },
    { asset: "CAKE-BNB LP", pct: 21, usd: 10124.2, color: "#F5B841" },
    { asset: "ETH", pct: 12, usd: 5785.2, color: "#9AA3A0" },
    { asset: "Other", pct: 7, usd: 3374.7, color: "#5C6663" },
  ],
  healthHistory: [
    { t: "Mon", hf: 1.68 }, { t: "Tue", hf: 1.61 }, { t: "Wed", hf: 1.58 },
    { t: "Thu", hf: 1.49 }, { t: "Fri", hf: 1.46 }, { t: "Sat", hf: 1.44 },
    { t: "Sun", hf: 1.42 },
  ],
  alerts: [
    { id: "a1", severity: "amber", text: "Health factor down 15% this week — approaching Venus liquidation threshold." },
    { id: "a2", severity: "cyan", text: "CAKE-BNB LP range is 68% out of bounds — rebalance recommended." },
  ],
};

export const AGENT_CATEGORIES = [
  { id: "rebalancing", name: "Rebalancing", tagline: "Keeps LP ranges tight and capital working", icon: "refresh-cw" },
  { id: "grid", name: "Grid Trading", tagline: "Systematic buy-low/sell-high inside a price band", icon: "grid-3x3" },
  { id: "yield", name: "Yield Optimisation", tagline: "Routes idle capital to the best risk-adjusted APY", icon: "trending-up" },
  { id: "health", name: "Health Factor Monitoring", tagline: "Watches lending positions for liquidation risk", icon: "shield-alert" },
];

export const AGENTS = [
  {
    id: "reb-01",
    category: "rebalancing",
    name: "Range Keeper — CAKE/BNB",
    protocol: "PancakeSwap v3",
    risk: "Medium",
    apy: "18.4%",
    tvlManaged: "$2.1M",
    winRate: "71%",
    price: "0.15% of rebalanced value",
    description: "Monitors your PancakeSwap v3 CAKE-BNB position and re-centers the liquidity range when price drifts, cutting time out-of-range and reclaiming fee yield.",
    inputs: ["Wallet LP position", "Pool price feed", "Volatility window"],
    outputs: ["Rebalance transaction", "New range bounds", "Gas + slippage estimate"],
    assumptions: "Assumes PancakeSwap v3 pool depth is sufficient to rebalance within 0.5% price impact.",
  },
  {
    id: "grid-01",
    category: "grid",
    name: "Grid Runner — BNB/USDT",
    protocol: "PancakeSwap",
    risk: "Medium-High",
    apy: "24.1% (backtested)",
    tvlManaged: "$860K",
    winRate: "64%",
    price: "0.10% per filled order",
    description: "Places a symmetric grid of limit orders around current BNB/USDT price, capturing range-bound volatility without directional exposure.",
    inputs: ["Price range (upper/lower)", "Grid levels", "Order size"],
    outputs: ["Order ladder", "Fill history", "Realized grid P&L"],
    assumptions: "Backtested on 90-day BNB/USDT price action; live results vary with realized volatility.",
  },
  {
    id: "yield-01",
    category: "yield",
    name: "Yield Router — Stables",
    protocol: "Venus + Lista",
    risk: "Low",
    apy: "9.8%",
    tvlManaged: "$4.6M",
    winRate: "—",
    price: "0.20% of routed capital / mo",
    description: "Continuously compares USDT/USDC lending and liquid-staking yields across Venus and Lista and migrates idle stable balances to the best risk-adjusted rate.",
    inputs: ["Idle stablecoin balance", "Protocol APY feeds", "Risk tolerance"],
    outputs: ["Recommended route", "Migration transaction", "Yield comparison table"],
    assumptions: "APY figures are variable-rate and update per block; displayed rate is a 24h trailing average.",
  },
  {
    id: "health-01",
    category: "health",
    name: "Liquidation Watch — Venus",
    protocol: "Venus Protocol",
    risk: "Low (monitoring only)",
    apy: "—",
    tvlManaged: "$7.9M monitored",
    winRate: "—",
    price: "Free — monetized via recommended actions",
    description: "Tracks your Venus borrow positions in real time, calculates distance to liquidation, and recommends top-ups or debt repayment before health factor breaches threshold.",
    inputs: ["Venus supply/borrow positions", "Asset price feeds", "Liquidation threshold"],
    outputs: ["Health factor score", "Time-to-liquidation estimate", "Suggested action (repay/add collateral)"],
    assumptions: "Health factor is calculated from oracle price feeds; flash-crash scenarios can move faster than the alert window.",
  },
];

export const RECOMMENDATIONS = [
  {
    agentId: "health-01",
    reason: "Your Venus health factor dropped 15% this week and is trending toward 1.2. This agent would have flagged the drop 3 days earlier.",
    forWhom: "Wallets with active Venus borrows and health factor under 1.5",
    condition: "Auto-alerts below 1.3, suggests top-up below 1.15",
  },
  {
    agentId: "reb-01",
    reason: "Your CAKE-BNB LP is 68% out of range, earning zero fees on more than half your position.",
    forWhom: "Active PancakeSwap v3 liquidity providers",
    condition: "Rebalances when position is >40% out of range for 4+ hours",
  },
];

export const ACTIVITY_LOG = [
  { id: "l1", time: "2m ago", type: "recommendation", text: "SmartMoney recommended Liquidation Watch based on falling health factor." },
  { id: "l2", time: "1h ago", type: "simulation", text: "Simulated Range Keeper rebalance — projected +2.1% fee capture over 7 days." },
  { id: "l3", time: "Yesterday", type: "action", text: "Yield Router migrated 4,200 USDT from Venus (6.1%) to Lista (9.8%)." },
  { id: "l4", time: "2 days ago", type: "alert", text: "Health Factor Monitoring flagged BNB price drop reducing HF to 1.46." },
];

export const AI_SUGGESTED_PROMPTS = [
  "Optimize my portfolio",
  "What is putting me at risk?",
  "Find a better yield opportunity",
  "Am I close to liquidation?",
];

// Simple canned responses so the AI Command Center is demoable without a live
// model call. Swap generateAIResponse() in src/lib/api.js for a real call.
export const AI_CANNED_RESPONSES = {
  "optimize my portfolio": "Your portfolio is 47% idle across two protocols. I'd recommend activating the Yield Router to migrate stables from Venus (6.1% APY) to Lista (9.8% APY), and the Range Keeper to fix your out-of-range CAKE-BNB position. Together these could add roughly 3.8% blended APY.",
  "what is putting me at risk?": "Your Venus health factor fell from 1.68 to 1.42 this week, mostly from BNB price movement against your borrowed USDT. If BNB drops another 9%, you'd cross the 1.2 warning threshold. Liquidation Watch would auto-alert you at 1.3.",
  "find a better yield opportunity": "Your idle USDT is earning 6.1% on Venus. Lista is currently offering 9.8% on the same asset with comparable risk. The Yield Router agent can migrate this automatically and re-check every block.",
  "am i close to liquidation?": "Not immediately — your health factor is 1.42, and liquidation triggers below 1.0. But the trend is declining, down 15% in 7 days. At the current rate you'd cross 1.2 in roughly 5-6 days if BNB keeps drifting down.",
};
