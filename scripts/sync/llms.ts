/** Parse linked and unlinked entries, retaining the hierarchy of each page. */
export function indexPages(text: string) {
  const parents: { indent: number; title: string }[] = [];
  const pages = [];
  for (const line of text.split(/\r?\n/)) {
    const entry = /^( *)- (.+)$/.exec(line);
    if (!entry) continue;
    const indent = entry[1]!.length;
    while (parents.length && parents.at(-1)!.indent >= indent) parents.pop();
    const link = /^\[(.+?)\]\((https:\/\/docs\.asaas\.com\/[^)]+\.md)\)/.exec(
      entry[2]!,
    );
    const title = link?.[1] ?? entry[2]!;
    if (link)
      pages.push({
        title,
        url: link[2]!,
        ancestors: parents.map((p) => p.title),
      });
    parents.push({ indent, title });
  }
  if (!pages.length) throw new Error("Empty documentation index");
  return pages;
}
