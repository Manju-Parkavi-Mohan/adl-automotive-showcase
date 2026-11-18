import { describe, it as test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { getProductTabIds } from "./product-tabs";

describe("brand-specific product tabs", () => {
  test("Eculite uses Description and Images instead of Features, Specifications, and Coverage", () => {
    deepStrictEqual(getProductTabIds(" ECuLite ", true, false), ["description", "images"]);
  });
  test("Eculite retains attached downloads", () => {
    deepStrictEqual(getProductTabIds("Eculite", false, true), ["description", "images", "downloads"]);
  });
  test("other brands retain their existing conditional tabs", () => {
    deepStrictEqual(getProductTabIds("Engine Dance", true, true), ["features", "specs", "coverage", "downloads"]);
    deepStrictEqual(getProductTabIds(undefined, false, false), ["features", "specs"]);
    deepStrictEqual(getProductTabIds("Eculite accessories", false, false), ["features", "specs"]);
  });
});