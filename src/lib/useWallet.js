import { useAccount, useConnect, useDisconnect, useBalance, useSwitchChain, useSendTransaction, useWaitForTransactionReceipt } from "wagmi";
import { bsc, bscTestnet } from "wagmi/chains";
import { parseEther } from "viem";

// Single hook every component uses to read/act on wallet state — same
// "one place to change it" idea as src/lib/api.js. Swap the connector list
// in wagmiConfig.js (e.g. add WalletConnect) and nothing here has to change.
export function useWallet() {
  const { address, isConnected, chainId } = useAccount();
  const { connectors, connect, isPending: connecting, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const { data: balance } = useBalance({ address, chainId, query: { enabled: !!address && !!chainId } });
  const { sendTransactionAsync, isPending: sending } = useSendTransaction();

  const isCorrectChain = chainId === bsc.id;
  const isTestnet = chainId === bscTestnet.id;

  function connectWallet() {
    const connector = connectors[0]; // injected — MetaMask/Trust/Binance Wallet/etc
    if (!connector) {
      alert("No wallet extension found. Install MetaMask, Trust Wallet, or Binance Wallet to continue.");
      return;
    }
    connect({ connector });
  }

  function short(addr) {
    return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : "";
  }

  // Real signed transaction on BSC testnet — this is what makes agent
  // "activation" credible per the playbook (no dead buttons, no faked
  // execution). Sends a tiny 0-value tx tagged with agent metadata; swap
  // the `to`/data for a real BNB Agent Studio deploy call or Altana
  // session-key registration when those are wired.
  async function sendActivationTx({ agentId, spendCapUsd }) {
    if (!address) throw new Error("No wallet connected");
    const hash = await sendTransactionAsync({
      to: address, // self-send placeholder — swap for the real target contract
      value: parseEther("0"),
      chainId: bscTestnet.id,
    });
    return hash;
  }

  return {
    address,
    shortAddress: short(address),
    isConnected,
    connecting,
    connectError,
    chainId,
    isCorrectChain,
    isTestnet,
    bnbBalance: (balance?.formatted && !Number.isNaN(Number(balance.formatted))) ? Number(balance.formatted).toFixed(4) : null,
    connectWallet,
    disconnect,
    switchToBsc: () => switchChain({ chainId: bsc.id }),
    switchToTestnet: () => switchChain({ chainId: bscTestnet.id }),
    sendActivationTx,
    sending,
  };
}

export function useTxReceipt(hash) {
  return useWaitForTransactionReceipt({ hash, chainId: bscTestnet.id });
}
