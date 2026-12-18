import { describe, it } from "node:test";
import { deepStrictEqual } from "node:assert";
import { magicAttributeItems, magicContent, parseCableDescription } from "./magic-motorsport";

describe("Magic Motorsport content sections", () => {
  it("splits the cable headings and retains the overview HTML", () => {
    deepStrictEqual(parseCableDescription('<p>Connect the <strong>Flex programmer</strong>.</p><p><strong>ECU compatibility:</strong></p><p>Mercedes MCM2</p><p>DAF ETC3</p><p><strong>Main Compatible Brand:<br /></strong></p><p>Mercedes Truck<br />DAF Trucks</p>'), {
      overviewHtml: '<p>Connect the <strong>Flex programmer</strong>.</p>',
      ecuList: ["Mercedes MCM2", "DAF ETC3"],
      brandList: ["Mercedes Truck", "DAF Trucks"],
    });
  });
  it("preserves descriptions without recognized standalone headings", () => {
    const overviewHtml = '<div class="mm-flex-advanced__intro"><p>ECU compatibility: see the manual.</p></div>';
    deepStrictEqual(parseCableDescription(overviewHtml), { overviewHtml, ecuList: [], brandList: [] });
  });
  it("supports either heading order and decodes entries", () => {
    deepStrictEqual(parseCableDescription('<h3>Compatible Brands</h3><p>Trucks &amp; Buses</p><h3>ECU compatibility</h3><ul><li>MCM2</li></ul>'), {
      overviewHtml: "", ecuList: ["MCM2"], brandList: ["Trucks & Buses"],
    });
  });
  it("reads only actual package contents and never invents missing items", () => {
    deepStrictEqual(magicAttributeItems([], /^Inside the kit$/i), []);
    deepStrictEqual(magicAttributeItems([
      { id: 0, name: "Inside the kit", options: ["1x Base Module\n1x OBD Cable"] },
      { id: 0, name: "License kit", options: ["Not package contents"] },
    ], /^Inside the kit$/i), ["1x Base Module", "1x OBD Cable"]);
  });
  it("fills each tab only from WordPress data and leaves the rest empty", () => {
    deepStrictEqual(magicContent({ description: "<p>&nbsp;</p>", attributes: [] }), {
      descriptionHtml: "", features: [], ecu: [], brands: [], insideKit: [], warranty: [],
    });
    deepStrictEqual(magicContent({
      description: "<p>Flex kit.</p>",
      attributes: [
        { id: 0, name: "Features", options: ["Fast\nSafe"] },
        { id: 0, name: "Inside Kit", options: ["FLX2.75"] },
        { id: 0, name: "Warranty &amp; updates", options: ["2 years warranty"] },
        { id: 0, name: "Compatible brand", options: ["Dodge"] },
      ],
    }), {
      descriptionHtml: "<p>Flex kit.</p>", features: ["Fast", "Safe"], ecu: [], brands: ["Dodge"], insideKit: ["FLX2.75"], warranty: ["2 years warranty"],
    });
  });
  it("prefers attributes over lists typed into the description", () => {
    const content = magicContent({
      description: "<p>Cable.</p><p>ECU compatibility:</p><p>MCM2</p>",
      attributes: [{ id: 0, name: "ECU Compatibility", options: ["CM2250"] }],
    });
    deepStrictEqual([content.descriptionHtml, content.ecu], ["<p>Cable.</p>", ["CM2250"]]);
  });
});
