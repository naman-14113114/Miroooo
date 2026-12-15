import { PRODUCTS } from '@/data/products';
import {
  headsComparePrice,
  headsUnitPrice,
  isBrushHeads,
  shippingPence,
  US_BRUSH_COMPARE_AT,
  US_PAIR_PRICE,
  US_TRIPLE_PRICE,
} from './commerce';
import { formatGBP, formatPriceAmount, formatUSD } from './money';

export { formatGBP, formatPriceAmount, formatUSD };

export interface CartItem {
  id: string; // unique item id e.g. "miroooo-x2-Pink-0" or "miroooo-x2:Pink"
  productHandle: string;
  productId: string;
  variantId: string;
  title: string;
  subtitle?: string;
  purchaseOption?: string;
  color: 'Grey' | 'Pink' | 'Silver' | 'Default' | string;
  quantity: number;
  unitPrice: number;
  comparePrice: number;
  image: string;
  url: string;
  isFree?: boolean;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  compareAt: number;
  bundleSavings: number;
  bundlePromoDiscount: number;
  bundlePromoName: string;
  unlockedGiftsCount: number;
  giftsValue: number;
  promoDiscount: number;
  totalSavings: number;
  finalSubtotal: number;
  shipping: number;
  grandTotal: number;
  isX2: boolean;
  isX1: boolean;
  isHeadsOnly: boolean;
  isX1Heads: boolean;
  isX2Heads: boolean;
  extraBrushHeadSets: number;
  extraX1BrushHeadSets: number;
  x2Count: number;
  x1Count: number;
  x2HeadsCount: number;
  x1HeadsCount: number;
  bundleEligible: boolean;
  hasFreeGiftCard: boolean;
}

export const VALID_PROMO_CODES = ['MIROOOO', 'MIROOOO10', 'BLACKFRIDAY10'];

export function secondBrushOfferDetails() {
  const compareAt = US_BRUSH_COMPARE_AT;
  const secondPrice = 75;
  return {
    firstPrice: 85,
    secondPrice,
    savings: 10,
    compareAt,
    comparePercent: Math.round((1 - secondPrice / compareAt) * 100),
  };
}

export function brushPromoPercent(code: string) {
  const normalized = code.trim().toUpperCase();
  return VALID_PROMO_CODES.includes(normalized) ? 10 : 0;
}

export function knownPromoCode(code: string) {
  return brushPromoPercent(code) > 0;
}

export function x2HeadsPurchaseOption(line: Pick<CartItem, 'purchaseOption' | 'title'>) {
  return line.purchaseOption || (/subscription|heads plan/i.test(line.title) ? 'subscription'
    : /6 packs/i.test(line.title) ? 'onetime-6'
    : /3 packs/i.test(line.title) ? 'onetime-3'
    : /1 packs?/i.test(line.title) ? 'onetime-1' : 'standard');
}

export function minimumCartQuantity(item?: Pick<CartItem, 'productHandle' | 'purchaseOption' | 'title'>) {
  void item;
  return 1;
}

const HANDLE_ALIASES: Record<string, string> = {
  'miroooo-x1': 'miroooo-x',
  'miroooo-x': 'miroooo-x',
  'x1': 'miroooo-x',
  'miroooo-x2': 'miroooo-x2',
  'x2': 'miroooo-x2',
  'miroooo-x1-heads': 'miroooo-x1-heads',
  'miroooo-x-heads': 'miroooo-x1-heads',
  'x1-heads': 'miroooo-x1-heads',
  'miroooo-x2-heads': 'miroooo-x2-heads',
  'x2-heads': 'miroooo-x2-heads',
  'x1-charger': 'x1-charger',
  'miroooo-x1-charging-dock': 'x1-charger',
  'x1-charging-dock': 'x1-charger',
  'charging-dock': 'x1-charger',
  'miroooo-charger': 'x1-charger',
  'charger': 'x1-charger',
  'travel-case': 'travel-case',
  'miroooo-travel-case': 'travel-case',
  'wall-mounted-dock': 'wall-mounted-dock',
  'miroooo-dock': 'wall-mounted-dock',
  'miroooo-wall-mounted-dock': 'wall-mounted-dock',
  'miroooo-gift-card': 'miroooo-gift-card',
  'gift-card': 'miroooo-gift-card',
  'giftcard': 'miroooo-gift-card',
  'a2f687d2-56cd-4709-95a5-e6d280070c18': 'miroooo-gift-card',
  'a2f687d5-32cc-427c-81f1-5d153911e592': 'miroooo-gift-card',
  'miroooo-package-protection': 'miroooo-package-protection',
  'package-protection': 'miroooo-package-protection',
  'packageprotection': 'miroooo-package-protection',
  'shipping-protection': 'miroooo-package-protection',
  'a2f6dfa1-50ae-46c9-a88e-fdb563e124a2': 'miroooo-package-protection',
  'miroooo-water-flosser': 'miroooo-water-flosser',
  'miroooo_water_flosser': 'miroooo-water-flosser',
  'water-flosser': 'miroooo-water-flosser',
  'water_flosser': 'miroooo-water-flosser',
  'water-flosser-dental-flosser-s': 'miroooo-water-flosser',
  'flosser': 'miroooo-water-flosser',
  'a2f69a15-e357-403b-a11c-b3912eb49b1d': 'miroooo-water-flosser',
  '1000000675113473': 'miroooo-x',
  '1000000675072187': 'miroooo-x2',
  '1000000675471182': 'miroooo-x1-heads',
  '1000000675616058': 'miroooo-x2-heads',
  '1000000675113474': 'travel-case',
  '1000000675113475': 'wall-mounted-dock',
  '1000000675113476': 'x1-charger',
};

