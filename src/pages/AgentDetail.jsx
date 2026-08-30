import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { AGENT_CATEGORIES } from "../data/mockData";
import { fetchAgentById, simulateAgentAction, activateAgent } from "../lib/api";

const STEPS = ["Understand", "Simulate", "Approve", "Activate"];

export default function AgentDetail({ wallet, onActivated }) {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [step, setStep] = useState(0);
  const [sim, setSim] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [activation, setActivation] = useState(null);
  const [activating, setActivating] = useState(false);
  const [activationError, setActivationError] = useState(null);

  // Altana-track session controls (self-custodial scoped session key)
  const [spendCap, setSpendCap] = useState(500);
  const [expiryDays, setExpiryDays] = useState(7);

  useEffect(() => { fetchAgentById(agentId).then(setAgent); }, [agentId]);

  if (!agent) return <div className="max-w-5xl mx-auto px-6 py-16 text-paper-muted text-sm">Loading agent…</div>;

  const cat = AGENT_CATEGORIES.find((c) => c.id === agent.category);
  const canGoLive = wallet?.isConnected;

  async function runSimulation() {
    setSimLoading(true);
    setStep(1);
    const res = await simulateAgentAction(agent.id);
    setSim(res);
    setSimLoading(false);
  }

  async function runActivation() {
    setActivating(true);
    setActivationError(null);
    setStep(3);
    try {
      const sendTx = canGoLive
        ? ({ agentId: id }) => wallet.sendActivationTx({ agentId: id, spendCapUsd: spendCap })
        : undefined;
      if (canGoLive && !wallet.isTestnet) {
        await wallet.switchToTestnet();
      }
      const res = await activateAgent(agent.id, { network: "testnet", sendTx });
      setActivation(res);
      if (res.isLive && onActivated) {
        onActivated({ hash: res.txHash, agentName: agent.name, activatedAt: res.activatedAt });
      }
    } catch (err) {
      console.error("Activation failed:", err);
      setActivationError(err?.shortMessage || err?.message || "Activation was rejected or failed. You can retry.");
      setStep(2);
    } finally {
      setActivating(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <Link to="/marketplace" className="text-xs text-paper-muted hover:text-mint flex items-center gap-1 mb-6">
        ← Back to marketplace
      </Link>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-mint" : "bg-ink-line"}`} />
            <span className={`text-[11px] font-mono hidden md:block ${i <= step ? "text-mint" : "text-paper-faint"}`}>{s}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="label-eyebrow mb-1">{cat?.name} · {agent.protocol}</p>
            <h1 className="font-display text-2xl font-semibold">{agent.name}</h1>
          </div>
          <span className="text-xs font-mono px-2.5 py-1.5 rounded-md border border-ink-line text-paper-muted">{agent.risk} risk</span>
        </div>
        {agent.isLive && (
          <span className="w-fit flex items-center gap-1.5 text-[11px] font-mono text-mint mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" /> live rate from DefiLlama
          </span>
        )}
        <p className="text-sm text-paper-muted leading-relaxed mb-5">{agent.description}</p>
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-ink-line">
          <div><p className="text-[10px] uppercase text-paper-faint mb-1">APY</p><p className="data-num text-mint font-semibold">{agent.apy}</p></div>
          <div><p className="text-[10px] uppercase text-paper-faint mb-1">Managed</p><p className="data-num font-semibold">{agent.tvlManaged}</p></div>
          <div><p className="text-[10px] uppercase text-paper-faint mb-1">Price</p><p className="text-sm">{agent.price}</p></div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="card p-5">
          <p className="label-eyebrow mb-3">Inputs</p>
          <ul className="flex flex-col gap-2">
            {agent.inputs.map((i) => <li key={i} className="text-sm text-paper-muted flex items-center gap-2"><Icon name="chevron-right" size={12} className="text-mint" />{i}</li>)}
          </ul>
        </div>
        <div className="card p-5">
          <p className="label-eyebrow mb-3">Outputs</p>
          <ul className="flex flex-col gap-2">
            {agent.outputs.map((o) => <li key={o} className="text-sm text-paper-muted flex items-center gap-2"><Icon name="chevron-right" size={12} className="text-mint" />{o}</li>)}
          </ul>
        </div>
      </div>

      <div className="card p-5 mb-6 border-signal-amber/20 bg-signal-amber/[0.04]">
        <p className="label-eyebrow mb-2 text-signal-amber">Assumptions</p>
        <p className="text-sm text-paper-muted leading-relaxed">{agent.assumptions}</p>
      </div>

      {/* SIMULATE */}
      {!sim && step === 0 && (
        <button onClick={runSimulation} className="btn-primary w-full md:w-auto">Simulate this strategy</button>
      )}

      {simLoading && <p className="text-sm text-paper-muted">Running simulation…</p>}

      {sim && (
        <div className="card p-6 mb-6">
          <p className="label-eyebrow mb-4">Simulation result <span className="text-signal-cyan">· estimated, not live</span></p>
          <div className="grid md:grid-cols-2 gap-4 mb-5">
            <div className="bg-ink-surface2 rounded-lg p-4 border border-ink-line">
              <p className="text-[10px] uppercase text-paper-faint mb-1.5">{sim.current.label}</p>
              <p className="text-sm text-paper">{sim.current.detail}</p>
            </div>
            <div className="bg-mint/[0.06] rounded-lg p-4 border border-mint/20">
              <p className="text-[10px] uppercase text-mint mb-1.5">{sim.proposed.label}</p>
              <p className="text-sm text-paper">{sim.proposed.detail}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 mb-5 text-sm">
            <div><span className="text-paper-faint">Expected impact: </span><span className="text-mint font-semibold">{sim.expectedImpact}</span></div>
            <div><span className="text-paper-faint">Gas est.: </span><span className="data-num">${sim.fees.gasEstimateUsd}</span></div>
            <div><span className="text-paper-faint">Protocol fee: </span><span className="data-num">{sim.fees.protocolFee}</span></div>
          </div>
          <div className="flex flex-col gap-1.5 mb-6">
            {sim.risks.map((r) => (
              <p key={r} className="text-xs text-paper-muted flex items-start gap-1.5"><Icon name="alert-triangle" size={12} className="text-signal-amber mt-0.5 shrink-0" />{r}</p>
            ))}
          </div>

          {step < 3 && !activation && (
            <>
              <div className="border-t border-ink-line pt-5 mb-5">
                <p className="label-eyebrow mb-3">Session limits <span className="text-paper-faint normal-case">(self-custodial — you set the boundary, agent can't exceed it)</span></p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="text-xs text-paper-muted">
                    Spend cap (USD)
                    <input type="number" value={spendCap} onChange={(e) => setSpendCap(e.target.value)} className="w-full mt-1.5 bg-ink-surface2 border border-ink-line rounded-lg px-3 py-2 text-sm text-paper focus:outline-none focus:border-mint/50" />
                  </label>
                  <label className="text-xs text-paper-muted">
                    Session expiry (days)
                    <input type="number" value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)} className="w-full mt-1.5 bg-ink-surface2 border border-ink-line rounded-lg px-3 py-2 text-sm text-paper focus:outline-none focus:border-mint/50" />
                  </label>
                </div>
              </div>

              {activationError && (
                <div className="mb-4 px-3.5 py-2.5 rounded-lg border border-signal-red/30 bg-signal-red/10 text-signal-red text-sm">
                  {activationError}
                </div>
              )}

              {canGoLive ? (
                <button onClick={runActivation} disabled={activating} className="btn-primary w-full md:w-auto">
                  {activating ? "Confirm in wallet…" : "Approve & activate — real testnet transaction"}
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <button onClick={runActivation} disabled={activating} className="btn-ghost w-full md:w-auto">
                    {activating ? "Simulating…" : "Preview activation (no wallet connected)"}
                  </button>
                  <p className="text-xs text-paper-faint">Connect a wallet to send a real, signed testnet transaction instead of a preview.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activating && <p className="text-sm text-paper-muted">{canGoLive ? "Requesting wallet signature for a real testnet transaction…" : "Simulating activation…"}</p>}

      {activation && (
        <div className="card p-6 border-mint/30 bg-mint/[0.04]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-mint/15 flex items-center justify-center text-mint"><Icon name="check" size={16} /></div>
            <p className="font-display font-semibold">Agent activated on {activation.network}</p>
            {activation.isLive ? (
              <span className="flex items-center gap-1.5 text-[11px] font-mono text-mint ml-1"><span className="w-1.5 h-1.5 rounded-full bg-mint animate-pulse" />real tx</span>
            ) : (
              <span className="text-[11px] font-mono text-paper-faint ml-1">preview only</span>
            )}
          </div>
          <p className="text-xs text-paper-muted mb-1">Spend cap <span className="data-num text-paper">${spendCap}</span> · expires in <span className="data-num text-paper">{expiryDays}d</span></p>
          <p className="text-xs font-mono text-paper-faint break-all mb-2">tx: {activation.txHash}</p>
          {activation.isLive && (
            <a
              href={`https://testnet.bscscan.com/tx/${activation.txHash}`}
              target="_blank" rel="noreferrer"
              className="text-xs text-mint hover:underline flex items-center gap-1 mb-5 w-fit"
            >
              View on BscScan Testnet <Icon name="external" size={12} />
            </a>
          )}
          {!activation.isLive && <div className="mb-5" />}
          <button onClick={() => navigate("/monitoring")} className="btn-primary">Go to monitoring →</button>
        </div>
      )}
    </div>
  );
}
