// Display helpers for AI-generated meal text. The text may be Chinese or English
// regardless of the current UI language (a plan keeps the language it was made in),
// so these look at the content, not at the locale.

/**
 * Split a meal title into the main dish and the rest:
 *   "番茄牛腩配米饭和蒜蓉西兰花" → { main: "番茄牛腩", rest: "配米饭和蒜蓉西兰花" }
 *   "Tomato Beef Brisket with Rice and Broccoli" → { main: "Tomato Beef Brisket", rest: "with Rice and Broccoli" }
 */
export function splitMealTitle(title: string): { main: string; rest: string | null } {
  const text = title.trim();

  // English: split on " with " (not " and " — it appears inside dish names)
  const en = text.match(/^(.{3,}?)\s+(with)\s+(.+)$/i);
  if (en) return { main: en[1], rest: `${en[2]} ${en[3]}` };

  // Chinese: 搭配 / 配 / + first; 和 only as a fallback because it also appears
  // inside names (和风, 什锦和菜). Require a few characters before the separator.
  const separators: Array<{ sep: string; minIndex: number }> = [
    { sep: "搭配", minIndex: 2 },
    { sep: "配", minIndex: 2 },
    { sep: "+", minIndex: 2 },
    { sep: "＋", minIndex: 2 },
    { sep: "和", minIndex: 3 },
  ];
  for (const { sep, minIndex } of separators) {
    const index = text.indexOf(sep);
    if (index >= minIndex && index + sep.length < text.length) {
      const rest = text.slice(index + sep.length).trim();
      const joiner = sep === "+" || sep === "＋" ? "配" : sep;
      return { main: text.slice(0, index).trim(), rest: `${joiner}${rest}` };
    }
  }

  return { main: text, rest: null };
}

/** "300" + "克" → "300克"; "300" + "g" → "300 g"; "适量" + "" → "适量" */
export function formatAmount(amount: string | number | undefined, unit: string | undefined): string {
  const a = amount == null ? "" : String(amount).trim();
  const u = (unit ?? "").trim();
  if (!u) return a;
  if (!a) return u;
  return /^[A-Za-z]/.test(u) ? `${a} ${u}` : `${a}${u}`;
}
