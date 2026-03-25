import { useEffect, useRef, useState, useCallback } from "react";
import type { Agent } from "../types/agent";
import { DS } from "../theme/tokens";
import { STEP_MESSAGES } from "../constants/stepMessages";
import { useAgentRun } from "../hooks/useAgentRun";

export interface RunModalProps {
  agent: Agent;
  onClose: () => void;
}

export function RunModal({ agent, onClose }: RunModalProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const modalRef = useRef<HTMLDivElement>(null);
  const { status, output, error, submitRun, reset } = useAgentRun();

  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRunning = status === "submitting" || status === "running" || status === "queued";
  const isDone = status === "completed";
  const isFailed = status === "failed";
  const showForm = status === "idle";

  const startProgressAnimation = useCallback(() => {
    setStepIndex(0);
    setProgress(0);
    let step = 0;
    let prog = 0;
    animRef.current = setInterval(() => {
      prog += Math.random() * 2 + 1;
      if (prog > 90) prog = 90;
      setProgress(prog);
      if (prog > (step + 1) * (90 / STEP_MESSAGES.length)) {
        step = Math.min(step + 1, STEP_MESSAGES.length - 2);
        setStepIndex(step);
      }
    }, 200);
  }, []);

  const finishAnimation = useCallback(() => {
    if (animRef.current) clearInterval(animRef.current);
    animRef.current = null;
    setProgress(100);
    setStepIndex(STEP_MESSAGES.length - 1);
  }, []);

  useEffect(() => {
    if (isRunning) {
      startProgressAnimation();
    } else if (isDone || isFailed) {
      finishAnimation();
    }
    return () => {
      if (animRef.current) clearInterval(animRef.current);
    };
  }, [isRunning, isDone, isFailed, startProgressAnimation, finishAnimation]);

  const handleRun = () => {
    submitRun(agent.id, inputs);
  };

  const handleRunAgain = () => {
    reset();
    setInputs({});
    setProgress(0);
    setStepIndex(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    modalRef.current?.focus();
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: `${DS.onSurface}33`,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        animation: "fadeIn 0.2s ease",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="run-modal-title"
        tabIndex={-1}
        style={{
          background: DS.surfaceContainerLowest,
          borderRadius: 16,
          width: "100%",
          maxWidth: 560,
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: `0px 4px 20px ${DS.onSurface}0A, 0px 8px 40px ${DS.onSurface}14`,
          animation: "slideUp 0.3s cubic-bezier(0.2,0,0,1)",
          outline: "none",
        }}
      >
        {/* Header */}
        <div style={{ padding: "24px 24px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ fontSize: 28 }}>{agent.icon}</div>
              <div>
                <div
                  id="run-modal-title"
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    color: DS.primary,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {agent.name}
                </div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 12, color: DS.onSurfaceVariant }}>
                  by {agent.author}
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              style={{
                background: DS.surfaceContainerHigh,
                border: "none",
                borderRadius: "50%",
                width: 32,
                height: 32,
                cursor: "pointer",
                fontSize: 16,
                color: DS.onSurfaceVariant,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.15s cubic-bezier(0.2,0,0,1)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = DS.surfaceContainer; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = DS.surfaceContainerHigh; }}
            >
              ×
            </button>
          </div>

          {/* Stats strip */}
          <div
            style={{
              display: "flex",
              marginTop: 16,
              background: DS.surfaceContainerLow,
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            {[
              { label: "Price", value: `$${agent.price.toFixed(2)}/run` },
              { label: "Est. Time", value: agent.time },
              { label: "Rating", value: `⭐ ${agent.rating}` },
              { label: "Runs", value: agent.runs.toLocaleString() },
            ].map((item) => (
              <div key={item.label} style={{ flex: 1, textAlign: "center", padding: "10px 6px" }}>
                <div
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 9,
                    color: DS.outline,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontWeight: 700,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontWeight: 700,
                    fontSize: 13,
                    color: DS.onSurface,
                    marginTop: 2,
                  }}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Description */}
          <p
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 13,
              color: DS.onSurfaceVariant,
              marginTop: 14,
              lineHeight: 1.6,
            }}
          >
            {agent.description}
          </p>

          {/* Tool chips */}
          <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
            {agent.tools.map((t) => (
              <span
                key={t}
                style={{
                  background: DS.surfaceContainerHigh,
                  color: DS.onSurfaceVariant,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 4,
                  fontFamily: "Inter, sans-serif",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                🔌 {t}
              </span>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "0 24px 24px" }}>
          {/* Form phase */}
          {showForm && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontWeight: 700,
                  fontSize: 15,
                  color: DS.onSurface,
                  letterSpacing: "-0.02em",
                }}
              >
                Configure your run
              </div>

              {agent.inputs.map((inp) => (
                <div key={inp}>
                  <label
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: 10,
                      fontWeight: 700,
                      color: DS.onSurfaceVariant,
                      display: "block",
                      marginBottom: 6,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {inp}
                  </label>
                  <input
                    value={inputs[inp] ?? ""}
                    onChange={(e) => setInputs((prev) => ({ ...prev, [inp]: e.target.value }))}
                    placeholder={`Enter ${inp.toLowerCase()}...`}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      background: DS.surfaceContainerHighest,
                      border: "none",
                      borderBottom: `2px solid ${DS.outline}`,
                      borderRadius: "8px 8px 0 0",
                      fontFamily: "Inter, sans-serif",
                      fontSize: 14,
                      color: DS.onSurface,
                      outline: "none",
                      boxSizing: "border-box",
                      transition: "border-color 0.15s cubic-bezier(0.2,0,0,1)",
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderBottomColor = DS.primary; }}
                    onBlur={(e) => { e.currentTarget.style.borderBottomColor = DS.outline; }}
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={handleRun}
                style={{
                  marginTop: 8,
                  background: DS.primary,
                  color: DS.onPrimary,
                  border: "none",
                  borderRadius: 8,
                  padding: "13px 0",
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "opacity 0.15s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
              >
                ▶ Run Agent — ${agent.price.toFixed(2)}
              </button>
            </div>
          )}

          {/* Running phase */}
          {isRunning && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 20,
                alignItems: "center",
                padding: "16px 0",
              }}
            >
              <div
                style={{
                  fontFamily: "Manrope, sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  color: DS.primary,
                  letterSpacing: "-0.02em",
                }}
              >
                Running Agent...
              </div>

              <div
                style={{
                  width: "100%",
                  height: 4,
                  background: DS.surfaceContainerHigh,
                  borderRadius: 99,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    background: `linear-gradient(90deg, ${DS.primary}, ${DS.primaryFixed})`,
                    borderRadius: 99,
                    width: `${progress}%`,
                    transition: "width 0.3s ease",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
                {STEP_MESSAGES.map((msg, i) => (
                  <div
                    key={msg}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontFamily: "Inter, sans-serif",
                      fontSize: 13,
                      color:
                        i < stepIndex
                          ? DS.secondary
                          : i === stepIndex
                            ? DS.onSurface
                            : DS.outlineVariant,
                      transition: "color 0.3s",
                    }}
                  >
                    <span style={{ fontSize: 14 }}>
                      {i < stepIndex ? "✅" : i === stepIndex ? "⏳" : "○"}
                    </span>
                    {msg}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Done phase */}
          {isDone && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 22 }}>🎉</div>
                <div
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    color: DS.primary,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Done! Here's your output
                </div>
              </div>

              <pre
                style={{
                  background: DS.onSurface,
                  color: "#e2e8f0",
                  borderRadius: 8,
                  padding: 18,
                  fontSize: 12,
                  fontFamily: "'DM Mono', 'Courier New', monospace",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  margin: 0,
                  maxHeight: 260,
                  overflowY: "auto",
                }}
              >
                {output}
              </pre>

              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  onClick={handleRunAgain}
                  style={{
                    flex: 1,
                    background: DS.surfaceContainerHigh,
                    color: DS.onSurface,
                    border: "none",
                    borderRadius: 8,
                    padding: "11px 0",
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = DS.surfaceContainer; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = DS.surfaceContainerHigh; }}
                >
                  Run Again
                </button>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    background: DS.primary,
                    color: DS.onPrimary,
                    border: "none",
                    borderRadius: 8,
                    padding: "11px 0",
                    fontFamily: "Inter, sans-serif",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
                >
                  ⬇ Download Output
                </button>
              </div>
            </div>
          )}

          {/* Failed phase */}
          {isFailed && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 22 }}>❌</div>
                <div
                  style={{
                    fontFamily: "Manrope, sans-serif",
                    fontWeight: 700,
                    fontSize: 18,
                    color: DS.error,
                    letterSpacing: "-0.02em",
                  }}
                >
                  Run Failed
                </div>
              </div>

              <div
                style={{
                  background: DS.errorContainer,
                  color: DS.onErrorContainer,
                  borderRadius: 8,
                  padding: 16,
                  fontSize: 13,
                  fontFamily: "Inter, sans-serif",
                  lineHeight: 1.6,
                }}
              >
                {error ?? "An unknown error occurred. Please try again."}
              </div>

              <button
                type="button"
                onClick={handleRunAgain}
                style={{
                  background: DS.primary,
                  color: DS.onPrimary,
                  border: "none",
                  borderRadius: 8,
                  padding: "13px 0",
                  fontFamily: "Inter, sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "opacity 0.15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
