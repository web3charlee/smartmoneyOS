import { useState, useRef, useEffect } from "react";
import Icon from "./Icon";
import { Link } from "react-router-dom";
import { AI_SUGGESTED_PROMPTS } from "../data/mockData";
import { askCopilot } from "../lib/api";

export default function AICommandCenter({ agents = [], portfolio = null }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "I'm reading your portfolio now. Ask me what to do, or try a suggestion below." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recommendedIds, setRecommendedIds] = useState([]);
  const [lastWasLive, setLastWasLive] = useState(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function send(text) {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    setMessages((m) => [...m, { role: "user", text: prompt }]);
    setInput("");
    setLoading(true);
    const res = await askCopilot(prompt, portfolio);
    setLoading(false);
    setLastWasLive(res.isLive);
    setRecommendedIds(res.recommendedAgentIds);
    setMessages((m) => [...m, { role: "assistant", text: res.answer }]);
  }

  const recommended = agents.filter((a) => recommendedIds.includes(a.id));

  return (
    <div className="card flex flex-col overflow-hidden">
      <div className="px-5 py-4 border-b border-ink-line flex items-center gap-2">
        <Icon name="sparkles" size={16} className="text-mint" />
        <h3 className="font-display font-semibold text-sm">Ask SmartMoney</h3>
        {lastWasLive === null ? (
          <span className="ml-auto text-[10px] font-mono text-paper-faint uppercase tracking-wide">AI · portfolio-aware</span>
        ) : (
          <span className={`ml-auto flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wide ${lastWasLive ? "text-mint" : "text-paper-faint"}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${lastWasLive ? "bg-mint animate-pulse" : "bg-paper-faint"}`} />
            {lastWasLive ? "live · Claude" : "offline fallback"}
          </span>
        )}
      </div>

      <div className="px-5 py-4 flex flex-col gap-3 max-h-80 overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`text-sm leading-relaxed ${m.role === "user" ? "self-end bg-mint/10 text-paper border border-mint/20" : "self-start bg-ink-surface2 text-paper-muted border border-ink-line"} px-3.5 py-2.5 rounded-xl max-w-[92%]`}>
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="self-start flex items-center gap-2 text-paper-faint text-xs px-3.5 py-2.5">
            <Icon name="spinner" size={14} className="animate-spin" /> thinking…
          </div>
        )}
        <div ref={endRef} />
      </div>

      {recommended.length > 0 && (
        <div className="px-5 pb-3 flex flex-wrap gap-2">
          {recommended.map((a) => (
            <Link key={a.id} to={`/agent/${a.id}`} className="text-xs font-medium px-3 py-1.5 rounded-lg border border-mint/30 text-mint bg-mint/10 hover:bg-mint/20 transition-colors">
              View {a.name} →
            </Link>
          ))}
        </div>
      )}

      <div className="px-5 pb-3 flex flex-wrap gap-2">
        {AI_SUGGESTED_PROMPTS.map((p) => (
          <button key={p} onClick={() => send(p)} className="text-xs px-3 py-1.5 rounded-lg border border-ink-line text-paper-muted hover:border-mint/40 hover:text-mint transition-colors">
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className="border-t border-ink-line p-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your portfolio…"
          className="flex-1 bg-ink-surface2 border border-ink-line rounded-lg px-3.5 py-2.5 text-sm text-paper placeholder:text-paper-faint focus:outline-none focus:border-mint/50"
        />
        <button type="submit" className="btn-primary !px-4 !py-2.5 text-sm" disabled={loading}>
          Ask
        </button>
      </form>
    </div>
  );
}