/** Rebuild every cart line from the US catalogue. Stored/requested prices are never trusted. */
export function normalizeCartItems(raw: unknown, strict = false): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const normalized = raw.flatMap((value, index): CartItem[] => {
    if (!value || typeof value !== 'object') return [];
    const line = value as Partial<CartItem>;
    const rawHandle = String(line.productHandle || line.productId || '');
    const resolvedHandle = HANDLE_ALIASES[rawHandle.toLowerCase()] || rawHandle;
    if (resolvedHandle === 'miroooo-water-flosser') {
      if (strict) throw new Error('An item in your cart is no longer available. Please remove it.');
      return [];
    }
    if (
      line.isFree ||
      /(?:^|:)free(?:$|:)/i.test(String(line.id || '')) ||
      String(line.id || '').startsWith('gift-')
    ) {
      return [];
    }
    if (
      (resolvedHandle === 'miroooo-x1-heads' || resolvedHandle === 'miroooo-x2-heads') &&
      (('purchaseOption' in line && line.purchaseOption === 'subscription') ||
        /subscription|heads plan/i.test(String(line.title || '')))
    ) {
      if (strict) throw new Error('Replacement heads are available as a one-time purchase. Please add a pack to your cart.');
      return [];
    }
    const product = PRODUCTS[resolvedHandle];
    const quantity = Number(line.quantity ?? 1);
    if (!product || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
      if (strict) throw new Error('Invalid checkout item.');
      return [];
    }
    const variant = product.variants.find((item) => item.id === String(line.variantId || '')) ||
      (!strict ? product.variants.find((item) => item.color.toLowerCase() === String(line.color || '').toLowerCase()) : undefined) ||
      (!strict ? product.variants[0] : undefined);
    if (!variant) {
      if (strict) throw new Error('Invalid checkout variant.');
      return [];
    }
    if (variant.available === false) {
      if (strict) throw new Error(`${product.name} (${variant.color}) is sold out. Please choose another color.`);
      return [];
    }
    const isBrush = product.handle === 'miroooo-x' || product.handle === 'miroooo-x2';
    const isHeads = isBrushHeads(product.handle);
    if (isHeads && line.purchaseOption && !['standard', 'onetime-1', 'onetime-3', 'onetime-6'].includes(line.purchaseOption)) {
      if (strict) throw new Error('Please select your brush-head pack again.');
      return [];
    }

    return [{
      id: String(line.id || `${product.handle}-${variant.color}-${index}`),
      productHandle: product.handle,
      productId: product.plusBaseProductId,
      variantId: variant.id,
      title: isHeads ? `Miroooo ${product.model} (${quantity} ${quantity === 1 ? 'Pack' : 'Packs'})` : (isBrush ? `${product.name} (${variant.color})` : product.name),
      subtitle: isHeads ? `${quantity * 2} brush heads` : product.subtitle,
      ...(isHeads ? { purchaseOption: 'standard' } : {}),
      color: variant.color,
      quantity,
      unitPrice: isHeads ? headsUnitPrice(quantity) : (variant.price ?? product.price),
      comparePrice: isHeads ? headsComparePrice() : (variant.compareAt ?? product.compareAt),
      image: variant.image,
      url: `/products/${product.handle}${isBrush ? `?color=${variant.color}` : ''}`,
    }];
  });
  const quantities = new Map<string, number>();
  const withBrush = normalized.some(item => item.productHandle === 'miroooo-x' || item.productHandle === 'miroooo-x2');
  for (const item of normalized) if (isBrushHeads(item.productHandle)) {
    quantities.set(item.productHandle, (quantities.get(item.productHandle) || 0) + item.quantity);
  }
  return normalized.map(item => isBrushHeads(item.productHandle)
    ? { ...item, unitPrice: headsUnitPrice(quantities.get(item.productHandle)!, withBrush) } : item);
}

