/** URL-safe slug: "Grounded RAG pipelines" → "grounded-rag-pipelines". */
export const slugify = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";

/**
 * Give each item a slug from its name, unique within the list: a second
 * "Chat app" becomes "chat-app-2". Order decides who keeps the plain slug, so
 * the list must be passed in a stable order (the API's).
 */
export const withSlugs = <T extends { name: string }>(items: T[]): (T & { slug: string })[] => {
  const used = new Map<string, number>();
  return items.map((item) => {
    const base = slugify(item.name);
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return { ...item, slug: n === 1 ? base : `${base}-${n}` };
  });
};
