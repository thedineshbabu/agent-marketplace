import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "..", "data", "marketplace.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS agents (
      id              INTEGER PRIMARY KEY,
      name            TEXT    NOT NULL,
      category        TEXT    NOT NULL,
      icon            TEXT    NOT NULL DEFAULT '',
      rating          REAL    NOT NULL DEFAULT 0,
      runs            INTEGER NOT NULL DEFAULT 0,
      price           REAL    NOT NULL DEFAULT 0,
      time            TEXT    NOT NULL DEFAULT '',
      tools           TEXT    NOT NULL DEFAULT '[]',
      description     TEXT    NOT NULL DEFAULT '',
      author          TEXT    NOT NULL DEFAULT '',
      inputs          TEXT    NOT NULL DEFAULT '[]',
      featured        INTEGER NOT NULL DEFAULT 0,
      llm_provider    TEXT    NOT NULL DEFAULT 'google',
      model           TEXT    NOT NULL DEFAULT 'gemini-1.5-pro',
      system_prompt   TEXT    NOT NULL DEFAULT '',
      user_prompt_template TEXT NOT NULL DEFAULT '',
      max_output_tokens INTEGER,
      temperature     REAL
    );

    CREATE TABLE IF NOT EXISTS runs (
      id              TEXT    PRIMARY KEY,
      agent_id        INTEGER NOT NULL REFERENCES agents(id),
      inputs          TEXT    NOT NULL DEFAULT '{}',
      status          TEXT    NOT NULL DEFAULT 'queued',
      output          TEXT,
      error           TEXT,
      llm_provider    TEXT,
      model           TEXT,
      started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
      completed_at    TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_runs_agent_id ON runs(agent_id);
    CREATE INDEX IF NOT EXISTS idx_runs_status ON runs(status);
  `);
}