export function calculateTotals(items: CartItem[], appliedPromoCodes: string[]): CartTotals {
  let x2Count = 0;
  let x1Count = 0;
  let x2HeadsCount = 0;
  let x1HeadsCount = 0;

  let otherItemsQty = 0;
  let otherItemsSubtotal = 0;
  let otherItemsCompareAt = 0;
  let x2ItemSubtotal = 0;
  let x1ItemSubtotal = 0;
  let x2ItemCompare = 0;
  let x1ItemCompare = 0;

  items.forEach((item) => {
    const qty = item.quantity || 1;
    if (item.productHandle === 'miroooo-x2') {
      x2Count += qty;
      x2ItemSubtotal += (item.unitPrice || PRODUCTS[item.productHandle].price) * qty;
      x2ItemCompare += (item.comparePrice || US_BRUSH_COMPARE_AT) * qty;
    } else if (item.productHandle === 'miroooo-x') {
      x1Count += qty;
      x1ItemSubtotal += (item.unitPrice || PRODUCTS[item.productHandle].price) * qty;
      x1ItemCompare += (item.comparePrice || US_BRUSH_COMPARE_AT) * qty;
    } else if (item.productHandle === 'miroooo-x2-heads') {
      x2HeadsCount += qty;
    } else if (item.productHandle === 'miroooo-x1-heads') {
      x1HeadsCount += qty;
    } else {
      otherItemsQty += qty;
      const isPackageProtection = item.productHandle === 'miroooo-package-protection';
      const effectiveUnitPrice = isPackageProtection ? PRODUCTS['miroooo-package-protection'].price : (item.unitPrice || 0);
      otherItemsSubtotal += effectiveUnitPrice * qty;
      otherItemsCompareAt += ((item.comparePrice || (isPackageProtection ? 3 : item.unitPrice)) || 0) * qty;
    }
  });

  const totalQty = x2Count + x1Count + x2HeadsCount + x1HeadsCount + otherItemsQty;
  const isX2 = x2Count > 0;
  const isX1 = x1Count > 0;
  const hasPaidHeads = x2HeadsCount > 0 || x1HeadsCount > 0;
  const isHeadsOnly = hasPaidHeads && x2Count === 0 && x1Count === 0;

  const isX2Bundle = x1Count === 0 && x2Count >= 1 && x2Count <= 3;
  const isX1Bundle = x2Count === 0 && x1Count >= 1 && x1Count <= 3;

  const x2Compare = x2ItemCompare || (x2Count * US_BRUSH_COMPARE_AT);
  const x1Compare = x1ItemCompare || (x1Count * US_BRUSH_COMPARE_AT);
  const x2HeadsCompare = x2HeadsCount * headsComparePrice();
  const x1HeadsCompare = x1HeadsCount * headsComparePrice();
  const compareAt = x2Compare + x1Compare + x2HeadsCompare + x1HeadsCompare + otherItemsCompareAt;

  const totalBrushes = x2Count + x1Count;
  const mixedBrushes = x1Count > 0 && x2Count > 0;
  const secondBrushSavingsAmount = 10;

  let x2BundlePromoDiscount = 0;
  let x2BundlePromoName = '';
  const extraBrushHeadSets = 0;

  if (x1Count === 0) {
    if (x2Count === 2) {
      x2BundlePromoDiscount = secondBrushSavingsAmount;
      x2BundlePromoName = `2nd brush offer (${formatPriceAmount(secondBrushSavingsAmount)} saving)`;
    } else if (x2Count === 3) {
      x2BundlePromoDiscount = 30;
      x2BundlePromoName = `Buy 3 bundle (${formatPriceAmount(30)} extra saving)`;
    }
  }

  let x1BundleDiscount = 0;
  let x1BundlePromoName = '';
  let extraX1BrushHeadSets = 0;

  if (x2Count === 0) {
    if (x1Count === 1) {
      extraX1BrushHeadSets = 1;
    } else if (x1Count === 2) {
      x1BundleDiscount = secondBrushSavingsAmount;
      x1BundlePromoName = `2nd brush offer (${formatPriceAmount(secondBrushSavingsAmount)} saving)`;
      extraX1BrushHeadSets = 2;
    } else if (x1Count === 3) {
      x1BundleDiscount = 30;
      x1BundlePromoName = `Buy 3 bundle (${formatPriceAmount(30)} extra saving)`;
      extraX1BrushHeadSets = 3;
    }
  }

  const mixedBrushBundleDiscount = mixedBrushes
    ? (totalBrushes === 2 ? secondBrushSavingsAmount : totalBrushes === 3 ? 30 : 0)
    : 0;
  const mixedBrushPromoName = mixedBrushBundleDiscount > 0
    ? (totalBrushes === 2
      ? `2nd brush offer (${formatPriceAmount(secondBrushSavingsAmount)} saving)`
      : `3-brush bundle (${formatPriceAmount(30)} saving)`)
    : '';

  const unlockedGiftsCount = extraX1BrushHeadSets;
  const giftsValue = extraX1BrushHeadSets * headsUnitPrice(1);
  const hasFreeGiftCard = false;

  const withBrush = isX1 || isX2;
  const x2HeadsNet = x2HeadsCount * headsUnitPrice(x2HeadsCount, withBrush);
  const x1HeadsNet = x1HeadsCount * headsUnitPrice(x1HeadsCount, withBrush);
  const headsNet = x2HeadsNet + x1HeadsNet;

  const x2Net = x1Count === 0
    ? Math.max(0, x2ItemSubtotal - x2BundlePromoDiscount)
    : x2ItemSubtotal;
  const x1Net = x2Count === 0
    ? (x1Count === 1 ? x1ItemSubtotal : (x1Count === 2 ? US_PAIR_PRICE : (x1Count === 3 ? US_TRIPLE_PRICE : Math.max(0, x1ItemSubtotal - x1BundleDiscount))))
    : x1ItemSubtotal;
  const brushSubtotal = Math.max(0, x2Net + x1Net - mixedBrushBundleDiscount);
  const subtotal = Math.max(0, brushSubtotal + headsNet + otherItemsSubtotal);

  const codes = appliedPromoCodes.map(code => code.toUpperCase().trim());
  const promoPercent = brushPromoPercent(codes.find(code => brushPromoPercent(code) > 0) || '');
  const promoDiscount = promoPercent > 0 ? Math.round(brushSubtotal * promoPercent) / 100 : 0;

  const finalSubtotal = Math.max(0, Number((subtotal - promoDiscount).toFixed(2)));
  const bundlePromoDiscount = x2BundlePromoDiscount + x1BundleDiscount + mixedBrushBundleDiscount;
  const bundlePromoName = bundlePromoDiscount
    ? (mixedBrushPromoName || x2BundlePromoName || x1BundlePromoName || 'Brush bundle savings')
    : '';
  const bundleSavings = Math.max(0, compareAt - subtotal - bundlePromoDiscount);
  const totalSavings = Number((bundleSavings + bundlePromoDiscount + giftsValue + promoDiscount).toFixed(2));

  const shipping = shippingPence(Math.round(finalSubtotal * 100)) / 100;
  return {
    shipping,
    grandTotal: Number((finalSubtotal + shipping).toFixed(2)),
    itemCount: totalQty,
    subtotal,
    compareAt,
    bundleSavings,
    bundlePromoDiscount,
    bundlePromoName,
    unlockedGiftsCount,
    giftsValue,
    promoDiscount,
    totalSavings,
    finalSubtotal,
    isX2,
    isX1,
    isHeadsOnly,
    isX1Heads: x1HeadsCount > 0,
    isX2Heads: x2HeadsCount > 0,
    extraBrushHeadSets,
    extraX1BrushHeadSets,
    x2Count,
    x1Count,
    x2HeadsCount,
    x1HeadsCount,
    bundleEligible: isX2Bundle || isX1Bundle || (isHeadsOnly && ((x1HeadsCount >= 1 && x1HeadsCount <= 3 && x2HeadsCount === 0) || (x2HeadsCount >= 1 && x2HeadsCount <= 3 && x1HeadsCount === 0))),
    hasFreeGiftCard,
  };
}
