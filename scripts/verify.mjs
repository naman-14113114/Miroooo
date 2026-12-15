import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';

const root = process.cwd();
const failures = [];
let checks = 0;
const check = (condition, message) => { checks++; if (!condition) failures.push(message); };
const read = (path) => readFileSync(join(root, path), 'utf8');
const walk = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name);
  return entry.isDirectory() ? walk(path) : [path];
});

const routes = [
  'page', 'shop/page', 'all-products/page', 'cart/page',
  'products/miroooo-x/page', 'products/miroooo-x2/page',
  'products/miroooo-x1-heads/page', 'products/miroooo-x2-heads/page',
  'pages/about-us/page', 'pages/contact-us/page', 'pages/faqs/page',
  'pages/dentalcare-quiz/page', 'pages/smile-coach/page', 'pages/order-tracking/page',
  'policies/privacy-policy/page', 'policies/return-policy/page',
  'policies/refund-policy/page', 'policies/shipping-policy/page',
  'policies/terms-of-service/page', 'policies/cookies-policy/page',
  'policies/delivery-returns/page', 'policies/warranty/page',
  'guides/page',
];
for (const route of routes) check(existsSync(join(root, 'apps/uk/src/app', `${route}.tsx`)), `UK TSX route: /${route.replace(/\/page$/, '')}`);
const ukFiles = walk(join(root, 'apps/uk/src'));
const ukSource = ukFiles.filter((path) => /\.(?:tsx?|css)$/.test(path));
check(!ukFiles.some((path) => path.endsWith('.html')), 'UK pages remain React/TypeScript routes');
const publicRoot = join(root, 'apps/uk/public');
for (const file of ukSource) {
  const content = readFileSync(file, 'utf8');
  for (const match of content.matchAll(/["'](\/(?:assets_ref|assets|gallery_orig)\/[^"'?#]+\.(?:avif|gif|jpe?g|mp4|png|svg|webm|webp))["']/gi)) {
    const target = join(publicRoot, match[1].slice(1));
    check(existsSync(target) && statSync(target).size > 0, `UK asset: ${relative(root, file)} -> ${match[1]}`);
  }
}
const products = read('apps/uk/src/data/products.ts');
const commerce = read('apps/uk/src/lib/commerce.ts');
const cart = read('apps/uk/src/lib/cart.ts');
for (const value of ['US_BRUSH_PRICE', 'US_BRUSH_COMPARE_AT', 'US_PAIR_PRICE', 'US_TRIPLE_PRICE', 'freeHeadsCount: 2']) {
  check(products.includes(value), `Current US USD offer symbol: ${value}`);
}
for (const value of ['US_BRUSH_PRICE = 85', 'US_BRUSH_COMPARE_AT = 169', 'US_HEADS_PRICE = 13', 'US_FREE_SHIPPING_THRESHOLD_CENTS = 5900']) {
  check(commerce.includes(value), `Current US USD commerce value: ${value}`);
}
for (const value of ['normalizeCartItems', 'Math.round(brushSubtotal * promoPercent) / 100', 'US_PAIR_PRICE', 'US_TRIPLE_PRICE']) {
  check(cart.includes(value), `Canonical cart rule: ${value}`);
}
const checkout = read('apps/uk/src/app/api/checkout/prepare/route.ts');
const checkoutAdapter = read('apps/uk/src/lib/checkout.ts');
check(checkout.includes('prepareUSCheckout') && checkoutAdapter.includes('assertCheckoutOrderQuote'), 'US checkout compares the generated live USD order');
for (const clip of ['miroooo-x1-sonic-electric-toothbrush-unboxing-customer-reel', 'miroooo-x1-sonic-electric-toothbrush-complete-unboxing-reel', 'miroooo-8', 'V4', 'miroooo-6', 'miroooo-5']) {
  const poster = join(publicRoot, 'assets_ref/x/reels', `${clip}-poster.webp`);
  check(existsSync(poster) && statSync(poster).size > 0, `UK reel poster: ${clip}`);
}
check(checkout.includes('PRICE_MISMATCH'), 'UK checkout reports price mismatch');
check(read('apps/uk/src/context/CartContext.tsx').includes('setCheckoutError'), 'UK cart displays checkout failures');
check(read('apps/uk/src/styles/globals.css').includes('@import "tailwindcss"'), 'UK Tailwind stylesheet configured');
check(existsSync(join(root, 'apps/uk/postcss.config.mjs')), 'UK PostCSS configured');

if (failures.length) {
  console.error(`UK verification failed (${failures.length}/${checks}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}
console.log(`UK verification passed: ${checks} checks.`);
