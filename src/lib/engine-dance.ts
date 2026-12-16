import { decodeHtml } from "./html";
import type { WooAttribute } from "./woo/types";

/** Attribute names the Engine Dance tabs read; everything else stays in Specifications. */
export const ENGINE_DANCE_ATTRIBUTES = {
  features: /^Features?$/i,
  functions: /^Functions?$/i,
  compatibleBrands: /^(?:Main\s+)?(?:Compatible|Supported)\s+Brands?$/i,
} as const;

export type EngineDanceEntry = { kind: "image"; src: string } | { kind: "text"; text: string };

const IMAGE_URL = /^https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif|svg|avif)(?:\?[^\s"'<>]*)?$/i;

/** One entry per line of the attribute value: image links become images, any other line stays text. */
export function engineDanceEntries(attributes: WooAttribute[], name: RegExp): EngineDanceEntry[] {
  return attributes
    .filter((attribute) => name.test(attribute.name.trim()))
    .flatMap((attribute) => attribute.options)
    .flatMap((option) =>
      decodeHtml(
        option
          .replace(/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi, "\n$1\n")
          .replace(/<br\s*\/?\s*>|<\/(?:p|li|div|h[1-6])\s*>/gi, "\n")
          .replace(/<[^>]*>/g, ""),
      ).split(/\r?\n/),
    )
    .flatMap((line): EngineDanceEntry[] => {
      const text = line.trim().replace(/^[•·]\s*/, "");
      if (!text) return [];
      const tokens = text.split(/[\s,]+/).filter(Boolean);
      if (tokens.length > 0 && tokens.every((token) => IMAGE_URL.test(token))) {
        return tokens.map((src) => ({ kind: "image", src }));
      }
      return [{ kind: "text", text }];
    });
}

/** What each Engine Dance tab holds for one product; an empty result means the tab is not shown. */
export function engineDanceContent(product: { attributes: WooAttribute[]; description: string }) {
  const consumed = Object.values(ENGINE_DANCE_ATTRIBUTES);
  return {
    features: engineDanceEntries(product.attributes, ENGINE_DANCE_ATTRIBUTES.features),
    functions: engineDanceEntries(product.attributes, ENGINE_DANCE_ATTRIBUTES.functions),
    compatibleBrands: engineDanceEntries(product.attributes, ENGINE_DANCE_ATTRIBUTES.compatibleBrands),
    descriptionHtml: product.description.replace(/<[^>]*>|&nbsp;/g, "").trim() ? product.description : "",
    hasSpecs: product.attributes.some((attribute) => {
      const name = attribute.name.trim();
      if (!name || name.toLowerCase() === "coverage" || consumed.some((pattern) => pattern.test(name))) return false;
      return attribute.options.some((option) => option.trim());
    }),
  };
}
