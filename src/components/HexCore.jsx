import Icon from "./Icon";
import logoImg from "../assets/logo.jpeg";

// The signature visual: SmartMoney OS's logo hexagon at the center, the four
// required agent categories as satellites feeding into it. This isn't
// decoration — it's the product's actual thesis (one OS, four coordinated
// agents) made literal. Pure SVG + CSS animation, no extra dependency.
const SATELLITES = [
  { id: "rebalancing", icon: "refresh-cw", label: "Rebalancing", x: 50, y: 6 },
  { id: "grid", icon: "grid-3x3", label: "Grid Trading", x: 92, y: 50 },
  { id: "yield", icon: "trending-up", label: "Yield", x: 50, y: 94 },
  { id: "health", icon: "shield-alert", label: "Health Factor", x: 8, y: 50 },
];

export default function HexCore() {
  return (
    <div className="relative w-full aspect-square max-w-[440px] mx-auto select-none">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2FD866" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#2FD866" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="34" fill="url(#coreGlow)" className="core-pulse" />
        {SATELLITES.map((s, i) => (
          <line
            key={s.id}
            x1={s.x} y1={s.y} x2="50" y2="50"
            stroke="#2FD866" strokeWidth="0.5" strokeOpacity="0.55"
            strokeDasharray="2.2 2.4"
            className="flow-line"
            style={{ animationDelay: `${i * -0.6}s` }}
          />
        ))}
      </svg>

      {/* Core — the OS */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <div className="hex-chip w-24 h-24 sm:w-28 sm:h-28 bg-ink-surface border border-mint/40 flex items-center justify-center core-breathe">
          <img src={logoImg} alt="" className="w-14 h-14 sm:w-16 sm:h-16 rounded" />
        </div>
      </div>

      {/* Satellites — the four agent categories */}
      {SATELLITES.map((s) => (
        <div
          key={s.id}
          className="absolute z-10 flex flex-col items-center gap-1.5"
          style={{ left: `${s.x}%`, top: `${s.y}%`, transform: "translate(-50%, -50%)" }}
        >
          <div className="hex-chip w-12 h-12 sm:w-14 sm:h-14 bg-ink-surface2 border border-ink-line flex items-center justify-center text-mint">
            <Icon name={s.icon} size={18} />
          </div>
          <span className="text-[10px] font-mono text-paper-muted whitespace-nowrap hidden sm:block">{s.label}</span>
        </div>
      ))}
    </div>
  );
}
