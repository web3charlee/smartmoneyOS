import { http, createConfig } from "wagmi";
import { bsc, bscTestnet } from "wagmi/chains";
import { injected } from "wagmi/connectors";

// BNB Smart Chain (mainnet, chainId 56) + BSC Testnet (chainId 97).
// `injected` covers MetaMask, Trust Wallet, Binance Wallet, Rabby, etc —
// anything that injects `window.ethereum`. No API key needed for this part.
export const wagmiConfig = createConfig({
  chains: [bsc, bscTestnet],
  connectors: [injected()],
  transports: {
    [bsc.id]: http(),
    [bscTestnet.id]: http(),
  },
});
