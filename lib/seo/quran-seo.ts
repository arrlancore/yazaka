// Common alternative spellings people search for, keyed by surah number.
export const surahAliases: Record<number, string[]> = {
  1: ["Al Fatihah", "Alfatihah"],
  74: ["Al Mudatsir", "Al Muddatsir", "Al Mudassir"],
  93: ["Ad Dhuha", "Ad Duha", "Duhaa"],
  102: ["At Takatsur", "At Takasur", "Al Takasur"],
  104: ["Al Humazah", "Humazah"],
};

export function aliasText(n: number) {
  const a = surahAliases[n];
  return a?.length ? ` (${a.join(", ")})` : "";
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

export function truncateAtWord(text: string, max: number) {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max).replace(/\s+\S*$/, "").replace(/[\s,;:.\-]+$/, "");
  return `${cut}…`;
}
