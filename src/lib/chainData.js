// ─────────────────────────────────────────────────────────────────────────
// REAL on-chain + market data — direct BSC public RPC reads (via viem) plus
// DefiLlama for prices/yields. No API key required for any of this.
//
// NOTE: this used to go through the BscScan REST API, but BscScan's public
// API was deprecated in December 2025 (BNB Chain moved to Etherscan API V2,
// which has no free tier for BSC). Rather than depend on a paid key, this
// reads balances directly from the chain — more reliable, zero signup.
// ─────────────────────────────────────────────────────────────────────────
import { createPublicClient, http, formatUnits } from "viem";
import { bsc } from "viem/chains";

const client = createPublicClient({ chain: bsc, transport: http() });

const ERC20_ABI = [
  { name: "balanceOf", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }], outputs: [{ type: "uint256" }] },
];

// Common BEP-20 tokens to check balances for. All 18 decimals (standard on
// BSC). Add more contract addresses here to track additional tokens.
const TRACKED_TOKENS = [
  { symbol: "USDT", address: "0x55d398326f99059fF775485246999027B3197955", color: "#3DD9EB" },
  { symbol: "CAKE", address: "0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82", color: "#F5B841" },
  { symbol: "BUSD", address: "0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56", color: "#9AA3A0" },
  { symbol: "ETH", address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", color: "#5C6663" },
  { symbol: "BTCB", address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", color: "#F5B841" },
];

async function fetchTokenBalance(tokenAddress, walletAddress) {
  try {
    const raw = await client.readContract({
      address: tokenAddress, abi: ERC20_ABI, functionName: "balanceOf", args: [walletAddress],
    });
    return Number(formatUnits(raw, 18));
  } catch {
    return 0;
  }
}

// DefiLlama current prices — no API key needed.
async function fetchPrices(tokenAddresses) {
  const keys = ["coingecko:binancecoin", ...tokenAddresses.map((a) => `bsc:${a}`)];
  const res = await fetch(`https://coins.llama.fi/prices/current/${keys.join(",")}`);
  const json = await res.json();
  return json.coins || {};
}

// Builds a real portfolio snapshot from a connected wallet address: native
// BNB balance + tracked BEP-20 balances, direct from the chain, priced via
// DefiLlama. No external API key anywhere in this path.
export async function fetchRealPortfolio(address) {
  const [bnbRaw, tokenBalances] = await Promise.all([
    client.getBalance({ address }),
    Promise.all(TRACKED_TOKENS.map(async (t) => ({ ...t, raw: await fetchTokenBalance(t.address, address) }))),
  ]);
  const bnbBalance = Number(formatUnits(bnbRaw, 18));
  const heldTokens = tokenBalances.filter((t) => t.raw > 0);

  const prices = await fetchPrices(heldTokens.map((t) => t.address));
  const bnbPrice = prices["coingecko:binancecoin"]?.price ?? 0;
  const bnbUsd = bnbBalance * bnbPrice;

  const tokenRows = heldTokens.map((t) => {
    const price = prices[`bsc:${t.address}`]?.price ?? 0;
    return { asset: t.symbol, usd: t.raw * price, color: t.color, raw: t.raw };
  });

  const allocations = [{ asset: "BNB", usd: bnbUsd, color: "#2FD866" }, ...tokenRows]
    .filter((a) => a.usd > 0.01);

  const totalValueUsd = allocations.reduce((sum, a) => sum + a.usd, 0);
  const withPct = allocations
    .map((a) => ({ ...a, pct: totalValueUsd > 0 ? Math.round((a.usd / totalValueUsd) * 100) : 0 }))
    .sort((a, b) => b.usd - a.usd);

  return { totalValueUsd, bnbBalance, bnbPrice, allocations: withPct, isLive: true };
}

// Live DeFi yield pools on BNB Chain — DefiLlama, no key required.
export async function fetchLiveBscPools() {
  const res = await fetch("https://yields.llama.fi/pools");
  const json = await res.json();
  return (json.data || []).filter((p) => p.chain === "BSC" && p.tvlUsd > 100000);
}
