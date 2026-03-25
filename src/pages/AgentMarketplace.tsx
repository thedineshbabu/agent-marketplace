import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Agent, SortKey } from "../types/agent";
import { DS } from "../theme/tokens";
import { CATEGORIES } from "../constants/categories";
import { AGENTS as STATIC_AGENTS } from "../data/agents";
import { AgentCard } from "../components/AgentCard";
import { RunModal } from "../components/RunModal";
import { filterAgents } from "../utils/filterAgents";
import { fetchAgents } from "../api/client";

export function AgentMarketplace() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("runs");
  const [credits] = useState(47.5);

  const { data: apiAgents } = useQuery({
    queryKey: ["agents"],
    queryFn: () => fetchAgents(),
    placeholderData: STATIC_AGENTS,
  });

  const agents = apiAgents ?? STATIC_AGENTS;
  const featured = agents.filter((a) => a.featured);
  const featuredIds = new Set(featured.map((a) => a.id));
  const showStaffPicks = !search && activeCategory === "All";

  const filtered = filterAgents(agents, activeCategory, search, sortBy)
    .filter((a) => !showStaffPicks || !featuredIds.has(a.id));

  return (
    <div style={{ minHeight: "100vh", background: DS.surface, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${DS.surfaceContainerLow}; }
        ::-webkit-scrollbar-thumb { background: ${DS.outlineVariant}; border-radius: 3px; }
        @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: translateY(0) } }
        ::placeholder { color: ${DS.outline}; opacity: 1; }
        .material-symbols-outlined { font-variation-settings: 'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; }
      `}</style>

      <nav
        style={{
          background: DS.surface,
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
          position: "sticky",
          top: 0,
          zIndex: 100,
          boxShadow: `0 1px 0 ${DS.onSurface}0F`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 20 }}>🤖</span>
          <span
            style={{
              fontFamily: "Manrope, sans-serif",
              fontWeight: 800,
              fontSize: 18,
              color: DS.primary,
              letterSpacing: "-0.02em",
            }}
          >
            AgentMkt
          </span>
          <span
            style={{
              background: DS.secondaryContainer,
              color: DS.onSecondaryFixedVariant,
              fontSize: 9,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 4,
              marginLeft: 4,
              letterSpacing: "0.08em",
              fontFamily: "Inter, sans-serif",
              textTransform: "uppercase",
            }}
          >
            BETA
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              background: DS.surfaceContainerHigh,
              borderRadius: 8,
              padding: "6px 14px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ fontSize: 14 }}>💳</span>
            <span
              style={{
                color: DS.onSurface,
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "Inter, sans-serif",
              }}
            >
              ${credits.toFixed(2)} credits
            </span>
          </div>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: DS.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: DS.onPrimary,
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            J
          </div>
        </div>
      </nav>

      <div
        style={{
          background: DS.primary,
          padding: "56px 32px 48px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.04,
            backgroundImage: `radial-gradient(circle, ${DS.onPrimary} 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }}
        />
        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "inline-block",
              background: `${DS.primaryFixed}1F`,
              border: `1px solid ${DS.primaryFixed}40`,
              borderRadius: 6,
              padding: "5px 14px",
              marginBottom: 20,
            }}
          >
            <span style={{ color: DS.primaryFixed, fontSize: 12, fontWeight: 600, fontFamily: "Inter, sans-serif" }}>
              ✨ 500+ Agents Available
            </span>
          </div>

          <h1
            style={{
              fontFamily: "Manrope, sans-serif",
              fontWeight: 800,
              fontSize: 48,
              color: DS.onPrimary,
              lineHeight: 1.1,
              marginBottom: 16,
              letterSpacing: "-0.03em",
            }}
          >
            The App Store
            <br />
            <span style={{ color: DS.primaryFixed }}>for AI Agents</span>
          </h1>

          <p
            style={{
              color: DS.primaryFixedDim,
              fontSize: 16,
              maxWidth: 440,
              margin: "0 auto 32px",
              lineHeight: 1.6,
              fontFamily: "Inter, sans-serif",
            }}
          >
            Find, run, and share AI agents that automate your most tedious workflows. No code required.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: `${DS.primaryFixed}14`,
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: `1px solid ${DS.primaryFixed}26`,
              borderRadius: 10,
              padding: "10px 16px",
              maxWidth: 500,
              margin: "0 auto",
            }}
          >
            <span style={{ fontSize: 15, color: DS.primaryFixedDim }}>🔍</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents by name or category..."
              style={{
                flex: 1,
                background: "none",
                border: "none",
                outline: "none",
                color: DS.onPrimary,
                fontSize: 14,
                fontFamily: "Inter, sans-serif",
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                style={{
                  background: "none",
                  border: "none",
                  color: DS.primaryFixed,
                  cursor: "pointer",
                  fontSize: 16,
                }}
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 60px" }}>
        {showStaffPicks && (
          <div style={{ marginTop: 48, marginBottom: 48 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <h2
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontWeight: 700,
                  fontSize: 22,
                  color: DS.primary,
                  letterSpacing: "-0.02em",
                }}
              >
                ⭐ Staff Picks
              </h2>
              <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: DS.outline }}>
                Hand-curated by our team
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {featured.map((agent) => (
                <AgentCard key={agent.id} agent={agent} onClick={setSelectedAgent} />
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 6,
                    border: "none",
                    background: active ? DS.primary : DS.surfaceContainerHigh,
                    color: active ? DS.onPrimary : DS.onSurfaceVariant,
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: "pointer",
                    transition: "all 0.15s cubic-bezier(0.2,0,0,1)",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.background = DS.surfaceContainer;
                      e.currentTarget.style.color = DS.onSurface;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.background = DS.surfaceContainerHigh;
                      e.currentTarget.style.color = DS.onSurfaceVariant;
                    }
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            style={{
              padding: "7px 12px",
              borderRadius: 6,
              border: "none",
              background: DS.surfaceContainerHigh,
              fontFamily: "Inter, sans-serif",
              fontSize: 12,
              color: DS.onSurface,
              cursor: "pointer",
              outline: "none",
              fontWeight: 500,
            }}
          >
            <option value="runs">Sort: Most Popular</option>
            <option value="rating">Sort: Top Rated</option>
            <option value="price">Sort: Lowest Price</option>
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {filtered.map((agent) => (
            <AgentCard key={agent.id} agent={agent} onClick={setSelectedAgent} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔭</div>
            <div
              style={{
                fontFamily: "Manrope, sans-serif",
                fontSize: 20,
                color: DS.onSurface,
                fontWeight: 700,
              }}
            >
              No agents found
            </div>
            <div
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 14,
                color: DS.onSurfaceVariant,
                marginTop: 8,
              }}
            >
              Try adjusting your search or filter
            </div>
          </div>
        )}

        <div
          style={{
            marginTop: 64,
            background: DS.primary,
            borderRadius: 16,
            padding: "32px 40px",
            display: "flex",
            justifyContent: "space-around",
            flexWrap: "wrap",
            gap: 24,
          }}
        >
          {[
            { label: "Agents Available", value: "500+", icon: "🤖" },
            { label: "Runs This Month", value: "2.1M", icon: "⚡" },
            { label: "Avg. Time Saved", value: "4.2 hrs/wk", icon: "⏱" },
            { label: "Builder Payouts", value: "$180K", icon: "💰" },
          ].map((stat) => (
            <div key={stat.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{stat.icon}</div>
              <div
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontWeight: 800,
                  fontSize: 26,
                  color: DS.onPrimary,
                  letterSpacing: "-0.02em",
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: 12,
                  color: DS.primaryFixedDim,
                  marginTop: 4,
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedAgent && <RunModal agent={selectedAgent} onClose={() => setSelectedAgent(null)} />}
    </div>
  );
}
