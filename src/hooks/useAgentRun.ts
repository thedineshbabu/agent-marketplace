import { useState, useCallback, useRef, useEffect } from "react";
import { createRun, fetchRun } from "../api/client";
import type { RunStatus } from "../types/agent";

const POLL_INTERVAL_MS = 1500;

interface UseAgentRunState {
  status: RunStatus | "idle" | "submitting";
  output: string | null;
  error: string | null;
  runId: string | null;
}

export function useAgentRun() {
  const [state, setState] = useState<UseAgentRunState>({
    status: "idle",
    output: null,
    error: null,
    runId: null,
  });

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const submitRun = useCallback(
    async (agentId: number, inputs: Record<string, string>) => {
      stopPolling();
      setState({ status: "submitting", output: null, error: null, runId: null });

      try {
        const { runId } = await createRun(agentId, inputs);
        setState({ status: "running", output: null, error: null, runId });

        pollingRef.current = setInterval(async () => {
          try {
            const run = await fetchRun(runId);
            if (run.status === "completed" || run.status === "failed") {
              stopPolling();
              setState({
                status: run.status,
                output: run.output ?? null,
                error: run.error ?? null,
                runId,
              });
            }
          } catch {
            stopPolling();
            setState((prev) => ({
              ...prev,
              status: "failed",
              error: "Failed to check run status. Please try again.",
            }));
          }
        }, POLL_INTERVAL_MS);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to start run";
        setState({ status: "failed", output: null, error: message, runId: null });
      }
    },
    [stopPolling],
  );

  const reset = useCallback(() => {
    stopPolling();
    setState({ status: "idle", output: null, error: null, runId: null });
  }, [stopPolling]);

  useEffect(() => stopPolling, [stopPolling]);

  return { ...state, submitRun, reset };
}
