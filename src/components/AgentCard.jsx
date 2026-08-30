import { Link } from "react-router-dom";
import Icon from "./Icon";
import { AGENT_CATEGORIES } from "../data/mockData";

const RISK_COLOR = {
  Low: "text-mint border-mint/30 bg-mint/10",
  Medium: "text-signal-amber border-signal-amber/30 bg-signal-amber/10",
  "Medium-High": "text-signal-amber border-signal-amber/30 bg-signal-amber/10",
  High: "text-signal-red border-signal-red/30 bg-signal-red/10",
};

export default function AgentCard({ agent }) {
  const cat = AGENT_CATEGORIES.find((c) => c.id === agent.category);
  const riskClass = RISK_COLOR[agent.risk] || RISK_COLOR["Medium"];
  return (
    <Link
      to={`/agent/${agent.id}`}
      className="card p-5 flex flex-col gap-4 hover:border-mint/50 transition-colors group"
    >
      <div className="flex items-start justify-between">
        <div className="w-9 h-9 rounded-lg bg-ink-surface2 border border-ink-line flex items-center justify-center text-mint">
          <Icon name={cat?.icon} size={16} />
        </div>
        <span className={`text-[11px] font-mono px-2 py-1 rounded-md border ${riskClass}`}>{agent.risk}</span>
      </div>
      {agent.isLive && (
        <span className="w-fit flex items-center gap-1.5 text-[10px] font-mono text-mint">
          <span className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" /> live rate
        </span>
      )}
      <div>
        <p className="label-eyebrow mb-1">{cat?.name}</p>
        <h3 className="font-display font-semibold text-paper text-[16px] leading-snug">{agent.name}</h3>
        <p className="text-sm text-paper-muted mt-1">{agent.protocol}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-ink-line">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-paper-faint">APY</p>
          <p className="data-num text-sm text-mint">{agent.apy}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-paper-faint">Managed</p>
          <p className="data-num text-sm text-paper">{agent.tvlManaged}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-paper-faint">Win rate</p>
          <p className="data-num text-sm text-paper">{agent.winRate}</p>
        </div>
      </div>
      <span className="flex items-center gap-1 text-sm text-paper-muted group-hover:text-mint transition-colors">
        Inspect agent <Icon name="chevron-right" size={14} />
      </span>
    </Link>
  );
}
