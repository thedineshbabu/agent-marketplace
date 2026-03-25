import type { Agent, SortKey } from "../types/agent";

export function filterAgents(
  agents: Agent[],
  category: string,
  search: string,
  sortBy: SortKey,
): Agent[] {
  const lowerSearch = search.toLowerCase();
  return agents
    .filter((a) => category === "All" || a.category === category)
    .filter(
      (a) =>
        a.name.toLowerCase().includes(lowerSearch) ||
        a.category.toLowerCase().includes(lowerSearch),
    )
    .sort((a, b) =>
      sortBy === "runs"
        ? b.runs - a.runs
        : sortBy === "rating"
          ? b.rating - a.rating
          : a.price - b.price,
    );
}
