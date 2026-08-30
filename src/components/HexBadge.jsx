import Icon from "./Icon";

// Small hexagonal category badge — echoes the SmartMoney OS hex-S mark so the
// four required agent categories read as facets of one hexagonal system.
export default function HexBadge({ icon, label, active = false, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 group ${onClick ? "cursor-pointer" : "cursor-default"}`}
    >
      <div
        className={`hex-chip w-14 h-14 flex items-center justify-center border transition-colors ${
          active ? "bg-mint/15 border-mint text-mint" : "bg-ink-surface2 border-ink-line text-paper-muted group-hover:text-paper group-hover:border-paper-faint"
        }`}
      >
        <Icon name={icon} size={20} />
      </div>
      <span className={`text-xs font-medium text-center max-w-[88px] ${active ? "text-mint" : "text-paper-muted"}`}>{label}</span>
    </button>
  );
}
