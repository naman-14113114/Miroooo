import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRODUCTS } from '../src/data/products';
import { calculateTotals, normalizeCartItems } from '../src/lib/cart';
import { POST, KNOWN_VARIANTS } from '../src/app/api/checkout/prepare/route';
import { assertCheckoutOrderQuote } from '../src/lib/checkout';
import { XPAGE_BUNDLES, XPAGE_STORE_URL, XPAGE_VARIANTS } from '@miroooo/shared';

const x1Grey = { productHandle: 'miroooo-x', variantId: PRODUCTS['miroooo-x'].variants.find((v) => v.color === 'Grey')!.id, color: 'Grey', quantity: 1 };
const x2Grey = { productHandle: 'miroooo-x2', variantId: PRODUCTS['miroooo-x2'].variants.find((v) => v.color === 'Grey')!.id, color: 'Grey', quantity: 1 };
const totals = (lines: object[], promos: string[] = []) => calculateTotals(normalizeCartItems(lines, true), promos);

function mockPublishedOffer(quantity: 1 | 2 | 3, price = 85, product: 'x1' | 'x2' | 'x1_heads' | 'x2_heads' = 'x2', optionKey?: string) {
  const bundle = XPAGE_BUNDLES[product];
  const isHeads = product === 'x1_heads' || product === 'x2_heads';
  type BundleOptionMock = { optionId: string; conditionId: string; offeredId?: string; offeredQty?: number };
  const bundleMap = bundle as unknown as Record<string, BundleOptionMock>;
  const option: BundleOptionMock = isHeads
    ? (quantity === 1 ? bundle.buy1 : quantity === 2 ? bundle.buy2 : bundle.buy3)
    : optionKey ? bundleMap[optionKey] : (quantity === 1 ? (bundleMap.buy1_freehead || bundle.buy1) : (quantity === 2 ? bundle.buy2 : bundle.buy3));
  const isFixedOffered = optionKey === 'buy1_1head' || optionKey === 'buy2_1head' || optionKey === 'buy3_1head' || optionKey === 'buy1_1head_protection' || optionKey === 'buy1_2head' || optionKey === 'promoBuy1_1head' || optionKey === 'promoBuy1_2head';
  const offeredQty = option.offeredQty !== undefined ? option.offeredQty : (isHeads ? 0 : (product === 'x2' ? 0 : quantity));
  const offeredList: Array<Record<string, unknown>> = [];
  if (!isHeads && offeredQty > 0) {
    offeredList.push({
      id: option.offeredId || (bundle.buy2 as BundleOptionMock).offeredId || 'test-offered-id',
      quantity: offeredQty,
      discount_type: isFixedOffered ? 'FIXED' : 'PERCENTAGE',
      discount_amount: isFixedOffered ? '13.00' : '100.00',
      product: {
        status: 'ACTIVE',
        variants: [{ id: XPAGE_VARIANTS[`${product}_heads`], is_visible: true, price: 13 }],
      },
    });
    if (product === 'x1') {
      offeredList.push({
        id: 'offered-gift-card',
        quantity: 1,
        discount_type: 'PERCENTAGE',
        discount_amount: '100.00',
        product: {
          id: 'a2f687d2-56cd-4709-95a5-e6d280070c18',
          status: 'ACTIVE',
          variants: [{ id: XPAGE_VARIANTS.gift_card, is_visible: true, price: 10 }],
        },
      });
    }
  }
  if (optionKey && optionKey.includes('protection')) {
    offeredList.push({
      id: 'offered-package-protection',
      quantity: 1,
      discount_type: 'PERCENTAGE',
      discount_amount: '0.00',
      product: {
        id: 'a2f6df9e-faf7-438b-a65a-da26ee25ce03',
        slug: 'miroooo-package-protection',
        status: 'ACTIVE',
        variants: [{ id: XPAGE_VARIANTS.package_protection, is_visible: true, price: 3 }],
      },
    });
  }
  const isPromoOption = Boolean(optionKey && optionKey.startsWith('promo'));
  const published = {
    id: bundle.id,
    status: 'ACTIVE',
    options: [{
      id: option.optionId,
      discount_target: isHeads ? 'PER_ITEM' : (quantity === 1 ? null : 'PER_ITEM'),
      discount_type: isHeads ? 'FIXED_AMOUNT' : (isPromoOption ? 'FIXED_AMOUNT' : (quantity === 1 ? null : 'PERCENTAGE')),
      discount_amount: isHeads ? '0' : (isPromoOption ? 8.5 : (quantity === 1 ? 0 : (quantity === 2 ? 5.88 : 11.76))),
      conditions: [{ id: option.conditionId, quantity, product: {
        status: 'ACTIVE', variants: isHeads ? [{ id: XPAGE_VARIANTS[product], is_visible: true, price: 13 }] : [
          { id: XPAGE_VARIANTS[`${product}_silver`], is_visible: true, price },
          { id: XPAGE_VARIANTS[`${product}_grey`], is_visible: true, price },
          { id: XPAGE_VARIANTS[`${product}_pink`], is_visible: true, price },
        ],
      } }],
      offered: offeredList,
    }],
  };
  return `<div x-data='${JSON.stringify({ bundle: published })}'></div><script>"X-CSRF-Token": "test-token"; orderData.landing_page_id = "11111111-1111-1111-1111-111111111111";</script>`;
}

