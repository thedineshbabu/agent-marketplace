export interface Agent {
  id: number;
  name: string;
  category: string;
  icon: string;
  rating: number;
  runs: number;
  price: number;
  time: string;
  tools: string[];
  description: string;
  author: string;
  inputs: string[];
  featured: boolean;
  llmProvider?: "google" | "openai";
  model?: string;
}

export type RunStatus = "queued" | "running" | "completed" | "failed";

export interface RunResult {
  runId: string;
  status: RunStatus;
  output?: string;
  error?: string;
  startedAt?: string;
  completedAt?: string;
}

export type SortKey = "runs" | "rating" | "price";

export interface CategoryColor {
  bg: string;
  text: string;
  dot: string;
}
