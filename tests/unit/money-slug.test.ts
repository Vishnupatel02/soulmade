import { describe, it, expect } from "vitest";
import {
  formatPaise,
  rupeesToPaise,
  calculateLineTotalPaise,
} from "../../src/lib/money";
import { slugify } from "../../src/lib/slug";

describe("money helpers", () => {
  it("converts rupees to integer paise", () => {
    expect(rupeesToPaise(499)).toBe(49900);
    expect(rupeesToPaise(19.99)).toBe(1999);
  });

  it("formats INR paise cleanly", () => {
    expect(formatPaise(0)).toBe("₹0");
    expect(formatPaise(49900)).toBe("₹499");
    expect(formatPaise(125050)).toBe("₹1,250.5");
  });

  it("calculates line totals safely", () => {
    expect(calculateLineTotalPaise(25000, 3)).toBe(75000);
  });

  it("rejects non-integer or invalid values", () => {
    expect(() => formatPaise(12.5)).toThrow();
    expect(() => calculateLineTotalPaise(-100, 1)).toThrow();
    expect(() => calculateLineTotalPaise(100, 0)).toThrow();
  });
});

describe("slugify", () => {
  it("creates clean URL slugs", () => {
    expect(slugify("Flower Bouquets")).toBe("flower-bouquets");
    expect(slugify("Chains & Accessories!")).toBe("chains-accessories");
    expect(slugify("  Rose's Tote Bag  ")).toBe("roses-tote-bag");
  });
});