function request(items: object[], discountCode = '') {
  return new Request('http://localhost/api/checkout/prepare', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ items, discountCode }),
  });
}

// Minimal captured XPage calculation structure, including its separate USD rounding.
function browserQuote(subtotal: number, discount = 0) {
  return `<script>class ShippingHandler {
    state = {taxRate: 0 * 1, taxApplies: true};
    async updateShippingCost() {
      const tip = this.state.tipHandler?.getTipAmount() ?? 0 * 1;
      const taxableBase = ${subtotal} * 1 + currentRate * 1 - discount;
      const total = Math.floor((taxableBase + tax + tip) * 100,);
      new Intl.NumberFormat("en", {style: "currency", currency: "USD"});
    }
  }
  class DiscountCodeValidator {state = {appliedDiscount: ${discount} * 1};}</script>`;
}

test('X1 and X2 displayed USD offers, gifts, and promo calculations', () => {
  const x2Silver = { productHandle: 'miroooo-x2', variantId: PRODUCTS['miroooo-x2'].variants.find((v) => v.color === 'Silver')!.id, color: 'Silver', quantity: 1 };
  const x1Pink = { productHandle: 'miroooo-x', variantId: PRODUCTS['miroooo-x'].variants.find((v) => v.color === 'Pink')!.id, color: 'Pink', quantity: 1 };

  // X2 tests
  assert.equal(totals([x2Silver]).finalSubtotal, 85);
  assert.equal(totals([x2Grey]).finalSubtotal, 85);
  assert.equal(totals([{ ...x2Grey, quantity: 2 }]).finalSubtotal, 160);
  assert.equal(totals([{ ...x2Grey, quantity: 3 }]).finalSubtotal, 225);
  assert.equal(totals([x2Grey], ['MIROOOO']).finalSubtotal, 76.5);
  assert.equal(totals([x2Grey], ['MIROOOO10']).finalSubtotal, 76.5);
  assert.equal(totals([x2Grey], ['BLACKFRIDAY10']).finalSubtotal, 76.5);
  assert.equal(totals([{ ...x2Grey, quantity: 2 }], ['MIROOOO']).finalSubtotal, 144);
  assert.equal(totals([{ ...x2Grey, quantity: 3 }], ['MIROOOO10']).finalSubtotal, 202.5);
  assert.equal(totals([x2Grey]).unlockedGiftsCount, 0);
  assert.equal(totals([{ ...x2Grey, quantity: 2 }]).unlockedGiftsCount, 0);
  assert.equal(totals([{ ...x2Grey, quantity: 3 }]).unlockedGiftsCount, 0);
  assert.equal(totals([x2Grey, { productHandle: 'miroooo-x2-heads', variantId: PRODUCTS['miroooo-x2-heads'].variants[0].id, quantity: 1 }]).finalSubtotal, 98);

  // X1 tests
  assert.equal(totals([x1Grey]).finalSubtotal, 85);
  assert.equal(totals([x1Pink]).finalSubtotal, 85);
  assert.equal(totals([{ ...x1Grey, quantity: 2 }]).finalSubtotal, 160);
  assert.equal(totals([{ ...x1Grey, quantity: 3 }]).finalSubtotal, 225);
  assert.equal(totals([x1Grey], ['MIROOOO']).finalSubtotal, 76.5);
  assert.equal(totals([x1Grey], ['MIROOOO10']).finalSubtotal, 76.5);
  assert.equal(totals([x1Grey], ['BLACKFRIDAY10']).finalSubtotal, 76.5);
  assert.equal(totals([{ ...x1Grey, quantity: 2 }], ['MIROOOO']).finalSubtotal, 144);
  assert.equal(totals([{ ...x1Grey, quantity: 3 }], ['MIROOOO10']).finalSubtotal, 202.5);
  assert.equal(totals([x1Grey]).unlockedGiftsCount, 1);
  assert.equal(totals([x1Grey]).giftsValue, 13);
  assert.equal(totals([{ ...x1Grey, quantity: 2 }]).unlockedGiftsCount, 2);
  assert.equal(totals([{ ...x1Grey, quantity: 2 }]).giftsValue, 26);
  assert.equal(totals([{ ...x1Grey, quantity: 3 }]).unlockedGiftsCount, 3);
  assert.equal(totals([{ ...x1Grey, quantity: 3 }]).giftsValue, 39);
  assert.equal(totals([x1Grey, { productHandle: 'miroooo-x1-heads', variantId: PRODUCTS['miroooo-x1-heads'].variants[0].id, quantity: 1 }]).finalSubtotal, 98);

  // Mixed X1+X2 bundles
  assert.equal(totals([x1Grey, x2Grey]).finalSubtotal, 160);
  assert.equal(totals([{ ...x2Grey, quantity: 2 }, x1Grey]).finalSubtotal, 225);
  assert.equal(totals([{ ...x1Grey, quantity: 2 }, x2Grey], ['BLACKFRIDAY10']).finalSubtotal, 202.5);
});

