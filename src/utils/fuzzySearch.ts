export interface SearchableTool {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  category: string;
  keywords: string[];
  status: 'live' | 'planned';
}

function fuzzyScoreString(query: string, target: string): number {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  if (!q) return 1;
  if (t === q) return 100;
  if (t.startsWith(q)) return 85;
  if (t.includes(q)) return 70;

  // Subsequence fuzzy score
  let qi = 0;
  let consecutive = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      score += 4 + consecutive * 2;
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? Math.min(60, score) : 0;
}

export function filterToolsFuzzy<T extends SearchableTool>(tools: T[], query: string): T[] {
  const trimmed = query.trim();
  if (!trimmed) return tools;

  const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);

  const scored: Array<{ tool: T; score: number }> = [];

  for (const tool of tools) {
    let totalScore = 0;
    let allTokensMatched = true;

    for (const token of tokens) {
      const nameScore = fuzzyScoreString(token, tool.name) * 2;
      const catScore = fuzzyScoreString(token, tool.category) * 1.2;
      const descScore = fuzzyScoreString(token, tool.shortDesc);
      const kwScore = Math.max(0, ...tool.keywords.map((k) => fuzzyScoreString(token, k) * 1.5));

      const best = Math.max(nameScore, catScore, descScore, kwScore);
      if (best === 0) {
        allTokensMatched = false;
        break;
      }
      totalScore += best;
    }

    if (allTokensMatched) {
      const liveBoost = tool.status === 'live' ? 25 : 0;
      scored.push({ tool, score: totalScore + liveBoost });
    }
  }

  return scored.sort((a, b) => b.score - a.score).map((item) => item.tool);
}
