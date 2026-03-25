import type { Agent, RunResult } from "../types/agent";

const API_URL = import.meta.env.VITE_API_URL ?? "";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function fetchAgents(params?: {
  category?: string;
  search?: string;
  sort?: string;
}): Promise<Agent[]> {
  const url = new URL(`${API_URL}/api/agents`);
  if (params?.category && params.category !== "All") url.searchParams.set("category", params.category);
  if (params?.search) url.searchParams.set("search", params.search);
  if (params?.sort) url.searchParams.set("sort", params.sort);
  return fetchJson<Agent[]>(url.toString());
}

export function createRun(agentId: number, inputs: Record<string, string>): Promise<{ runId: string; status: string }> {
  return fetchJson(`${API_URL}/api/runs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agentId, inputs }),
  });
}

export function fetchRun(runId: string): Promise<RunResult> {
  return fetchJson<RunResult>(`${API_URL}/api/runs/${runId}`);
}