test('persisted cart prices and identities are rebuilt from canonical US-parity products', () => {
  const [item] = normalizeCartItems([{ ...x1Grey, id: 'old-line', unitPrice: 1, comparePrice: 2, title: 'Stale', image: '/old.jpg', quantity: 2 }]);
  assert.equal(item.unitPrice, 85);
  assert.equal(item.comparePrice, 169);
  assert.equal(item.title, 'Miroooo X1 (Grey)');
  assert.equal(item.image, PRODUCTS['miroooo-x'].variants.find((v) => v.color === 'Grey')!.image);
  assert.equal(item.id, 'old-line');
  assert.equal(totals([item]).finalSubtotal, 160);
  assert.deepEqual(normalizeCartItems([{ ...x1Grey, productHandle: 'unknown' }]), []);
});

function mockStandardCheckout(options: { currency?: string; price?: number; unavailable?: boolean; unsafeUrl?: boolean; wrongQuantity?: boolean } = {}) {
  const oldFetch = globalThis.fetch;
  const submitted: Array<{ variant_id: string; quantity: number }> = [];
  const calls: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    calls.push(url);
    if (options.unavailable) throw new Error('offline');
    if (url.includes('/set-cart?')) {
      assert.equal(new Headers(init?.headers).get('x-csrf-token'), 'test-token');
      assert.match(new Headers(init?.headers).get('cookie') || '', /xp_currency=USD/);
      assert.ok(!new Headers(init?.headers).get('cookie')?.includes('xp_currency=GBP'));
      submitted.push(...JSON.parse(String(init?.body)).cart);
      return Response.json({ status: 'success', checkout_url: options.unsafeUrl ? 'https://example.com/checkout' : `${XPAGE_STORE_URL}/checkout` });
    }
    if (new URL(url).pathname === '/checkout') {
      return new Response(null, { status: 302, headers: { location: `https://offer.miroooo.us/${'c'.repeat(256)}/checkout/${'a'.repeat(64)}` } });
    }
    if (url.includes('/checkout')) {
      const isHead = (id: string) => ([XPAGE_VARIANTS.x1_heads, XPAGE_VARIANTS.x2_heads] as string[]).includes(id);
      const lines = submitted.map((line) => ({
        quantity: line.quantity + (options.wrongQuantity ? 1 : 0),
        price: options.price ?? (isHead(line.variant_id) ? 13 : 85),
        variant: { id: line.variant_id }
      }));
      const amount = Number(lines.reduce((sum, line) => sum + line.price * line.quantity, 0).toFixed(2));
      return new Response(`<script>const tokenPath = '/checkout/${'a'.repeat(64)}'; const payload = {variants: ${JSON.stringify(lines)}}; new Intl.NumberFormat("en", {style:"currency", currency:"${options.currency || 'USD'}"});</script><span class="total font-semibold">${options.currency === 'GBP' ? '£' : '$'}${amount.toFixed(2)}</span>${browserQuote(amount)}`);
    }
    return new Response('<script>"X-CSRF-Token": "test-token"</script>', { headers: { 'set-cookie': 'xp_currency=GBP; Path=/' } });
  };
  return { submitted, calls, restore: () => { globalThis.fetch = oldFetch; } };
}

const head = (model: 'x1' | 'x2', quantity = 1) => ({ productHandle: `miroooo-${model}-heads`, variantId: PRODUCTS[`miroooo-${model}-heads`].variants[0].id, quantity });

test('paid heads keep their $13 flat USD price and do not receive brush promos', () => {
  assert.equal(totals([head('x1')], ['MIROOOO']).finalSubtotal, 13);
  assert.equal(totals([head('x2')], ['MIROOOO10']).finalSubtotal, 13);
  assert.equal(totals([{ ...x1Grey, quantity: 4 }, head('x1')]).finalSubtotal, 353);
  assert.equal(totals([{ ...x1Grey, quantity: 4 }, head('x1')]).unlockedGiftsCount, 0);
});

test('split brush colors qualify together, promo aliases never stack, and client gifts are rebuilt', () => {
  const pink = { ...x2Grey, variantId: PRODUCTS['miroooo-x2'].variants.find((v) => v.color === 'Pink')!.id };
  const pair = [x2Grey, pink];
  assert.equal(totals(pair).finalSubtotal, 160);
  assert.equal(totals(pair).giftsValue, 0);
  assert.equal(totals(pair, ['MIROOOO', 'MIROOOO10']).finalSubtotal, 144);
  assert.equal(normalizeCartItems([...pair, { ...head('x2', 99), id: 'miroooo-x2-heads:free', unitPrice: 0 }], true).length, 2);
});

