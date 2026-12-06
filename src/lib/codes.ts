function computeNextPrefixedCode(
  items: ReadonlyArray<{ code: string }>,
  prefix: string
): string {
  const pattern = new RegExp(`^${prefix}(\\d+)$`, "i");
  let maxNum = 0;
  for (const item of items) {
    const match = pattern.exec(item.code.trim());
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix.toUpperCase()}${maxNum + 1}`;
}

export function computeNextAlternativeCode(
  alternatives: ReadonlyArray<{ code: string }>
): string {
  return computeNextPrefixedCode(alternatives, "A");
}

export function computeNextRespondentCode(
  respondents: ReadonlyArray<{ code: string }>
): string {
  return computeNextPrefixedCode(respondents, "R");
}
