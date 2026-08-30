import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { Menu, X, LogOut } from "lucide-react";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/marketplace", label: "Marketplace" },
  { to: "/monitoring", label: "Monitoring" },
  { to: "/advantage-report", label: "Advantage Report" },
];

export default function Navbar({ wallet, onConnect, connecting }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const walletChip = wallet.isConnected && (
    <div className="flex items-center gap-2 border border-ink-line rounded-lg pl-3 pr-1.5 py-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${wallet.isCorrectChain ? "bg-mint animate-pulse" : "bg-signal-amber"}`} />
      <div className="leading-tight">
        <span className="font-mono text-xs text-paper block">{wallet.shortAddress}</span>
        {wallet.bnbBalance && <span className="font-mono text-[10px] text-paper-faint block">{wallet.bnbBalance} BNB</span>}
      </div>
      <button onClick={wallet.disconnect} className="text-paper-faint hover:text-signal-red p-1" aria-label="Disconnect">
        <LogOut size={13} />
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink-line/70 bg-ink/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="fade-divider absolute bottom-0 left-0 right-0" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" onClick={() => setOpen(false)}><Logo /></Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === l.to ? "text-mint bg-mint/10" : "text-paper-muted hover:text-paper"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            {wallet.isConnected ? walletChip : (
              <button onClick={onConnect} disabled={connecting} className="btn-primary text-sm !px-4 !py-2">
                {connecting ? "Connecting…" : "Connect Wallet"}
              </button>
            )}
          </div>
          {!wallet.isConnected && (
            <button onClick={onConnect} disabled={connecting} className="sm:hidden btn-primary text-sm !px-3.5 !py-2">
              {connecting ? "…" : "Connect"}
            </button>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className="md:hidden text-paper-muted hover:text-paper p-1.5 -mr-1.5"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-ink-line bg-ink px-4 py-3 flex flex-col gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === l.to ? "text-mint bg-mint/10" : "text-paper-muted hover:text-paper"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {wallet.isConnected && <div className="mt-1">{walletChip}</div>}
        </nav>
      )}
    </header>
  );
}