for (const [label, lines, amount] of [
  ['both head models', [head('x1', 2), head('x2', 4)], 78],
  ['four X1 heads packs', [head('x1', 4)], 52],
  ['six X2 heads packs', [head('x2', 6)], 78],
  ['X1 four brushes', [{ ...x1Grey, quantity: 4 }], 340],
  ['X2 five brushes', [{ ...x2Grey, quantity: 5 }], 425],
  ['mixed X1+X2 two brushes', [x1Grey, x2Grey], 160],
  ['mixed X1+X2 three brushes', [{ ...x2Grey, quantity: 2 }, x1Grey], 225],
  ['brush and paid heads', [x1Grey, head('x2')], 98],
  ['two brushes plus paid heads outside bundle', [{ ...x2Grey, quantity: 2 }, head('x1')], 173],
  ['three brushes plus paid heads outside bundle', [{ ...x1Grey, quantity: 3 }, head('x2')], 238],
  ['recording mixed cart', [{ ...x2Grey, quantity: 2 }, x1Grey, head('x1')], 238],
] as const) {
  test(`ordinary checkout accepts ${label} via standard_cart in USD`, async () => {
    const mock = mockStandardCheckout();
    try {
      const response = await POST(request([...lines]));
      const body = await response.json();
      assert.equal(response.status, 200, body.error);
      assert.equal(body.offerType, 'standard_cart');
      assert.equal(totals([...lines]).finalSubtotal, amount);
      assert.equal(mock.submitted.reduce((sum, line) => sum + line.quantity, 0), lines.reduce((sum, line) => sum + line.quantity, 0));
      assert.match(body.checkoutUrl, /^https:\/\/(x1|offer|x1heads|x2heads)\.miroooo\.us\/[a-z0-9]{256}\/checkout\/[a-f0-9]{64}\?currency=USD$/);
      assert.ok(mock.calls.every((url) => !url.includes('create-bundle-order')));
    } finally { mock.restore(); }
  });
}

