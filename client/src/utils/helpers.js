/** Compute completion percentage */
export const getPct = (achieved, total) =>
  total > 0 ? Math.round((achieved / total) * 100) : 0;

/** Map percentage to tier name */
export const getTier = (pct) => {
  if (pct === 100) return "perfect";
  if (pct >= 70)  return "high";
  if (pct >= 30)  return "mid";
  return "low";
};

/** Map tier to display label */
export const TIER_LABELS = {
  perfect: "100%",
  high:    "HAUT",
  mid:     "MOYEN",
  low:     "BAS",
};

/** Split games array into chunks for batch requests */
export const chunk = (arr, size) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
};

/** Format large numbers */
export const fmt = (n) => n?.toLocaleString("fr-FR") ?? "0";
