export type ProductTabId =
  | "features"
  | "specs"
  | "description"
  | "images"
  | "coverage"
  | "downloads"
  | "functions"
  | "supportedEcu"
  | "licensesKit"
  | "insideKit"
  | "ecuAndBrands"
  | "warranty"
  | "compatibleBrands";

interface TabOptions {
  hasCoverage?: boolean;
  hasDownloads?: boolean;
  hasEcu?: boolean;
  hasLicenses?: boolean;
  hasInsideKit?: boolean;
  hasCompatibleBrands?: boolean;
  hasFeatures?: boolean;
  hasFunctions?: boolean;
  hasSpecs?: boolean;
  hasDescription?: boolean;
  hasWarranty?: boolean;
  isCableOrAccessory?: boolean;
}

/** Determines tabs based on brand and available data */
export function getProductTabIds(brand: string | undefined, options: TabOptions = {}): ProductTabId[] {
  const normalizedBrand = brand?.trim().toLowerCase() ?? "";

  // 1. Eculite: Description + Images
  if (normalizedBrand === "eculite") {
    const tabs: ProductTabId[] = ["description", "images"];
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // 2. Autovei: Functions + Supported ECU + Licenses in the kit
  if (normalizedBrand === "autovei") {
    const tabs: ProductTabId[] = ["functions"];
    if (options.hasEcu !== false) tabs.push("supportedEcu");
    if (options.hasLicenses !== false) tabs.push("licensesKit");
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // 3. Magic Motorsport (handles "Magic Motor Sports" and "Magic Motorsport")
  if (/magic\s*motor\s*sports?/i.test(normalizedBrand)) {
    // Cables and adapters: Description + Compatible ECUs and brands, each only when WordPress holds its data
    if (options.isCableOrAccessory) {
      const tabs: ProductTabId[] = [];
      if (options.hasDescription) tabs.push("description");
      if (options.hasEcu || options.hasCompatibleBrands) tabs.push("ecuAndBrands");
      if (options.hasInsideKit) tabs.push("insideKit");
      if (options.hasDownloads) tabs.push("downloads");
      return tabs;
    }

    // Toolkits and programmers: Features + Description + Inside the kit + Specifications + Warranty & updates
    const tabs: ProductTabId[] = [];
    if (options.hasFeatures) tabs.push("features");
    if (options.hasDescription) tabs.push("description");
    if (options.hasInsideKit) tabs.push("insideKit");
    tabs.push("specs");
    if (options.hasWarranty) tabs.push("warranty");
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // Engine Dance: Features + Functions + Compatible brands, each only when WordPress holds its data
  if (/engine\s*dance/i.test(normalizedBrand)) {
    const tabs: ProductTabId[] = [];
    if (options.hasFeatures) tabs.push("features");
    if (options.hasFunctions) tabs.push("functions");
    if (options.hasCompatibleBrands) tabs.push("compatibleBrands");
    if (options.hasSpecs) tabs.push("specs");
    if (options.hasDownloads) tabs.push("downloads");
    return tabs;
  }

  // 4. Default for all other brands
  const tabs: ProductTabId[] = ["features", "specs"];
  if (options.hasCoverage) tabs.push("coverage");
  if (options.hasDownloads) tabs.push("downloads");
  return tabs;
}
