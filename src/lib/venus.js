// Real Venus Protocol health factor — direct public RPC contract reads via
// viem, no API key needed. This replaces the previously-mocked health
// factor with an actual on-chain calculation.
//
// Method: Venus's Comptroller.getAccountLiquidity() already returns
// collateral-factor-adjusted liquidity/shortfall. Combined with the
// wallet's actual total borrow value (summed across its open markets),
// health factor = (totalBorrowUSD + liquidity - shortfall) / totalBorrowUSD.
// liquidity and shortfall are mutually exclusive, so this reduces to the
// standard Compound-fork health-factor formula without needing to also
// pull each market's collateral factor separately.
import { createPublicClient, http } from "viem";
import { bsc } from "viem/chains";

export const VENUS_COMPTROLLER = "0xfD36E2c2a6789Db23113685031d7F16329158384";

const COMPTROLLER_ABI = [
  { name: "getAccountLiquidity", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }, { type: "uint256" }, { type: "uint256" }] },
  { name: "getAssetsIn", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "address[]" }] },
  { name: "oracle", type: "function", stateMutability: "view",
    inputs: [], outputs: [{ type: "address" }] },
];
const VTOKEN_ABI = [
  { name: "getAccountSnapshot", type: "function", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }, { type: "uint256" }, { type: "uint256" }, { type: "uint256" }] },
  { name: "symbol", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "string" }] },
];
const ORACLE_ABI = [
  { name: "getUnderlyingPrice", type: "function", stateMutability: "view",
    inputs: [{ name: "vToken", type: "address" }], outputs: [{ type: "uint256" }] },
];

const client = createPublicClient({ chain: bsc, transport: http() });

export async function fetchVenusHealthFactor(address) {
  const [liquidityResult, marketAddresses] = await Promise.all([
    client.readContract({ address: VENUS_COMPTROLLER, abi: COMPTROLLER_ABI, functionName: "getAccountLiquidity", args: [address] }),
    client.readContract({ address: VENUS_COMPTROLLER, abi: COMPTROLLER_ABI, functionName: "getAssetsIn", args: [address] }),
  ]);
  const [, liquidity, shortfall] = liquidityResult;

  if (!marketAddresses || marketAddresses.length === 0) {
    return { hasPosition: false, healthFactor: null, liquidityUsd: 0, shortfallUsd: 0, totalBorrowUsd: 0, totalSupplyUsd: 0, supplyBreakdown: [] };
  }

  const oracleAddress = await client.readContract({ address: VENUS_COMPTROLLER, abi: COMPTROLLER_ABI, functionName: "oracle" });

  const snapshots = await Promise.all(
    marketAddresses.map((vToken) =>
      client.readContract({ address: vToken, abi: VTOKEN_ABI, functionName: "getAccountSnapshot", args: [address] })
    )
  );
  const prices = await Promise.all(
    marketAddresses.map((vToken) =>
      client.readContract({ address: oracleAddress, abi: ORACLE_ABI, functionName: "getUnderlyingPrice", args: [vToken] })
    )
  );

  let totalBorrowUsd = 0;
  let totalSupplyUsd = 0;
  const supplyBreakdown = [];

  const symbols = await Promise.all(
    marketAddresses.map((vToken) =>
      client.readContract({ address: vToken, abi: VTOKEN_ABI, functionName: "symbol" }).catch(() => null)
    )
  );

  snapshots.forEach(([, vTokenBalance, borrowBalance, exchangeRateMantissa], i) => {
    const price = Number(prices[i]) / 1e18;
    const underlyingSupplied = (Number(vTokenBalance) * Number(exchangeRateMantissa)) / 1e18;
    const suppliedUsd = (underlyingSupplied / 1e18) * price;
    totalSupplyUsd += suppliedUsd;
    totalBorrowUsd += (Number(borrowBalance) / 1e18) * price;
    if (suppliedUsd > 0.01 && symbols[i]) {
      // Venus vTokens are prefixed "v" (vUSDT, vBNB, ...) — strip it to match
      // the underlying asset symbol used by DefiLlama's pool data.
      supplyBreakdown.push({ symbol: symbols[i].replace(/^v/i, ""), suppliedUsd });
    }
  });

  const liquidityUsd = Number(liquidity) / 1e18;
  const shortfallUsd = Number(shortfall) / 1e18;

  if (totalBorrowUsd <= 0.0001) {
    // Supplying collateral with no active borrows — not at liquidation risk.
    return { hasPosition: totalSupplyUsd > 0, healthFactor: null, liquidityUsd, shortfallUsd, totalBorrowUsd: 0, totalSupplyUsd, supplyBreakdown };
  }

  const healthFactor = (totalBorrowUsd + liquidityUsd - shortfallUsd) / totalBorrowUsd;
  return { hasPosition: true, healthFactor, liquidityUsd, shortfallUsd, totalBorrowUsd, totalSupplyUsd, supplyBreakdown };
}
