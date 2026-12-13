import { decodeHtml } from "./html";
import type { WooAttribute } from "./woo/types";

/** Split real WooCommerce entries, preserving punctuation within each entry. */
export function magicContentLines(html: string): string[] {
  return decodeHtml(html.replace(/<br\s*\/?\s*>|<\/(?:p|li|div|h[1-6])\s*>/gi, "\n").replace(/<[^>]*>/g, ""))
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Only standalone editorial headings delimit sections; ordinary prose remains intact. */
export function parseCableDescription(rawHtml: string) {
  const headings: Array<{ start: number; end: number; type: "ecu" | "brands" }> = [];
  const blocks = /<(p|h[1-6])\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
  for (const match of rawHtml.matchAll(blocks)) {
    const title = magicContentLines(match[2] ?? "").join(" ").replace(/:\s*$/, "").trim();
    const type = /^ECU compatibility$/i.test(title)
      ? "ecu"
      : /^(?:Main Compatible Brands?|Compatible Brands)$/i.test(title) ? "brands" : null;
    if (type) headings.push({ start: match.index, end: match.index + match[0].length, type });
  }
  const overviewHtml = headings.length ? rawHtml.slice(0, headings[0]!.start).trim() : rawHtml;
  let ecuList: string[] = [];
  let brandList: string[] = [];
  headings.forEach((heading, index) => {
    const items = magicContentLines(rawHtml.slice(heading.end, headings[index + 1]?.start ?? rawHtml.length));
    if (heading.type === "ecu") ecuList = [...ecuList, ...items];
    else brandList = [...brandList, ...items];
  });
  return { overviewHtml, ecuList, brandList };
}

export function magicAttributeItems(attributes: WooAttribute[], name: RegExp): string[] {
  return attributes.filter((attribute) => name.test(attribute.name.trim()))
    .flatMap((attribute) => attribute.options.flatMap(magicContentLines));
}