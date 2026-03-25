import { describe, it, expect } from "vitest";
import { filterAgents } from "./filterAgents";
import type { Agent } from "../types/agent";

const agents: Agent[] = [
  { id: 1, name: "Alpha Agent", category: "Sales", icon: "A", rating: 4.5, runs: 100, price: 0.10, time: "~10s", tools: [], description: "", author: "a", inputs: [], featured: false },
  { id: 2, name: "Beta Bot", category: "Marketing", icon: "B", rating: 4.9, runs: 500, price: 0.50, time: "~20s", tools: [], description: "", author: "b", inputs: [], featured: true },
  { id: 3, name: "Gamma Guru", category: "Sales", icon: "G", rating: 4.0, runs: 200, price: 0.05, time: "~5s", tools: [], description: "", author: "g", inputs: [], featured: false },
];

describe("filterAgents", () => {
  it("returns all agents when category is All and no search", () => {
    const result = filterAgents(agents, "All", "", "runs");
    expect(result).toHaveLength(3);
  });

  it("filters by category", () => {
    const result = filterAgents(agents, "Sales", "", "runs");
    expect(result).toHaveLength(2);
    expect(result.every((a) => a.category === "Sales")).toBe(true);
  });

  it("filters by name search (case-insensitive)", () => {
    const result = filterAgents(agents, "All", "beta", "runs");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Beta Bot");
  });

  it("filters by category name in search", () => {
    const result = filterAgents(agents, "All", "marketing", "runs");
    expect(result).toHaveLength(1);
    expect(result[0].category).toBe("Marketing");
  });

  it("sorts by runs descending", () => {
    const result = filterAgents(agents, "All", "", "runs");
    expect(result.map((a) => a.runs)).toEqual([500, 200, 100]);
  });

  it("sorts by rating descending", () => {
    const result = filterAgents(agents, "All", "", "rating");
    expect(result.map((a) => a.rating)).toEqual([4.9, 4.5, 4.0]);
  });

  it("sorts by price ascending", () => {
    const result = filterAgents(agents, "All", "", "price");
    expect(result.map((a) => a.price)).toEqual([0.05, 0.10, 0.50]);
  });

  it("combines category filter and search", () => {
    const result = filterAgents(agents, "Sales", "alpha", "runs");
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Alpha Agent");
  });

  it("returns empty for no matches", () => {
    const result = filterAgents(agents, "All", "nonexistent", "runs");
    expect(result).toHaveLength(0);
  });
});
