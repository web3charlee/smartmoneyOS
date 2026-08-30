import { useEffect, useState } from "react";
import AgentCard from "../components/AgentCard";
import HexBadge from "../components/HexBadge";
import Icon from "../components/Icon";
import { AGENT_CATEGORIES } from "../data/mockData";
import { fetchAgents } from "../lib/api";

export default function Marketplace() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchAgents({ category, query }).then((r) => { setAgents(r); setLoading(false); });
  }, [category, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <p className="label-eyebrow text-mint mb-1">Agent marketplace</p>
      <h1 className="font-display text-2xl font-semibold mb-2">Discover, compare, and understand every agent</h1>
      <p className="text-sm text-paper-muted mb-8 max-w-2xl">All four categories, equal depth — filter by what your portfolio actually needs.</p>

      <div className="flex flex-wrap items-center gap-6 mb-10">
        <HexBadge icon="search" label="All agents" active={category === "all"} onClick={() => setCategory("all")} />
        {AGENT_CATEGORIES.map((c) => (
          <HexBadge key={c.id} icon={c.icon} label={c.name} active={category === c.id} onClick={() => setCategory(c.id)} />
        ))}
      </div>

      <div className="relative mb-8 max-w-md">
        <Icon name="search" size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-paper-faint" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or protocol…"
          className="w-full bg-ink-surface2 border border-ink-line rounded-lg pl-10 pr-4 py-2.5 text-sm text-paper placeholder:text-paper-faint focus:outline-none focus:border-mint/50"
        />
      </div>

      {loading ? (
        <p className="text-sm text-paper-muted">Loading agents…</p>
      ) : agents.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-paper-muted text-sm">No agents match those filters. Try a different category or clear your search.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {agents.map((a) => <AgentCard key={a.id} agent={a} />)}
        </div>
      )}
    </div>
  );
}
