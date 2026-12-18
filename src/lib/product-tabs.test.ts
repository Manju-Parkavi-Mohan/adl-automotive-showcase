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
  test("Magic Motorsport toolkits show Features, Description, Inside the kit, Specifications, Warranty & updates", () => {
    deepStrictEqual(
      getProductTabIds("Magic Motor Sports", { hasFeatures: true, hasDescription: true, hasInsideKit: true, hasWarranty: true }),
      ["features", "description", "insideKit", "specs", "warranty"],
    );
    deepStrictEqual(getProductTabIds("Magic Motorsport", { hasDescription: true, hasDownloads: true }), ["description", "specs", "downloads"]);
  });
  test("Magic Motorsport cables show Description and one merged Compatible ECUs and brands tab", () => {
    deepStrictEqual(
      getProductTabIds("Magic Motor Sports", { isCableOrAccessory: true, hasDescription: true, hasEcu: true, hasCompatibleBrands: true }),
      ["description", "ecuAndBrands"],
    );
    deepStrictEqual(getProductTabIds("Magic Motor Sports", { isCableOrAccessory: true, hasDescription: true, hasCompatibleBrands: true }), ["description", "ecuAndBrands"]);
    deepStrictEqual(getProductTabIds("Magic Motor Sports", { isCableOrAccessory: true, hasDescription: true }), ["description"]);
    deepStrictEqual(getProductTabIds("Magic Motor Sports", { isCableOrAccessory: true, hasInsideKit: true }), ["insideKit"]);
  });
});
