/** Lower-cases and collapses whitespace so a quote can be matched against resume text. */
export function norm(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** True when `quote` appears word for word in `text` (ignoring case and spacing). */
export function isQuoted(text: string, quote: string) {
  const q = norm(quote);
  return q.length >= 12 && norm(text).includes(q);
}
