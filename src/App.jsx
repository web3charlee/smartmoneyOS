import { useRef, useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import AgentDetail from "./pages/AgentDetail";
import Monitoring from "./pages/Monitoring";
import AdvantageReport from "./pages/AdvantageReport";
import { useWallet } from "./lib/useWallet";

// Tracks the previous render's value so we can detect a false→true
// transition (wallet just connected) without wagmi's deprecated onSuccess.
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; });
  return ref.current;
}

export default function App() {
  const wallet = useWallet();
  const navigate = useNavigate();
  // Track the connecting→connected transition, not just isConnected —
  // wagmi silently reconnects to a previously-authorized wallet on every
  // page load, which would otherwise look identical to the user clicking
  // "Connect" and send them straight to Dashboard on a fresh visit.
  // Silent auto-reconnect never sets `connecting` true; only an explicit
  // connect() call from the Connect button does.
  const wasConnecting = usePrevious(wallet.connecting);

  // Real activations from this session (actual signed testnet tx hashes) —
  // held here so Monitoring can show them as genuinely real activity,
  // since there's no free API left to pull a wallet's full history (see
  // src/lib/chainData.js for why BscScan is gone).
  const [sessionTxs, setSessionTxs] = useState([]);
  function recordActivation(tx) {
    setSessionTxs((prev) => [tx, ...prev]);
  }

  useEffect(() => {
    if (wasConnecting && wallet.isConnected) {
      navigate("/dashboard");
    }
  }, [wallet.connecting, wallet.isConnected, wasConnecting, navigate]);

  return (
    <div className="min-h-screen">
      <Navbar wallet={wallet} onConnect={wallet.connectWallet} connecting={wallet.connecting} />
      {wallet.isConnected && !wallet.isCorrectChain && (
        <div className="bg-signal-amber/10 border-b border-signal-amber/30 text-signal-amber text-sm text-center py-2.5 px-4">
          Wrong network — this app is built for BNB Smart Chain.{" "}
          <button onClick={wallet.switchToBsc} className="underline font-medium">Switch network</button>
        </div>
      )}
      <Routes>
        <Route path="/" element={<Landing onConnect={wallet.connectWallet} connecting={wallet.connecting} />} />
        <Route path="/dashboard" element={<Dashboard wallet={wallet} sessionTxs={sessionTxs} />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/agent/:agentId" element={<AgentDetail wallet={wallet} onActivated={recordActivation} />} />
        <Route path="/monitoring" element={<Monitoring wallet={wallet} sessionTxs={sessionTxs} />} />
        <Route path="/advantage-report" element={<AdvantageReport />} />
      </Routes>
    </div>
  );
}
