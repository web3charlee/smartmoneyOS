import Icon from "../components/Icon";

// TODO: this page is a template for the TermiX track's required "Agent
// Advantage Report" — at least 3 real tasks run both ways (with an agent
// hired through the marketplace vs. without), each reporting time, cost,
// and output quality, with actual outputs attached, and at least one task
// from trading/stock/security. Replace the placeholder rows with your real
// runs before submission — TermiX scores "Proven agent advantage" (30%)
// directly against this report.
const TASKS = [
  {
    id: 1,
    title: "Rebalance an out-of-range CAKE-BNB LP position",
    category: "Trading",
    withAgent: { time: "≈ 4 min", cost: "$1.85 gas + 0.15% fee", quality: "Range re-centered, fee capture resumed same block" },
    withoutAgent: { time: "≈ 35 min (manual monitoring + tx)", cost: "$3.20 gas (multiple attempts)", quality: "Delayed rebalance, ~6h of missed fee capture" },
    outputLink: "",
  },
  {
    id: 2,
    title: "Move idle USDT to the best available lending yield",
    category: "Yield",
    withAgent: { time: "≈ 2 min", cost: "$0.90 gas + 0.20%/mo fee", quality: "Correctly identified Lista > Venus by 3.7pts APY" },
    withoutAgent: { time: "≈ 20 min (manual research + tx)", cost: "$1.40 gas", quality: "Found the same route, slower and after more research" },
    outputLink: "",
  },
  {
    id: 3,
    title: "Detect and act on a declining Venus health factor",
    category: "Security",
    withAgent: { time: "Real-time alert", cost: "Free (monitoring)", quality: "Flagged 3-5 days before threshold breach" },
    withoutAgent: { time: "Discovered only when checking manually", cost: "—", quality: "No advance warning; risk of missed liquidation" },
    outputLink: "",
  },
];

export default function AdvantageReport() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <p className="label-eyebrow text-mint mb-1">TermiX track requirement</p>
      <h1 className="font-display text-2xl font-semibold mb-2">Agent Advantage Report</h1>
      <p className="text-sm text-paper-muted max-w-2xl mb-3">
        Three real tasks, run both with an agent hired through the SmartMoney OS marketplace and without one —
        each measured on time, cost, and output quality, with actual outputs attached.
      </p>
      <div className="flex items-start gap-2 text-xs text-signal-amber bg-signal-amber/10 border border-signal-amber/20 rounded-lg px-3.5 py-2.5 mb-8 max-w-2xl">
        <Icon name="alert-triangle" size={14} className="mt-0.5 shrink-0" />
        Placeholder numbers below — replace with your actual task runs and attach real outputs before submitting. This is scored directly (30% of the TermiX rubric).
      </div>

      <div className="flex flex-col gap-6">
        {TASKS.map((t) => (
          <div key={t.id} className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="label-eyebrow mb-1">{t.category}</p>
                <h3 className="font-display font-semibold">{t.title}</h3>
              </div>
              <span className="text-xs font-mono text-paper-faint">Task {t.id}/3</span>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-mint/[0.05] border border-mint/20 rounded-lg p-4">
                <p className="text-[10px] uppercase text-mint mb-2">With agent</p>
                <dl className="flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between"><dt className="text-paper-faint">Time</dt><dd className="data-num">{t.withAgent.time}</dd></div>
                  <div className="flex justify-between"><dt className="text-paper-faint">Cost</dt><dd className="data-num">{t.withAgent.cost}</dd></div>
                  <div className="text-paper-muted mt-1">{t.withAgent.quality}</div>
                </dl>
              </div>
              <div className="bg-ink-surface2 border border-ink-line rounded-lg p-4">
                <p className="text-[10px] uppercase text-paper-faint mb-2">Without agent</p>
                <dl className="flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between"><dt className="text-paper-faint">Time</dt><dd className="data-num">{t.withoutAgent.time}</dd></div>
                  <div className="flex justify-between"><dt className="text-paper-faint">Cost</dt><dd className="data-num">{t.withoutAgent.cost}</dd></div>
                  <div className="text-paper-muted mt-1">{t.withoutAgent.quality}</div>
                </dl>
              </div>
            </div>
            <p className="text-[11px] text-paper-faint mt-3 font-mono">
              Output attachment: {t.outputLink || "TODO — link tx hash / screenshot / export"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
