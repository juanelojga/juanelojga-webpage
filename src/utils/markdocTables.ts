/**
 * Keystatic's Markdoc editor saves tables as a Markdoc tag, not as a Markdown table:
 *
 *   {% table %}
 *   - Header A
 *   - Header B
 *   ---
 *   - Cell A1
 *   - Cell B1
 *   {% /table %}
 *
 * Astro's Markdown processor (Sätteri) shows that as raw text. The mdast plugin below finds the
 * tag in the post and splices in the same table as GFM pipe-table Markdown, so it renders as a
 * normal <table>. The first row becomes the header row, as in Keystatic's editor.
 */
const OPEN = /^\{%\s*table\b[^%]*%\}\s*$/;
const CLOSE = /^\{%\s*\/table\s*%\}\s*$/;
const ROW_BREAK = /^-{3,}\s*$/;
const ITEM = /^[-*]\s?(.*)$/;

/** Splits the source between the open and close tags into rows of cell text. */
export function parseMarkdocTable(body: string): string[][] {
  const rows: string[][] = [[]];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (ROW_BREAK.test(line)) {
      rows.push([]);
      continue;
    }
    const row = rows[rows.length - 1];
    const item = ITEM.exec(line);
    if (item) {
      row.push(item[1].trim());
    } else if (line.trim() && row.length > 0) {
      // Indented continuation of the previous cell.
      row[row.length - 1] = `${row[row.length - 1]} ${line.trim()}`.trim();
    }
  }
  return rows.filter(row => row.length > 0);
}

/** Turns rows of cell text into a GFM pipe table; the first row is the header. */
export function toGfmTable(rows: string[][]): string {
  const columns = Math.max(...rows.map(row => row.length));
  const line = (row: string[]) =>
    `| ${Array.from({ length: columns }, (_, c) => (row[c] ?? '').replace(/\|/g, '\\|')).join(' | ')} |`;
  const [header, ...body] = rows;
  return [line(header), `|${' --- |'.repeat(columns)}`, ...body.map(line)].join('\n');
}

/** Replaces every Markdoc table tag in a Markdown string with a GFM table. */
export function convertMarkdocTables(markdown: string): string {
  return markdown.replace(
    /^\{%\s*table\b[^%]*%\}[ \t]*\r?\n([\s\S]*?)^\{%\s*\/table\s*%\}[ \t]*$/gm,
    (match, body: string) => {
      const rows = parseMarkdocTable(body);
      return rows.length > 0 ? toGfmTable(rows) : match;
    }
  );
}

const firstLine = (text: string) => text.split(/\r?\n/)[0] ?? '';
const lastLine = (text: string) => text.trimEnd().split(/\r?\n/).pop() ?? '';

/** Sätteri mdast plugin: pass it in `satteri({ mdastPlugins: [markdocTables] })`. */
export const markdocTables = {
  name: 'markdoc-tables',
  options: { position: true },
  before(root: any, ctx: any) {
    if (!ctx.source.includes('{%')) return;
    const children = root.children;
    const slice = (node: any) =>
      ctx.source.slice(node.position?.start?.offset ?? 0, node.position?.end?.offset ?? 0);

    for (let i = 0; i < children.length; i++) {
      if (!OPEN.test(firstLine(slice(children[i])))) continue;
      let end = -1;
      for (let j = i; j < children.length; j++) {
        if (CLOSE.test(lastLine(slice(children[j])))) {
          end = j;
          break;
        }
      }
      if (end === -1) continue;

      const from = children[i].position!.start.offset!;
      const to = children[end].position!.end.offset!;
      const converted = convertMarkdocTables(ctx.source.slice(from, to));

      ctx.replaceNode(children[i], { raw: converted, mdxExpressions: false });
      for (let k = i + 1; k <= end; k++) ctx.removeNode(children[k]);
      i = end;
    }
  },
};
