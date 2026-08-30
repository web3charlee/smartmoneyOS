import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import StatCard from "../components/StatCard";
import AICommandCenter from "../components/AICommandCenter";
import Icon from "../components/Icon";
import { fetchPortfolio, fetchRecommendations, fetchAgents } from "../lib/api";

export default function Dashboard({ wallet, sessionTxs = [] }) {
  const [portfolio, setPortfolio] = useState(null);
  const [recs, setRecs] = useState([]);
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    fetchPortfolio(wallet?.address).then(setPortfolio);
    fetchRecommendations(wallet?.address).then(setRecs);
    fetchAgents().then(setAgents);
  }, [wallet]);

  if (!portfolio) return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-paper-muted text-sm">Loading portfolio…</div>;

  const hasHf = portfolio.healthFactor !== null && portfolio.healthFactor !== undefined;
  const hfTone = !hasHf ? "default" : portfolio.healthFactor < 1.2 ? "red" : portfolio.healthFactor < 1.5 ? "amber" : "mint";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <p className="label-eyebrow text-mint mb-1">Portfolio dashboard</p>
          <h1 className="font-display text-2xl font-semibold">Here's where your money stands</h1>
        </div>
        <span className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 rounded-md border ${
          portfolio.isLive ? "border-mint/30 text-mint bg-mint/10" : "border-ink-line text-paper-faint"
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${portfolio.isLive ? "bg-mint animate-pulse" : "bg-paper-faint"}`} />
          {portfolio.isLive ? "Live wallet balances (on-chain)" : "Demo data — connect a wallet for live balances"}
        </span>
      </div>

      {portfolio.fetchError && (
        <div className="mb-6 px-4 py-3 rounded-lg border border-signal-amber/30 bg-signal-amber/10 text-signal-amber text-sm">
          Couldn't reach the BNB Chain RPC — showing demo data instead. This usually clears on retry.
        </div>
      )}

      {/* Alerts */}
      {portfolio.alerts?.length > 0 && (
        <div className="flex flex-col gap-2 mb-8">
          {portfolio.alerts.map((a) => (
            <div key={a.id} className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm ${
              a.severity === "amber" ? "border-signal-amber/30 bg-signal-amber/10 text-signal-amber" : "border-signal-cyan/30 bg-signal-cyan/10 text-signal-cyan"
            }`}>
              <Icon name="alert-triangle" size={16} />
              {a.text}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Portfolio value" value={`$${portfolio.totalValueUsd.toLocaleString()}`} sub={portfolio.isLive ? "live · on-chain" : `${portfolio.change24h > 0 ? "+" : ""}${portfolio.change24h}% (24h, demo)`} tone={portfolio.isLive ? "mint" : (portfolio.change24h >= 0 ? "mint" : "red")} />
        <StatCard
          label="Health factor"
          value={hasHf ? portfolio.healthFactor.toFixed(2) : "—"}
          sub={portfolio.healthIsLive ? (hasHf ? "live · Venus" : "no active Venus borrows") : `${portfolio.healthTrend} · simulated`}
          tone={hfTone}
        />
        <StatCard
          label="Blended yield"
          value={portfolio.yieldApyBlended !== null && portfolio.yieldApyBlended !== undefined ? `${portfolio.yieldApyBlended.toFixed(1)}%` : "—"}
          sub={portfolio.yieldIsLive ? (portfolio.yieldApyBlended != null ? "live · Venus supply" : "no active Venus supply") : "across active positions · simulated"}
          tone={portfolio.yieldApyBlended != null ? "mint" : "default"}
        />
        <StatCard label="Active agents" value={sessionTxs.length} sub={sessionTxs.length > 0 ? "activated this session · real" : "none activated yet"} tone={sessionTxs.length > 0 ? "mint" : "default"} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="card p-5 lg:col-span-1">
          <p className="label-eyebrow mb-4">Allocation</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={portfolio.allocations} dataKey="pct" nameKey="asset" innerRadius={48} outerRadius={72} paddingAngle={2}>
                  {portfolio.allocations.map((a) => <Cell key={a.asset} fill={a.color} stroke="none" />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1.5 mt-2">
            {portfolio.allocations.map((a) => (
              <div key={a.asset} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-paper-muted"><span className="w-2 h-2 rounded-full" style={{ background: a.color }} />{a.asset}</span>
                <span className="data-num text-paper">{a.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <p className="label-eyebrow mb-4">Health factor — 7 days</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={portfolio.healthHistory}>
                <XAxis dataKey="t" stroke="#5C6663" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#5C6663" fontSize={11} tickLine={false} axisLine={false} domain={[1, 2]} />
                <Tooltip contentStyle={{ background: "#131619", border: "1px solid #262B31", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="hf" stroke="#2FD866" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <p className="label-eyebrow mb-4">Recommended for you</p>
          <div className="flex flex-col gap-3">
            {recs.map((r) => (
              <Link key={r.agentId} to={`/agent/${r.agentId}`} className="card p-4 flex items-start gap-4 hover:border-mint/50 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-mint/10 border border-mint/20 flex items-center justify-center text-mint shrink-0">
                  <Icon name="sparkles" size={16} />
                </div>
                <div className="flex-1">
                  <p className="font-display font-semibold text-sm text-paper">{r.agent?.name}</p>
                  <p className="text-xs text-paper-muted mt-1 leading-relaxed">{r.reason}</p>
                  <p className="text-[11px] text-paper-faint mt-2 font-mono">For: {r.forWhom}</p>
                </div>
                <Icon name="chevron-right" size={16} className="text-paper-faint shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </div>
        <AICommandCenter agents={agents} portfolio={portfolio} />
      </div>
    </div>
  );
}
