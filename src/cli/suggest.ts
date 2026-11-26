/**
 * Close-name suggestions for mistyped commands.
 *
 * The parser uses this to answer `Unknown subcommand for "customers": "lsit"`
 * with `Did you mean "list"?`, which turns a dead end into a correction. The
 * distance is the classic Levenshtein metric: insertions, removals and
 * substitutions cost one each.
 */

/** Levenshtein distance between two words. */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = previous[0]!;
    previous[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const above = previous[j]!;
      previous[j] = Math.min(previous[j]! + 1, previous[j - 1]! + 1, diagonal + cost);
      diagonal = above;
    }
  }
  return previous[b.length]!;
}

/** Picks the closest candidate when it is close enough to be a typo. */
export function closest(word: string, candidates: readonly string[]): string | undefined {
  const limit = word.length >= 4 ? 2 : 1;
  let best: string | undefined;
  let distance = limit + 1;
  for (const candidate of candidates) {
    const value = editDistance(word.toLowerCase(), candidate.toLowerCase());
    if (value < distance) {
      distance = value;
      best = candidate;
    }
  }
  return distance <= limit ? best : undefined;
}
