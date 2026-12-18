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

/** Attribute names the Magic Motorsport tabs read; everything else stays in Specifications. */
export const MAGIC_ATTRIBUTES = {
  features: /^(?:Key\s+)?Features?$/i,
  ecu: /^(?:ECU Compatibility|(?:Supported|Compatible) ECUs?|Compatibility)$/i,
  brands: /^(?:(?:Main\s+)?(?:Compatible|Supported)\s+Brands?|Compatible ECUs?\s*(?:&|and)\s*brands?)$/i,
  insideKit: /^(?:Inside(?:\s+(?:the|a))?\s+kit|Package contents?|Kit contents?)$/i,
  warranty: /^Warranty(?:\s*(?:&|and)\s*updates?)?$/i,
} as const;

export function magicAttributeItems(attributes: WooAttribute[], name: RegExp): string[] {
  return attributes.filter((attribute) => name.test(decodeHtml(attribute.name).trim()))
    .flatMap((attribute) => attribute.options.flatMap(magicContentLines));
}

/** What each Magic Motorsport tab holds for one product; an empty value means the tab is not shown. */
export function magicContent(product: { attributes: WooAttribute[]; description: string; short_description?: string }) {
  const parsed = parseCableDescription(product.description || product.short_description || "");
  const pick = (name: RegExp, fallback: string[] = []) => {
    const items = magicAttributeItems(product.attributes, name);
    return items.length ? items : fallback;
  };
  const hasText = decodeHtml(parsed.overviewHtml.replace(/<[^>]*>/g, "")).trim() || /<img\b[^>]*\bsrc\s*=/i.test(parsed.overviewHtml);
  return {
    descriptionHtml: hasText ? parsed.overviewHtml : "",
    features: pick(MAGIC_ATTRIBUTES.features),
    ecu: pick(MAGIC_ATTRIBUTES.ecu, parsed.ecuList),
    brands: pick(MAGIC_ATTRIBUTES.brands, parsed.brandList),
    insideKit: pick(MAGIC_ATTRIBUTES.insideKit),
    warranty: pick(MAGIC_ATTRIBUTES.warranty),
  };
}
