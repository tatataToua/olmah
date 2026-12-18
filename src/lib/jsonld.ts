// Serialize structured data for a <script type="application/ld+json"> block.
// JSON.stringify does not escape '<', so a value containing '</script>' could end the
// block early and start HTML. Escaping '<', '>' and '&' as \u escapes keeps the JSON
// identical to parsers while making it inert as HTML. U+2028/2029 are escaped too.
export function jsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
