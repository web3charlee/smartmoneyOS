export default function StatCard({ label, value, sub, tone = "default" }) {
  const toneClass = {
    default: "text-paper",
    mint: "text-mint",
    amber: "text-signal-amber",
    red: "text-signal-red",
  }[tone];
  return (
    <div className="card p-5 relative overflow-hidden">
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-mint/[0.04] blur-xl pointer-events-none" />
      <p className="label-eyebrow mb-2">{label}</p>
      <p className={`font-display text-[1.7rem] sm:text-3xl font-bold tracking-tight data-num ${toneClass}`}>{value}</p>
      {sub && <p className="text-xs text-paper-muted mt-1.5">{sub}</p>}
    </div>
  );
}
