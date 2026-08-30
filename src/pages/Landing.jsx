import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import HexCore from "../components/HexCore";
import { AGENT_CATEGORIES } from "../data/mockData";

const JOURNEY = [
  { step: "Land", detail: "Understand SmartMoney OS in seconds." },
  { step: "Connect", detail: "Link a BNB Chain wallet or demo address." },
  { step: "Diagnose", detail: "We read your positions and surface risk." },
  { step: "Simulate", detail: "Preview outcomes before anything moves." },
  { step: "Activate", detail: "Approve, and the agent goes to work." },
];

const PROTOCOLS = ["PancakeSwap", "Venus Protocol", "Lista DAO", "BNB Smart Chain", "BscScan", "DefiLlama"];

export default function Landing({ onConnect, connecting }) {
  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section className="relative overflow-hidden hex-grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/95 to-ink" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-14 sm:pb-20">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-6 items-center">
            <div className="max-w-xl reveal">
              <p className="label-eyebrow text-mint mb-5">BNB Chain · Smart Money Era</p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.04] tracking-tight text-paper">
                Four agents.<br />
                One operating system<br />
                for <span className="text-gradient">your money.</span>
              </h1>
              <p className="text-paper-muted text-base sm:text-lg mt-6 max-w-lg leading-relaxed">
                SmartMoney OS discovers, simulates, and activates DeFi agents on BNB Chain — rebalancing,
                grid trading, yield, and health-factor monitoring — coordinated from one dashboard instead
                of scattered across four unrelated bots.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-9">
                <button onClick={onConnect} disabled={connecting} className="btn-primary text-center">
                  {connecting ? "Connecting…" : "Connect wallet & diagnose portfolio"}
                </button>
                <Link to="/marketplace" className="btn-ghost text-center">Browse agent marketplace</Link>
              </div>
            </div>

            <div className="reveal" style={{ animationDelay: "0.15s" }}>
              <HexCore />
            </div>
          </div>
        </div>

        {/* Protocol marquee — real integrations, not filler logos */}
        <div className="relative border-y border-ink-line/60 bg-ink-soft/60 py-4 overflow-hidden">
          <div className="flex w-max marquee-track">
            {[...PROTOCOLS, ...PROTOCOLS, ...PROTOCOLS].map((p, i) => (
              <span key={i} className="flex items-center gap-2 mx-6 text-sm font-mono text-paper-faint whitespace-nowrap">
                <span className="w-1 h-1 rounded-full bg-mint/60" /> {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="fade-divider" />

      {/* FOUR AGENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="label-eyebrow text-mint mb-2">No favorite child</p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold">Four categories, equal depth</h2>
          </div>
          <p className="text-sm text-paper-muted max-w-sm">Each agent category runs independently and can hand off context to the others — a health-factor alert can shape a yield recommendation, for example.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {AGENT_CATEGORIES.map((c) => (
            <div key={c.id} className="card p-5 flex flex-col gap-3">
              <div className="hex-chip w-11 h-11 bg-ink-surface2 border border-ink-line flex items-center justify-center text-mint">
                <Icon name={c.icon} size={18} />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm text-paper mb-1">{c.name}</h3>
                <p className="text-xs text-paper-muted leading-relaxed">{c.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="fade-divider" />

      {/* JOURNEY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <p className="label-eyebrow text-mint mb-2">Start to finish</p>
        <h2 className="font-display text-2xl font-semibold mb-10">From landing to a working agent, without the jargon</h2>
        <div className="grid md:grid-cols-5 gap-6">
          {JOURNEY.map((j, i) => (
            <div key={j.step} className="relative">
              <p className="font-mono text-xs text-mint mb-2">0{i + 1}</p>
              <h3 className="font-display font-semibold text-paper mb-1">{j.step}</h3>
              <p className="text-sm text-paper-muted leading-snug">{j.detail}</p>
              {i < JOURNEY.length - 1 && (
                <div className="hidden md:block absolute top-1.5 right-0 translate-x-1/2 text-ink-line">
                  <Icon name="arrow-right" size={16} />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="fade-divider" />

      {/* TRUST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card glow-border p-6">
            <Icon name="shield-alert" size={20} className="text-mint mb-3" />
            <h3 className="font-display font-semibold mb-1.5">Your keys, your approval</h3>
            <p className="text-sm text-paper-muted leading-relaxed">Nothing moves without an explicit transaction you review and sign. Agents propose; you authorize.</p>
          </div>
          <div className="card glow-border p-6">
            <Icon name="info" size={20} className="text-signal-cyan mb-3" />
            <h3 className="font-display font-semibold mb-1.5">Simulation-first</h3>
            <p className="text-sm text-paper-muted leading-relaxed">Every recommendation shows current → proposed → expected impact → risks, before you activate anything.</p>
          </div>
          <div className="card glow-border p-6">
            <Icon name="zap" size={20} className="text-signal-amber mb-3" />
            <h3 className="font-display font-semibold mb-1.5">Built for BNB Chain</h3>
            <p className="text-sm text-paper-muted leading-relaxed">Agents surfaced here are live on BSC, drawing on PancakeSwap, Venus, and Lista.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink-line py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between flex-wrap gap-3">
          <Logo size={22} />
          <p className="text-xs text-paper-faint">Built for the BNB Chain "Smart Money Era" hackathon.</p>
        </div>
      </footer>
    </div>
  );
}
