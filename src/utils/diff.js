/**
 * Computes a word-by-word diff between an original string and a current string
 * using a standard dynamic-programming Longest Common Subsequence (LCS) algorithm.
 *
 * @param {string} original
 * @param {string} current
 * @returns {Array<{type: 'added' | 'removed' | 'common', value: string}>}
 */
export const getWordDiff = (original, current) => {
  if (!original) return [{ type: "added", value: current || "" }];
  if (!current) return [{ type: "removed", value: original || "" }];

  const origWords = original.trim().split(/\s+/);
  const currWords = current.trim().split(/\s+/);

  const n = origWords.length;
  const m = currWords.length;

  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const w1 = origWords[i - 1]
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      const w2 = currWords[j - 1]
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      if (w1 === w2) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const diff = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const w1 = origWords[i - 1]
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      const w2 = currWords[j - 1]
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      if (w1 === w2) {
        diff.unshift({ type: "common", value: currWords[j - 1] });
        i--;
        j--;
        continue;
      }
    }

    if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({ type: "added", value: currWords[j - 1] });
      j--;
    } else {
      diff.unshift({ type: "removed", value: origWords[i - 1] });
      i--;
    }
  }

  return diff;
};