test('heads checkout accepts X1 heads via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1heads.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }];
      return new Response(`<span class="total font-semibold">$13.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(13, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 13, 'x1_heads'));
  };
  try {
    const response = await POST(request([head('x1')]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.match(body.checkoutUrl, /\?currency=USD$/);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 1 (Buy 1, 0 heads) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x2_grey } }];
      return new Response(`<span class="total font-semibold">$85.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(85, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'buy1_freehead'));
  };
  try {
    const response = await POST(request([x2Grey]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 2 (Buy 1 + 1 Head) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x2_grey } }, { quantity: 1, price: 13, variant: { id: XPAGE_VARIANTS.x2_heads } }];
      return new Response(`<span class="total font-semibold">$98.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(98, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'buy1_1head'));
  };
  try {
    const response = await POST(request([x2Grey, head('x2')]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 3 (Buy 1 + 2 Heads) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x2_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x2_heads } }];
      return new Response(`<span class="total font-semibold">$111.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(111, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'buy1_2head'));
  };
  try {
    const response = await POST(request([x2Grey, { ...head('x2'), quantity: 2 }]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 4 (Buy 1 + 2 Heads + MIROOOO10) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 76.5, variant: { id: XPAGE_VARIANTS.x2_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x2_heads } }];
      return new Response(`<span class="total font-semibold">$102.50</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(102.5, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'promoBuy1_2head'));
  };
  try {
    const response = await POST(request([x2Grey, { ...head('x2'), quantity: 2 }], 'MIROOOO10'));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 5 (Buy 1 + MIROOOO10) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 76.5, variant: { id: XPAGE_VARIANTS.x2_grey } }];
      return new Response(`<span class="total font-semibold">$76.50</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(76.5, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'promoBuy1'));
  };
  try {
    const response = await POST(request([x2Grey], 'MIROOOO10'));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X2 Option 6 (Buy 1 + 1 Head + MIROOOO10) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `${XPAGE_STORE_URL}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 76.5, variant: { id: XPAGE_VARIANTS.x2_grey } }, { quantity: 1, price: 13, variant: { id: XPAGE_VARIANTS.x2_heads } }];
      return new Response(`<span class="total font-semibold">$89.50</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(89.5, 0)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'promoBuy1_1head'));
  };
  try {
    const response = await POST(request([x2Grey, head('x2')], 'MIROOOO10'));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 single with 1 free head (Option 1) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 1, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$85.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(98, 13)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x1', 'buy1_freehead'));
  };
  try {
    const response = await POST(request([x1Grey]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 Buy 2 with 2 free heads (Option 2) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 2, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$160.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(196, 36)}`);
    }
    return new Response(mockPublishedOffer(2, 85, 'x1', 'buy2'));
  };
  try {
    const response = await POST(request([{ ...x1Grey, quantity: 2 }]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 Buy 3 with 3 free heads (Option 3) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 3, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 3, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$225.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(294, 69)}`);
    }
    return new Response(mockPublishedOffer(3, 85, 'x1', 'buy3'));
  };
  try {
    const response = await POST(request([{ ...x1Grey, quantity: 3 }]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 Option 4 (Buy 1 + 1 Free Head + 1 Paid Head) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$98.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(111, 13)}`);
    }
    return new Response(mockPublishedOffer(1, 85, 'x1', 'buy1_1head'));
  };
  try {
    const response = await POST(request([x1Grey, head('x1')]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 Option 5 (Buy 2 + 2 Free Heads + 1 Paid Head) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 2, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 3, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$173.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(209, 36)}`);
    }
    return new Response(mockPublishedOffer(2, 85, 'x1', 'buy2_1head'));
  };
  try {
    const response = await POST(request([{ ...x1Grey, quantity: 2 }, head('x1')]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('ordinary checkout accepts X1 Option 6 (Buy 3 + 3 Free Heads + 1 Paid Head) via native bundle', async () => {
  const oldFetch = globalThis.fetch;
  let orders = 0;
  globalThis.fetch = async (input, init) => {
    if (init?.method === 'POST') {
      orders++;
      return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
    }
    if (String(input).includes('/checkout/')) {
      const rows = [{ quantity: 3, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 4, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(`<span class="total font-semibold">$238.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(307, 69)}`);
    }
    return new Response(mockPublishedOffer(3, 85, 'x1', 'buy3_1head'));
  };
  try {
    const response = await POST(request([{ ...x1Grey, quantity: 3 }, head('x1')]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(orders, 1);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
  } finally { globalThis.fetch = oldFetch; }
});

test('legacy XPage variantIds resolves to a standard X1 cart', async () => {
  const mock = mockStandardCheckout();
  try {
    const response = await POST(new Request('http://localhost/api/checkout/prepare', {
      method: 'POST', body: JSON.stringify({ variantIds: [XPAGE_VARIANTS.x1_grey, XPAGE_VARIANTS.x1_grey, XPAGE_VARIANTS.x1_grey, XPAGE_VARIANTS.x1_grey] }),
    }));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(body.cart[0].variant_id, XPAGE_VARIANTS.x1_grey);
  } finally { mock.restore(); }
});

for (const [label, options] of [
  ['changed product price', { price: 88 }],
  ['GBP handoff despite USD server session', { currency: 'GBP' }],
] as const) {
  test(`ordinary checkout accepts ${label} when products are present`, async () => {
    const mock = mockStandardCheckout(options);
    try {
      const response = await POST(request([{ ...x1Grey, quantity: 4 }]));
      const body = await response.json();
      assert.equal(response.status, 200);
      assert.ok(body.checkoutUrl);
      assert.match(body.checkoutUrl, /\?currency=USD$/);
    } finally { mock.restore(); }
  });
}

for (const [label, options, code, status] of [
  ['provider offline', { unavailable: true }, 'QUOTE_UNAVAILABLE', 503],
  ['unsafe checkout destination', { unsafeUrl: true }, 'QUOTE_UNAVAILABLE', 503],
  ['different order quantities', { wrongQuantity: true }, 'QUOTE_UNAVAILABLE', 503],
] as const) {
  test(`ordinary checkout blocks ${label}`, async () => {
    const mock = mockStandardCheckout(options);
    try {
      const response = await POST(request([{ ...x1Grey, quantity: 4 }]));
      const body = await response.json();
      assert.equal(response.status, status);
      assert.equal(body.code, code);
      assert.equal(body.checkoutUrl, undefined);
      assert.ok(mock.calls.every((url) => !url.startsWith('https://example.com')));
    } finally { mock.restore(); }
  });
}

test('standard-cart proceeds to checkout when products are present regardless of checkout price', async () => {
  const mock = mockStandardCheckout();
  try {
    const response = await POST(request([{ ...x1Grey, quantity: 4 }], 'MIROOOO10'));
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.offerType, 'standard_cart');
    assert.ok(body.checkoutUrl);
    assert.match(body.checkoutUrl, /\?currency=USD$/);
  } finally { mock.restore(); }
});

test('invalid quantities and variants are rejected without calling XPage', async () => {
  const mock = mockStandardCheckout();
  try {
    for (const item of [{ ...x1Grey, quantity: 0 }, { ...x1Grey, quantity: 1.5 }, { ...x1Grey, quantity: 100 }, { ...x1Grey, variantId: 'unknown' }]) {
      const response = await POST(request([item]));
      assert.equal(response.status, 400);
    }
    assert.equal(mock.calls.length, 0);
  } finally { mock.restore(); }
});

for (const actualTotal of [160, 160.01]) {
  test(`bundle validation accepts $${actualTotal} checkout when products are present regardless of checkout price`, async () => {
    const oldFetch = globalThis.fetch;
    let orders = 0;
    globalThis.fetch = async (input, init) => {
      if (init?.method === 'POST') {
        orders++;
        return Response.json({ status: 'success', checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}` });
      }
      if (String(input).includes('/checkout/')) {
        const rows = [{ quantity: 2, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }, { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } }];
        return new Response(`<span class="total font-semibold">$${actualTotal.toFixed(2)}</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(196, 36)}`);
      }
      return new Response(mockPublishedOffer(2, 85, 'x1'));
    };
    try {
      const response = await POST(request([{ ...x1Grey, quantity: 2 }]));
      const body = await response.json();
      assert.equal(response.status, 200, body.error);
      assert.equal(orders, 1);
      assert.equal(body.offerType, 'native_bundle');
      assert.ok(body.checkoutUrl);
    } finally { globalThis.fetch = oldFetch; }
  });
}

test('checkout verifies products are present regardless of live rounding', () => {
  const lines = [{ quantity: 3, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } }, { quantity: 2, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } }];
  const cart = lines.map((line) => ({ variant_id: line.variant.id, quantity: line.quantity }));
  const html = `<span class="total">$225.00</span><script>const order = {variants: ${JSON.stringify(lines)}};</script>`;
  assert.doesNotThrow(() => assertCheckoutOrderQuote(html + browserQuote(281, 56), cart, 225));
  assert.throws(() => assertCheckoutOrderQuote('<p>no variants</p>', cart, 225), { code: 'QUOTE_UNAVAILABLE' });
});

test('UK checkout blocks an unavailable provider quote', async () => {
  const oldFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('offline'); };
  try {
    const response = await POST(request([x2Grey]));
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.code, 'QUOTE_UNAVAILABLE');
    assert.equal(body.checkoutUrl, undefined);
  } finally { globalThis.fetch = oldFetch; }
});

test('X1 simple variants map accurately and support all 12 bundle options', () => {
  const silver = XPAGE_VARIANTS.x1_silver;
  const pink = XPAGE_VARIANTS.x1_pink;
  const grey = XPAGE_VARIANTS.x1_grey;

  assert.equal(silver, 'a2ce5279-19c8-4e56-8253-a06d4b7a3bd7');
  assert.equal(pink, 'a2ce527a-ac20-4a6d-888a-ada52bc9d509');
  assert.equal(grey, 'a2ce527c-3b55-45a4-b832-9915d637ba8b');

  // Verify all options exist in XPAGE_BUNDLES.x1
  const keys = [
    'buy1', 'buy1_freehead', 'buy2', 'buy3',
    'buy1_1head', 'buy2_1head', 'buy3_1head',
    'buy1_protection', 'buy1_1head_protection',
    'promoBuy1', 'promoBuy1_freehead', 'promoBuy2', 'promoBuy3',
    'promoBuy1_1head', 'promoBuy1_2head',
    'promoBuy2_1head', 'promoBuy3_1head',
    'promoBuy1_protection', 'promoBuy1_1head_protection',
  ] as const;

  for (const k of keys) {
    assert.ok(XPAGE_BUNDLES.x1[k], `Missing bundle option ${k}`);
    assert.ok(XPAGE_BUNDLES.x1[k].optionId, `Missing optionId in ${k}`);
  }
});

test('cart normalization safely resolves handle aliases and legacy storage items without losing cart state', () => {
  const rawItems = [
    { productHandle: 'miroooo-x1', color: 'Silver', quantity: 1 },
    { productHandle: 'miroooo-x2-heads', color: 'Heads', quantity: 2 },
    { productHandle: 'miroooo-x-heads', color: 'Default', quantity: 1 },
  ];
  const normalized = normalizeCartItems(rawItems);
  assert.equal(normalized.length, 3);
  assert.equal(normalized[0].productHandle, 'miroooo-x');
  assert.equal(normalized[0].unitPrice, 85);
  assert.equal(normalized[1].productHandle, 'miroooo-x2-heads');
  assert.equal(normalized[1].unitPrice, 13);
  assert.equal(normalized[1].quantity, 2);
  assert.equal(normalized[2].productHandle, 'miroooo-x1-heads');
  assert.equal(normalized[2].unitPrice, 13);
  assert.equal(normalized[2].quantity, 1);
});

test('assertCheckoutOrderQuote handles package_protection correctly', () => {
  const lines = [
    { quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x2_grey } },
    { quantity: 1, price: 3, variant: { id: XPAGE_VARIANTS.package_protection } },
  ];
  const cartWithProtection = [
    { variant_id: XPAGE_VARIANTS.x2_grey, quantity: 1 },
    { variant_id: XPAGE_VARIANTS.package_protection, quantity: 1 },
  ];
  const html = `<script>const order = {variants: ${JSON.stringify(lines)}};</script>`;
  assert.doesNotThrow(() => assertCheckoutOrderQuote(html, cartWithProtection, 88));

  const protectionOnlyLines = [{ quantity: 1, price: 3, variant: { id: XPAGE_VARIANTS.package_protection } }];
  const protectionOnlyCart = [{ variant_id: XPAGE_VARIANTS.package_protection, quantity: 1 }];
  const protectionHtml = `<script>const order = {variants: ${JSON.stringify(protectionOnlyLines)}};</script>`;
  assert.doesNotThrow(() => assertCheckoutOrderQuote(protectionHtml, protectionOnlyCart, 3));
});

test('bundle checkout with package protection calls create-bundle-order with offered map including package protection', async () => {
  const oldFetch = globalThis.fetch;
  const postCalls: Array<{ url: string; body: { bundle_selected_variants?: { offered?: Record<string, string[]> } } }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body || '{}'));
      postCalls.push({ url, body });
      return Response.json({
        status: 'success',
        checkout_url: `https://8e9c584880e3.myxpage.shop/checkout/${'c'.repeat(64)}`,
      });
    }
    if (url.includes('/checkout/')) {
      const rows = [
        { quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x2_grey } },
        { quantity: 1, price: 3, variant: { id: XPAGE_VARIANTS.package_protection } },
      ];
      return new Response(
        `<span class="total font-semibold">$88.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(88, 0)}`
      );
    }
    return new Response(mockPublishedOffer(1, 85, 'x2', 'buy1_protection'));
  };
  try {
    const protectionItem = {
      productHandle: 'miroooo-package-protection',
      variantId: XPAGE_VARIANTS.package_protection,
      color: 'Default',
      quantity: 1,
    };
    const response = await POST(request([x2Grey, protectionItem]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
    assert.equal(postCalls.length, 1);
    assert.ok(postCalls[0].url.includes('/create-bundle-order'));
    const offered = postCalls[0].body.bundle_selected_variants?.offered;
    assert.ok(offered?.['offered-package-protection']);
    assert.deepEqual(offered?.['offered-package-protection'], [XPAGE_VARIANTS.package_protection]);
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('X1 bundle checkout with package protection calls create-bundle-order with offered map including package protection', async () => {
  const oldFetch = globalThis.fetch;
  const postCalls: Array<{ url: string; body: { bundle_selected_variants?: { offered?: Record<string, string[]> } } }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body || '{}'));
      postCalls.push({ url, body });
      return Response.json({
        status: 'success',
        checkout_url: `https://x1.miroooo.us/${'c'.repeat(256)}/checkout/${'b'.repeat(64)}`,
      });
    }
    if (url.includes('/checkout/')) {
      const rows = [
        { quantity: 1, price: 85, variant: { id: XPAGE_VARIANTS.x1_grey } },
        { quantity: 1, price: 3, variant: { id: XPAGE_VARIANTS.package_protection } },
        { quantity: 1, price: 13, variant: { id: XPAGE_VARIANTS.x1_heads } },
        { quantity: 1, price: 0, variant: { id: XPAGE_VARIANTS.gift_card } },
      ];
      return new Response(
        `<span class="total font-semibold">$88.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(88, 0)}`
      );
    }
    return new Response(mockPublishedOffer(1, 85, 'x1', 'buy1_protection'));
  };
  try {
    const protectionItem = {
      productHandle: 'miroooo-package-protection',
      variantId: XPAGE_VARIANTS.package_protection,
      color: 'Default',
      quantity: 1,
    };
    const response = await POST(request([x1Grey, protectionItem]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(body.offerType, 'native_bundle');
    assert.ok(body.checkoutUrl);
    assert.equal(postCalls.length, 1);
    assert.ok(postCalls[0].url.includes('/create-bundle-order'));
    const offered = postCalls[0].body.bundle_selected_variants?.offered;
    assert.ok(offered?.['offered-gift-card']);
    assert.deepEqual(offered?.['offered-gift-card'], [XPAGE_VARIANTS.gift_card]);
    assert.ok(offered?.['offered-package-protection']);
    assert.deepEqual(offered?.['offered-package-protection'], [XPAGE_VARIANTS.package_protection]);
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('package protection only cart routes to packageprotection landing URL set-cart', async () => {
  const oldFetch = globalThis.fetch;
  const postCalls: Array<{ url: string; body: { bundle_selected_variants?: { offered?: Record<string, string[]> } } }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body || '{}'));
      postCalls.push({ url, body });
      return Response.json({
        status: 'success',
        checkout_url: `https://packageprotection.miroooo.us/${'a'.repeat(256)}/checkout/${'d'.repeat(64)}`,
      });
    }
    if (url.includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 3, variant: { id: XPAGE_VARIANTS.package_protection } }];
      return new Response(
        `<span class="total font-semibold">$3.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(3, 0)}`
      );
    }
    return new Response(
      `<script>"X-CSRF-Token": "test-token"; orderData.landing_page_id = "11111111-1111-1111-1111-111111111111";</script>`
    );
  };
  try {
    const protectionItem = {
      productHandle: 'miroooo-package-protection',
      variantId: XPAGE_VARIANTS.package_protection,
      color: 'Default',
      quantity: 1,
    };
    const response = await POST(request([protectionItem]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(body.offerType, 'standard_cart');
    assert.ok(body.checkoutUrl.includes('packageprotection.miroooo.us'));
    assert.equal(postCalls.length, 1);
    assert.ok(postCalls[0].url.startsWith('https://packageprotection.miroooo.us/set-cart'));
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('gift card only cart routes to giftcard landing URL set-cart', async () => {
  const oldFetch = globalThis.fetch;
  const postCalls: Array<{ url: string; body: { bundle_selected_variants?: { offered?: Record<string, string[]> } } }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body || '{}'));
      postCalls.push({ url, body });
      return Response.json({
        status: 'success',
        checkout_url: `https://giftcard.miroooo.us/${'a'.repeat(256)}/checkout/${'e'.repeat(64)}`,
      });
    }
    if (url.includes('/checkout/')) {
      const rows = [{ quantity: 1, price: 10, variant: { id: XPAGE_VARIANTS.gift_card } }];
      return new Response(
        `<span class="total font-semibold">$10.00</span><script>const order = {variants: ${JSON.stringify(rows)}};</script>${browserQuote(10, 0)}`
      );
    }
    return new Response(
      `<script>"X-CSRF-Token": "test-token"; orderData.landing_page_id = "11111111-1111-1111-1111-111111111111";</script>`
    );
  };
  try {
    const giftCardItem = {
      productHandle: 'miroooo-gift-card',
      variantId: XPAGE_VARIANTS.gift_card,
      color: 'Default',
      quantity: 1,
    };
    const response = await POST(request([giftCardItem]));
    const body = await response.json();
    assert.equal(response.status, 200, body.error);
    assert.equal(body.offerType, 'standard_cart');
    assert.ok(body.checkoutUrl.includes('giftcard.miroooo.us'));
    assert.equal(postCalls.length, 1);
    assert.ok(postCalls[0].url.startsWith('https://giftcard.miroooo.us/set-cart'));
  } finally {
    globalThis.fetch = oldFetch;
  }
});

test('KNOWN_VARIANTS maps all four water flosser variants to miroooo-water-flosser', () => {
  assert.deepEqual(KNOWN_VARIANTS[XPAGE_VARIANTS.flosser_black_7], { handle: 'miroooo-water-flosser', color: 'Black' });
  assert.deepEqual(KNOWN_VARIANTS[XPAGE_VARIANTS.flosser_black_4], { handle: 'miroooo-water-flosser', color: 'Black' });
  assert.deepEqual(KNOWN_VARIANTS[XPAGE_VARIANTS.flosser_white_7], { handle: 'miroooo-water-flosser', color: 'White' });
  assert.deepEqual(KNOWN_VARIANTS[XPAGE_VARIANTS.flosser_white_4], { handle: 'miroooo-water-flosser', color: 'White' });
});

test('water flosser is blocked in normalizeCartItems and rejected by checkout prepare', async () => {
  const flosserByHandle = { productHandle: 'flosser', color: 'Black', quantity: 1 };
  const flosserByVariant = { productHandle: 'miroooo-water-flosser', variantId: XPAGE_VARIANTS.flosser_black_7, color: 'Black', quantity: 1 };

  assert.deepEqual(normalizeCartItems([flosserByHandle]), []);
  assert.deepEqual(normalizeCartItems([flosserByVariant], false), []);
  assert.throws(() => normalizeCartItems([flosserByHandle], true), /no longer available/);
  assert.throws(() => normalizeCartItems([flosserByVariant], true), /no longer available/);

  const mock = mockStandardCheckout();
  try {
    const response = await POST(request([flosserByVariant]));
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.code, 'INVALID_CART');
    assert.match(body.error, /no longer available/);

    const variantIdOnlyResponse = await POST(request([{ variantId: XPAGE_VARIANTS.flosser_white_4, quantity: 1 }]));
    const variantIdOnlyBody = await variantIdOnlyResponse.json();
    assert.equal(variantIdOnlyResponse.status, 400);
    assert.equal(variantIdOnlyBody.code, 'INVALID_CART');
    assert.equal(mock.calls.length, 0);
  } finally {
    mock.restore();
  }
});

test('heads are sold at $13 flat ($16 compareAt), old prices are normalized, and subscriptions are rejected', async () => {
  for (const model of ['x1', 'x2'] as const) {
    const product = PRODUCTS[`miroooo-${model}-heads`];
    assert.equal(product.price, 13);
    assert.equal(product.compareAt, 16);
    assert.equal(product.formattedPrice, '$13');
    assert.equal(product.formattedCompareAt, '$16');

    for (const [quantity, oldUnitPrice] of [[1, 13], [3, 11], [6, 9]]) {
      const [item] = normalizeCartItems([{ ...head(model, quantity), unitPrice: oldUnitPrice, comparePrice: 13 }], true);
      assert.equal(item.unitPrice, 13);
      assert.equal(item.comparePrice, 16);
      const total = totals([item]);
      assert.equal(total.finalSubtotal, quantity * 13);
      assert.equal(total.totalSavings, quantity * 3);
      assert.equal(total.shipping, quantity === 6 ? 0 : 2.99);
    }
  }
  const subscriptionByTitle = { ...head('x2'), title: 'Miroooo X2 Heads Plan (Subscription)' };
  const subscriptionByOption = { ...head('x1'), purchaseOption: 'subscription' };
  assert.deepEqual(normalizeCartItems([subscriptionByTitle]), []);
  assert.deepEqual(normalizeCartItems([subscriptionByOption]), []);
  assert.throws(() => normalizeCartItems([subscriptionByTitle], true), /one-time purchase/);
  assert.throws(() => normalizeCartItems([subscriptionByOption], true), /one-time purchase/);

  const response = await POST(request([subscriptionByOption]));
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.code, 'INVALID_CART');
});

test('free tracked delivery ($59 threshold, $2.99 below) uses the after-discount subtotal', () => {
  assert.equal(totals([head('x2', 4)]).shipping, 2.99);
  assert.equal(totals([head('x2', 4)]).grandTotal, 54.99);
  assert.equal(totals([head('x2', 5)]).shipping, 0);
  assert.equal(totals([head('x2', 5)]).grandTotal, 65);
  assert.equal(totals([x2Grey], ['BLACKFRIDAY10']).shipping, 0);
  assert.equal(totals([x2Grey], ['BLACKFRIDAY10']).grandTotal, 76.5);
});
