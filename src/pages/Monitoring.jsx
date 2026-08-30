import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import { AGENT_CATEGORIES } from "../data/mockData";
import { fetchActiveAgents, fetchActivity } from "../lib/api";

const TYPE_ICON = { recommendation: "sparkles", simulation: "info", action: "check", alert: "alert-triangle" };
const TYPE_COLOR = { recommendation: "text-signal-cyan", simulation: "text-paper-muted", action: "text-mint", alert: "text-signal-amber" };

export default function Monitoring({ wallet, sessionTxs = [] }) {
  const [active, setActive] = useState([]);
  const [activity, setActivity] = useState([]);
  const [activityIsLive, setActivityIsLive] = useState(false);

  useEffect(() => {
    fetchActiveAgents().then(setActive);
    fetchActivity(sessionTxs).then((rows) => {
      setActivity(rows);
      setActivityIsLive(rows.some((r) => r.isLive));
    });
  }, [sessionTxs]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <p className="label-eyebrow text-mint mb-1">Monitoring</p>
      <h1 className="font-display text-2xl font-semibold mb-8">Live status on everything you've activated</h1>

      <p className="label-eyebrow mb-4">Active agents <span className="text-paper-faint normal-case">· simulated</span></p>
      {active.length === 0 ? (
        <div className="card p-8 text-center mb-10">
          <p className="text-sm text-paper-muted">No agents active yet. Activate one from the marketplace to see it here.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          {active.map((a) => {
            const cat = AGENT_CATEGORIES.find((c) => c.id === a.category);
            return (
              <div key={a.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-mint/10 border border-mint/20 flex items-center justify-center text-mint"><Icon name={cat?.icon} size={16} /></div>
                    <div>
                      <p className="font-display font-semibold text-sm">{a.name}</p>
                      <p className="text-xs text-paper-muted">{cat?.name}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1.5 text-[11px] font-mono text-mint"><span className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" />Active</span>
                </div>
                <div className="flex items-center justify-between text-xs text-paper-muted border-t border-ink-line pt-3">
                  <span>{a.lastAction}</span>
                  <span>{a.nextAction}</span>
                </div>
                <button className="mt-3 text-xs flex items-center gap-1.5 text-paper-faint hover:text-signal-red transition-colors">
                  <Icon name="pause" size={12} /> Pause agent
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <p className="label-eyebrow">Activity log</p>
        <span className={`flex items-center gap-1.5 text-[11px] font-mono px-2 py-1 rounded-md border ${
          activityIsLive ? "border-mint/30 text-mint bg-mint/10" : "border-ink-line text-paper-faint"
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${activityIsLive ? "bg-mint animate-pulse" : "bg-paper-faint"}`} />
          {activityIsLive ? "real activations this session" : "demo log"}
        </span>
      </div>
      {activity.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-sm text-paper-muted">No transactions yet for this wallet.</p>
        </div>
      ) : (
        <div className="card divide-y divide-ink-line">
          {activity.map((l) => (
            <div key={l.id} className="p-4 flex items-start gap-3">
              <Icon name={TYPE_ICON[l.type]} size={15} className={`${TYPE_COLOR[l.type]} mt-0.5 shrink-0`} />
              <div className="flex-1">
                <p className="text-sm text-paper">{l.text}</p>
                <p className="text-[11px] text-paper-faint font-mono mt-0.5">{l.time}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
