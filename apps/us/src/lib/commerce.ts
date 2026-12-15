export const US_BRUSH_PRICE = 85;
export const US_BRUSH_COMPARE_AT = 169;
export const US_PAIR_PRICE = US_BRUSH_PRICE * 2 - 10;
export const US_TRIPLE_PRICE = US_BRUSH_PRICE * 3 - 30;
export const US_HEADS_PRICE = 13;
export const US_HEADS_COMPARE_AT = 16;

export const US_FREE_SHIPPING_THRESHOLD_CENTS = 5900;
export const FREE_SHIPPING_THRESHOLD_PENCE = US_FREE_SHIPPING_THRESHOLD_CENTS;
export const SHIPPING_FEE_PENCE = 299;
export const HEADS_PRICING_VERSION = 'heads-20261111';
export const SHIPPING_HANDLE = 'miroooo-tracked-delivery';
export const HEADS_PACK_PRICE = US_HEADS_PRICE;
export const HEADS_WITH_BRUSH_PRICE = US_HEADS_PRICE;
export const HEADS_COMPARE_PRICE = US_HEADS_COMPARE_AT;
export const HEADS_DISCOUNT_PERCENT = Math.round(100 * (HEADS_COMPARE_PRICE - HEADS_WITH_BRUSH_PRICE) / HEADS_COMPARE_PRICE);

export function shippingPence(merchandiseCents: number): number {
  return merchandiseCents > 0 && merchandiseCents < US_FREE_SHIPPING_THRESHOLD_CENTS
    ? SHIPPING_FEE_PENCE : 0;
}

export function isBrushHeads(handle: string): boolean {
  return handle === 'miroooo-x1-heads' || handle === 'miroooo-x2-heads';
}

// One pack contains two heads. Unit price is $13 across all bundles (1 pack = $13, 3 packs = $39, 6 packs = $78).
export function headsUnitPrice(packs: number, withBrush = false): number {
  void packs;
  void withBrush;
  return US_HEADS_PRICE;
}

export function headsComparePrice(): number {
  return US_HEADS_COMPARE_AT;
}

export function headsDiscountPercent(): number {
  const compare = headsComparePrice();
  return Math.round(100 * (compare - headsUnitPrice(1)) / compare);
}
