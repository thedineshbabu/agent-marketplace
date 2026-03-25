import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../db.js";
import { executeRun } from "../llm/executor.js";

const router = Router();

const CreateRunBody = z.object({
  agentId: z.number().int().positive(),
  inputs: z.record(z.string(), z.string()),
});

interface AgentRow {
  id: number;
  name: string;
  inputs: string;
  llm_provider: string;
  model: string;
  system_prompt: string;
  user_prompt_template: string;
  max_output_tokens: number | null;
  temperature: number | null;
}

interface RunRow {
  id: string;
  agent_id: number;
  inputs: string;
  status: string;
  output: string | null;
  error: string | null;
  llm_provider: string | null;
  model: string | null;
  started_at: string;
  completed_at: string | null;
}

router.post("/", async (req: Request, res: Response) => {
  const parsed = CreateRunBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.flatten() });
    return;
  }

  const { agentId, inputs } = parsed.data;
  const db = getDb();

  const agent = db.prepare("SELECT * FROM agents WHERE id = ?").get(agentId) as AgentRow | undefined;
  if (!agent) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  const expectedInputs = JSON.parse(agent.inputs) as string[];
  const missingInputs = expectedInputs.filter((key) => !inputs[key]?.trim());
  if (missingInputs.length > 0) {
    res.status(400).json({ error: "Missing required inputs", missing: missingInputs });
    return;
  }

  const runId = uuidv4();
  db.prepare(
    "INSERT INTO runs (id, agent_id, inputs, status, llm_provider, model) VALUES (?, ?, ?, 'running', ?, ?)",
  ).run(runId, agentId, JSON.stringify(inputs), agent.llm_provider, agent.model);

  res.status(202).json({ runId, status: "running" });

  executeRun(runId, agent, inputs).catch((err: unknown) => {
    console.error(`[run:${runId}] Unhandled execution error:`, err);
  });
});

router.get("/:id", (req: Request, res: Response) => {
  const db = getDb();
  const row = db.prepare("SELECT * FROM runs WHERE id = ?").get(req.params.id) as RunRow | undefined;
  if (!row) {
    res.status(404).json({ error: "Run not found" });
    return;
  }

  res.json({
    runId: row.id,
    agentId: row.agent_id,
    status: row.status,
    output: row.output,
    error: row.error,
    llmProvider: row.llm_provider,
    model: row.model,
    startedAt: row.started_at,
    completedAt: row.completed_at,
  });
});

export default router;
