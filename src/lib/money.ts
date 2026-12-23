/**
 * Money helpers.
 * All prices in the database and server logic are integer minor units (paise for INR).
 * Never store or compute currency as floating point.
 */

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatPaise(paise: number): string {
  if (!Number.isInteger(paise)) {
    throw new Error(`Expected integer paise value, received ${paise}`);
  }
  return inrFormatter.format(paise / 100);
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function calculateLineTotalPaise(
  unitPricePaise: number,
  quantity: number
): number {
  if (!Number.isInteger(unitPricePaise) || unitPricePaise < 0) {
    throw new Error("Unit price must be a non-negative integer in paise.");
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive integer.");
  }
  return unitPricePaise * quantity;
}
