import { describe, it as test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { getProductTabIds } from "./product-tabs";

describe("brand-specific product tabs", () => {
  test("Eculite uses Description and Images instead of Features, Specifications, and Coverage", () => {
    deepStrictEqual(getProductTabIds(" ECuLite ", { hasCoverage: true, hasDownloads: false }), ["description", "images"]);
  });
  test("Eculite retains attached downloads", () => {
    deepStrictEqual(getProductTabIds("Eculite", { hasDownloads: true }), ["description", "images", "downloads"]);
  });
  test("other brands retain their existing conditional tabs", () => {
    deepStrictEqual(getProductTabIds("Other Brand", { hasCoverage: true, hasDownloads: true }), ["features", "specs", "coverage", "downloads"]);
    deepStrictEqual(getProductTabIds(undefined), ["features", "specs"]);
    deepStrictEqual(getProductTabIds("Eculite accessories"), ["features", "specs"]);
  });
  test("Autovei uses its brand-specific tabs", () => {
    deepStrictEqual(getProductTabIds(" AUTOVEI ", { hasEcu: true, hasLicenses: true }), ["functions", "supportedEcu", "licensesKit"]);
  });
  test("Engine Dance shows Features, Functions and Compatible brands only when WordPress holds their data", () => {
    deepStrictEqual(getProductTabIds(" Engine Dance ", { hasFeatures: true, hasFunctions: true, hasCompatibleBrands: true }), ["features", "functions", "compatibleBrands"]);
    deepStrictEqual(getProductTabIds("Engine Dance", { hasFeatures: true }), ["features"]);
    deepStrictEqual(getProductTabIds("Engine Dance"), []);
    deepStrictEqual(getProductTabIds("Engine Dance", { hasFeatures: true, hasSpecs: true, hasDownloads: true }), ["features", "specs", "downloads"]);
  });
  test("Autovei omits unavailable attribute tabs and retains downloads", () => {
    deepStrictEqual(getProductTabIds("Autovei", { hasEcu: false, hasLicenses: false, hasDownloads: true }), ["functions", "downloads"]);
  });
});