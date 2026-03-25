import { useState } from "react";
import type { Agent } from "../types/agent";
import { DS } from "../theme/tokens";
import { CATEGORY_COLORS } from "../constants/categories";
import { StarRating } from "./StarRating";

export interface AgentCardProps {
  agent: Agent;
  onClick: (agent: Agent) => void;
}

export function AgentCard({ agent, onClick }: AgentCardProps) {
  const [hovered, setHovered] = useState(false);
  const cat = CATEGORY_COLORS[agent.category] ?? {};

  return (
    <button
      type="button"
      onClick={() => onClick(agent)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        appearance: "none",
        WebkitAppearance: "none",
        border: "none",
        margin: 0,
        font: "inherit",
        color: "inherit",
        textAlign: "left",
        width: "100%",
        boxSizing: "border-box",
        background: DS.surfaceContainerLowest,
        borderRadius: 12,
        padding: 20,
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.2,0,0,1)",
        borderBottom: hovered ? `2px solid ${DS.primaryFixed}` : "2px solid transparent",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {agent.featured && (
        <div
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: DS.primary,
            color: DS.onPrimary,
            fontSize: 9,
            fontWeight: 700,
            padding: "3px 8px",
            borderRadius: 4,
            letterSpacing: "0.08em",
            fontFamily: "Inter, sans-serif",
            textTransform: "uppercase",
          }}
        >
          STAFF PICK
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            background: DS.surfaceContainerHigh,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            flexShrink: 0,
          }}
        >
          {agent.icon}
        </div>
        <div>
          <div
            style={{
              fontFamily: "Manrope, sans-serif",
              fontWeight: 700,
              fontSize: 15,
              color: DS.onSurface,
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
            }}
          >
            {agent.name}
          </div>
          <div
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 11,
              color: DS.onSurfaceVariant,
              marginTop: 2,
            }}
          >
            by {agent.author}
          </div>
        </div>
      </div>

      <div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            background: cat.bg,
            color: cat.text,
            fontSize: 10,
            fontWeight: 700,
            padding: "3px 8px",
            borderRadius: 4,
            fontFamily: "Inter, sans-serif",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: cat.dot,
              display: "inline-block",
            }}
          />
          {agent.category}
        </span>
      </div>

      <p
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: 13,
          color: DS.onSurfaceVariant,
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        {agent.description.substring(0, 90)}...
      </p>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <StarRating rating={agent.rating} />
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: DS.outline }}>
          {agent.runs.toLocaleString()} runs
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
        <div
          style={{
            fontFamily: "Manrope, sans-serif",
            fontWeight: 800,
            fontSize: 17,
            color: DS.primary,
            letterSpacing: "-0.02em",
          }}
        >
          ${agent.price.toFixed(2)}
          <span
            style={{
              fontSize: 11,
              fontWeight: 500,
              color: DS.outline,
              fontFamily: "Inter, sans-serif",
            }}
          >
            /run
          </span>
        </div>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 11, color: DS.onSurfaceVariant }}>
          ⏱ {agent.time}
        </div>
      </div>
    </button>
  );
}
