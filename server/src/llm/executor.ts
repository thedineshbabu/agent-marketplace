import { getDb } from "../db.js";
import { invokeLlm } from "./factory.js";

interface AgentConfig {
  id: number;
  name: string;
  llm_provider: string;
  model: string;
  system_prompt: string;
  user_prompt_template: string;
  max_output_tokens: number | null;
  temperature: number | null;
}

function renderTemplate(template: string, inputs: Record<string, string>): string {
  return template.replace(/\{\{(.+?)\}\}/g, (_, key: string) => inputs[key.trim()] ?? "");
}

export async function executeRun(
  runId: string,
  agent: AgentConfig,
  inputs: Record<string, string>,
): Promise<void> {
  const db = getDb();

  try {
    const userMessage = renderTemplate(agent.user_prompt_template, inputs);

    const output = await invokeLlm({
      provider: agent.llm_provider as "google" | "openai",
      model: agent.model,
      systemPrompt: agent.system_prompt,
      userMessage,
      maxOutputTokens: agent.max_output_tokens ?? undefined,
      temperature: agent.temperature ?? undefined,
    });

    db.prepare(
      "UPDATE runs SET status = 'completed', output = ?, completed_at = datetime('now') WHERE id = ?",
    ).run(output, runId);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    const safeError = message.length > 500 ? message.slice(0, 500) + "..." : message;
    console.error(`[run:${runId}] LLM execution failed:`, safeError);

    db.prepare(
      "UPDATE runs SET status = 'failed', error = ?, completed_at = datetime('now') WHERE id = ?",
    ).run(safeError, runId);
  }
}
