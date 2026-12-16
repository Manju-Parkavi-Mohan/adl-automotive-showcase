import { describe, it as test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { engineDanceContent, engineDanceEntries, ENGINE_DANCE_ATTRIBUTES } from "./engine-dance";

const attr = (name: string, ...options: string[]) => ({ id: 0, name, options });

describe("Engine Dance tab content comes only from WordPress attributes", () => {
  test("Features lines become one bullet each", () => {
    deepStrictEqual(
      engineDanceEntries([attr("Features", "Supports 98%+ Chinese vehicle brands\n\nCovers European, Japanese and US vehicle brands")], ENGINE_DANCE_ATTRIBUTES.features),
      [
        { kind: "text", text: "Supports 98%+ Chinese vehicle brands" },
        { kind: "text", text: "Covers European, Japanese and US vehicle brands" },
      ],
    );
  });
  test("image links in Functions and Compatible Brands become images", () => {
    deepStrictEqual(
      engineDanceEntries([attr("Functions", "https://api.example.com/a.png\nhttps://api.example.com/b.JPG?v=2")], ENGINE_DANCE_ATTRIBUTES.functions),
      [
        { kind: "image", src: "https://api.example.com/a.png" },
        { kind: "image", src: "https://api.example.com/b.JPG?v=2" },
      ],
    );
    deepStrictEqual(
      engineDanceEntries([attr("Compatible Brand", "https://api.example.com/brands.webp", "FAW")], ENGINE_DANCE_ATTRIBUTES.compatibleBrands),
      [
        { kind: "image", src: "https://api.example.com/brands.webp" },
        { kind: "text", text: "FAW" },
      ],
    );
  });
  test("a product without the attributes gets no content and no built-in lists", () => {
    const content = engineDanceContent({ attributes: [], description: "<p>&nbsp;</p>" });
    deepStrictEqual(content.features, []);
    deepStrictEqual(content.functions, []);
    deepStrictEqual(content.compatibleBrands, []);
    strictEqual(content.descriptionHtml, "");
    strictEqual(content.hasSpecs, false);
  });
  test("other attributes count as specifications, the three tab attributes do not", () => {
    strictEqual(engineDanceContent({ attributes: [attr("Features", "A"), attr("Functions", "B")], description: "" }).hasSpecs, false);
    strictEqual(engineDanceContent({ attributes: [attr("Host-Powered", "DC24-28V")], description: "" }).hasSpecs, true);
  });
});
