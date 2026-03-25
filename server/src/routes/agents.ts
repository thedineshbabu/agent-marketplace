import { Router, type Request, type Response } from "express";
import { getDb } from "../db.js";

const router = Router();

interface AgentRow {
  id: number;
  name: string;
  category: string;
  icon: string;
  rating: number;
  runs: number;
  price: number;
  time: string;
  tools: string;
  description: string;
  author: string;
  inputs: string;
  featured: number;
  llm_provider: string;
  model: string;
}

function toPublicAgent(row: AgentRow) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    icon: row.icon,
    rating: row.rating,
    runs: row.runs,
    price: row.price,
    time: row.time,
    tools: JSON.parse(row.tools) as string[],
    description: row.description,
    author: row.author,
    inputs: JSON.parse(row.inputs) as string[],
    featured: row.featured === 1,
    llmProvider: row.llm_provider,
    model: row.model,
  };
}

router.get("/", (req: Request, res: Response) => {
  const db = getDb();
  const { category, search, sort } = req.query;

  let sql = "SELECT * FROM agents WHERE 1=1";
  const params: unknown[] = [];

  if (category && category !== "All") {
    sql += " AND category = ?";
    params.push(category);
  }

  if (search && typeof search === "string" && search.trim()) {
    sql += " AND (name LIKE ? OR category LIKE ?)";
    const term = `%${search.trim()}%`;
    params.push(term, term);
  }

  if (sort === "rating") {
    sql += " ORDER BY rating DESC";
  } else if (sort === "price") {
    sql += " ORDER BY price ASC";
  } else {
    sql += " ORDER BY runs DESC";
  }

  const rows = db.prepare(sql).all(...params) as AgentRow[];
  res.json(rows.map(toPublicAgent));
});

router.get("/:id", (req: Request, res: Response) => {
  const db = getDb();
  const row = db.prepare("SELECT * FROM agents WHERE id = ?").get(Number(req.params.id)) as AgentRow | undefined;
  if (!row) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }
  res.json(toPublicAgent(row));
});

export default router;
