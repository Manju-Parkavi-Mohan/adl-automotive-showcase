import { describe, it } from "node:test";
import { deepStrictEqual } from "node:assert";
import { parseCatalogSearch } from "./catalog-search";

describe("products list filters kept in the address", () => {
  it("keeps every chosen filter, the sort order and the page", () => {
    deepStrictEqual(
      parseCatalogSearch({ search: "flex", category: "17,19", brand: "25", price: "0-500", inStock: true, onSale: true, sort: "price-asc", page: 3 }),
      { search: "flex", category: "17,19", brand: "25", price: "0-500", inStock: true, onSale: true, sort: "price-asc", page: 3 },
    );
  });
  it("accepts ids typed as plain numbers", () => {
    deepStrictEqual(parseCatalogSearch({ category: 17, brand: 25 }), { category: "17", brand: "25" });
  });
  it("drops empty, default and invalid values so /products is the full list", () => {
    deepStrictEqual(parseCatalogSearch({ search: " ", brand: "", inStock: false, onSale: "yes", sort: "featured", page: 1 }), {});
    deepStrictEqual(parseCatalogSearch({ page: -2 }), {});
    deepStrictEqual(parseCatalogSearch({ page: "2", other: "x" }), {});
  });
});
