import { describe, it } from "node:test";
import { deepStrictEqual } from "node:assert";
import { magicAttributeItems, parseCableDescription } from "./magic-motorsport";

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
});