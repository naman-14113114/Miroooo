import {
  HEADS_COMPARE_PRICE,
  HEADS_DISCOUNT_PERCENT,
  US_BRUSH_COMPARE_AT,
  US_BRUSH_PRICE,
  US_HEADS_PRICE,
  US_PAIR_PRICE,
  US_TRIPLE_PRICE,
} from '@/lib/commerce';
import { usCopy } from '@/lib/us-copy';

export interface ProductVariant {
  id: string;
  name: string;
  color: 'Grey' | 'Pink' | 'Silver' | 'Default' | 'Black' | 'White';
  swatch: string;
  image: string;
  checkoutImage: string;
  price?: number;
  compareAt?: number;
  formattedPrice?: string;
  formattedCompareAt?: string;
  discountBadge?: string;
  available?: boolean;
}

export interface BundleTier {
  quantity: 1 | 2 | 3 | 6;
  name: string;
  badge?: string;
  price: number;
  compareAt: number;
  formattedPrice: string;
  formattedCompareAt: string;
  freeHeadsCount: number;
  promoPrice?: number;
  savingText: string;
  description: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface FreeGift {
  id: string;
  name: string;
  value: number;
  formattedValue: string;
  minimumQuantity: number;
  image: string;
  subtitle: string;
}

export interface Product {
  id: string;
  handle: string;
  name: string;
  model: string;
  headline: string;
  subtitle: string;
  description: string;
  price: number;
  compareAt: number;
  formattedPrice: string;
  formattedCompareAt: string;
  rating: number;
  reviewCount: number;
  customerCount: string;
  plusBaseProductId: string;
  defaultQuantity: 1 | 2 | 3;
  variants: ProductVariant[];
  bundles: BundleTier[];
  specs: ProductSpec[];
  highlights: string[];
  gifts: FreeGift[];
  galleryImages: Array<{
    src: string;
    alt: string;
    width: number;
    height: number;
    variantColor?: 'Grey' | 'Pink' | 'Silver' | 'Black' | 'White';
  }>;
  boxContents?: string[];
  features?: Array<{
    title: string;
    description: string;
    icon?: string;
  }>;
}

const US_PRICES: Record<string, number> = {
  'miroooo-x': US_BRUSH_PRICE,
  'miroooo-x2': US_BRUSH_PRICE,
  'miroooo-water-flosser': US_BRUSH_PRICE,
  'miroooo-x1-heads': US_HEADS_PRICE,
  'miroooo-x2-heads': US_HEADS_PRICE,
  'x1-charger': 28,
  'travel-case': 31,
  'wall-mounted-dock': 15,
  'miroooo-package-protection': 3,
  'miroooo-gift-card': 10,
};

const baseProducts: Record<string, Product> = {
  'miroooo-x': {
    id: 'miroooo-x',
    handle: 'miroooo-x',
    name: 'Miroooo X1',
    model: 'X1',
    headline: 'Brushing, elevated to ritual.',
    subtitle: 'Ultra-precise 32,000 VPM acoustic sonic motor & 51g unibody chassis.',
    description:
      'Ultra-precise 32,000 VPM acoustic sonic motor, 51g featherweight unibody chassis, 3 cleaning modes, and 60-day battery life with magnetic travel case included.',
    price: US_BRUSH_PRICE,
    compareAt: US_BRUSH_COMPARE_AT,
    formattedPrice: `$${US_BRUSH_PRICE}`,
    formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675113473',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020700958563',
        name: 'Silver',
        color: 'Silver',
        available: true,
        swatch: '#e5e5e5',
        image: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-silver-retail-packaging.webp',
        checkoutImage: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-silver-retail-packaging.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
      {
        id: '1000020700958564',
        name: 'Grey',
        color: 'Grey',
        available: true,
        swatch: '#737373',
        image: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-grey-retail-packaging.webp',
        checkoutImage: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-grey-retail-packaging.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
      {
        id: '1000020700958562',
        name: 'Pink',
        color: 'Pink',
        available: true,
        swatch: '#f2a7b3',
        image: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-pink-retail-packaging.webp',
        checkoutImage: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-pink-retail-packaging.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
    ],
    bundles: [
      {
        quantity: 1,
        name: 'BUY 1',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        freeHeadsCount: 1,
        promoPrice: 76.5,
        savingText: '50% OFF',
        description: 'Includes 1 Miroooo X1 set & 1 FREE 2-Pack Brush Heads Set',
      },
      {
        quantity: 2,
        name: 'BUY 2',
        badge: 'Most Popular',
        price: US_PAIR_PRICE,
        compareAt: US_BRUSH_COMPARE_AT * 2,
        formattedPrice: `$${US_PAIR_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT * 2}`,
        freeHeadsCount: 2,
        promoPrice: 144,
        savingText: `SAVE $${US_BRUSH_COMPARE_AT * 2 - US_PAIR_PRICE}`,
        description: 'Includes 2 Miroooo X1 sets + 2 FREE 2-Pack Brush Heads Sets (4 Heads)',
      },
      {
        quantity: 3,
        name: 'BUY 3',
        badge: 'BEST VALUE',
        price: US_TRIPLE_PRICE,
        compareAt: US_BRUSH_COMPARE_AT * 3,
        formattedPrice: `$${US_TRIPLE_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT * 3}`,
        freeHeadsCount: 3,
        promoPrice: 202.5,
        savingText: `SAVE $${US_BRUSH_COMPARE_AT * 3 - US_TRIPLE_PRICE}`,
        description: 'Includes 3 Miroooo X1 sets + 3 FREE 2-Pack Brush Heads Sets (6 Heads)',
      },
    ],
    specs: [
      { label: 'Weight', value: '51g Featherweight unibody handle' },
      { label: 'Acoustic Vibrations', value: '32,000 Micro-vibrations / min' },
      { label: 'Cleaning Modes', value: '3 Modes (Clean, Soft & White)' },
      { label: 'Battery Life', value: '60+ Days on a single 2-hour USB-C charge' },
      { label: 'Waterproof Rating', value: 'IPX7 Immersion waterproof' },
      { label: 'Acoustic Noise', value: 'Whisper-quiet (<50 dB)' },
      { label: 'Smart Timer', value: '2-Minute quad-pacer with 30-second interval stutter' },
      { label: 'Bristle Filaments', value: 'DuPont™ Tynex® 3D end-rounded precision bristles' },
      { label: 'Casing Material', value: 'Aerospace-grade CNC anodized aluminum unibody' },
    ],
    highlights: [
      '32,000 VPM Sonic Motor',
      '60+ Days Battery',
      '51g Ultralight Unibody',
      'IPX7 Immersion Waterproof',
    ],
    gifts: [
      {
        id: 'gift-x1-heads',
        name: 'Free 2-Pack Replacement Heads',
        value: US_HEADS_PRICE,
        formattedValue: `$${US_HEADS_PRICE}`,
        minimumQuantity: 1,
        image: '/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp',
        subtitle: 'DuPont precision replacement heads for Miroooo X1',
      },
    ],
    galleryImages: [
      { src: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-silver-retail-packaging.webp', alt: 'Miroooo X1 Silver Sonic Toothbrush', width: 700, height: 700, variantColor: 'Silver' },
      { src: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-grey-retail-packaging.webp', alt: 'Miroooo X1 Grey Sonic Toothbrush', width: 700, height: 700, variantColor: 'Grey' },
      { src: '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-pink-retail-packaging.webp', alt: 'Miroooo X1 Pink Sonic Toothbrush', width: 700, height: 700, variantColor: 'Pink' },
      { src: '/assets_ref/x/G1.webp', alt: 'Miroooo X1 Lifestyle View', width: 700, height: 700 },
      { src: '/assets_ref/x/G2.webp', alt: 'Miroooo X1 Fine Details', width: 700, height: 700 },
    ],
    boxContents: [
      '1x Miroooo X1 sonic electric toothbrush in selected finish',
      '1x Magnetic wireless charger dock',
      '1x Fluted travel case',
      '3x DuPont™ replacement brush heads (1x extra head + 2x free gift heads)',
      '1x Protective hygiene travel cap',
      '1x USB-C fast charging cable (power adapter not included)',
      '1x Luxury presentation packaging box & user manual',
    ],
  },

  'miroooo-x2': {
    id: 'miroooo-x2',
    handle: 'miroooo-x2',
    name: 'Miroooo X2',
    model: 'X2',
    headline: 'Precision. Without the noise.',
    subtitle: 'Dynamic 45° Bass sweep vibration & smart 360° red halo pressure feedback defense.',
    description:
      'Engineered with dynamic 45° Bass sweep vibration, smart 360° red halo pressure feedback defense, aerospace aluminum unibody, 90-day battery life, and luxury magnetic travel dock.',
    price: US_BRUSH_PRICE,
    compareAt: US_BRUSH_COMPARE_AT,
    formattedPrice: `$${US_BRUSH_PRICE}`,
    formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675072187',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020700182884',
        name: 'Silver',
        color: 'Silver',
        available: true,
        swatch: '#e5e5e5',
        image: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-complete-set-packaging.webp',
        checkoutImage: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-checkout.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
      {
        id: '1000020700182883',
        name: 'Grey',
        color: 'Grey',
        available: true,
        swatch: '#737373',
        image: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-complete-set-packaging.webp',
        checkoutImage: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-checkout.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
      {
        id: '1000020700182882',
        name: 'Pink',
        color: 'Pink',
        available: true,
        swatch: '#f2a7b3',
        image: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-complete-set-packaging.webp',
        checkoutImage: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-checkout.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        discountBadge: '50% OFF',
      },
    ],
    bundles: [
      {
        quantity: 1,
        name: 'BUY 1',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_COMPARE_AT,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT}`,
        freeHeadsCount: 1,
        promoPrice: 76.5,
        savingText: '50% OFF',
        description: 'Includes 1 Miroooo X2 set & 1 FREE 2-Pack Brush Heads Set',
      },
      {
        quantity: 2,
        name: 'BUY 2',
        badge: 'Most Popular',
        price: US_PAIR_PRICE,
        compareAt: US_BRUSH_COMPARE_AT * 2,
        formattedPrice: `$${US_PAIR_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT * 2}`,
        freeHeadsCount: 2,
        promoPrice: 144,
        savingText: `SAVE $${US_BRUSH_COMPARE_AT * 2 - US_PAIR_PRICE}`,
        description: 'Includes 2 Miroooo X2 sets + 2 FREE 2-Pack Brush Heads Sets (4 Heads)',
      },
      {
        quantity: 3,
        name: 'BUY 3',
        badge: 'BEST VALUE',
        price: US_TRIPLE_PRICE,
        compareAt: US_BRUSH_COMPARE_AT * 3,
        formattedPrice: `$${US_TRIPLE_PRICE}`,
        formattedCompareAt: `$${US_BRUSH_COMPARE_AT * 3}`,
        freeHeadsCount: 3,
        promoPrice: 202.5,
        savingText: `SAVE $${US_BRUSH_COMPARE_AT * 3 - US_TRIPLE_PRICE}`,
        description: 'Includes 3 Miroooo X2 sets + 3 FREE 2-Pack Brush Heads Sets (6 Heads)',
      },
    ],
    specs: [
      { label: 'Weight', value: '51g Ultra-lightweight unibody handle' },
      { label: 'Acoustic Vibrations', value: '40,000 Micro-vibrations / min' },
      { label: 'Cleaning Motion', value: '45° Wide-angle Bass method sweep' },
      { label: 'Pressure Sensor', value: 'Smart 360° red halo ring alert & auto-throttle' },
      { label: 'Battery Life', value: '90+ Days on a single 2-hour USB-C charge' },
      { label: 'Waterproof Rating', value: 'IPX7 Full submersible & shower-proof' },
      { label: 'Cleaning Modes', value: '3 Tailored modes (Standard, Whitening, Deep Clean)' },
      { label: 'Smart Timer', value: '2-Minute quad-pacer with 30-second interval stutter' },
      { label: 'Bristle Filaments', value: 'DuPont™ precision end-rounded filaments' },
      { label: 'Casing Material', value: 'Aerospace-grade CNC anodized aluminum unibody' },
    ],
    highlights: [
      '45° Bass Sweep Motion',
      'Smart Red Halo Pressure Defense',
      '90-Day Battery Life',
      'Magnetic Floating Storage Dock',
    ],
    gifts: [
      {
        id: 'gift-x2-heads',
        name: 'Free 2-Pack Replacement Heads',
        value: US_HEADS_PRICE,
        formattedValue: `$${US_HEADS_PRICE}`,
        minimumQuantity: 2,
        image: '/assets_ref/x2/heads/B1.webp',
        subtitle: 'DuPont precision replacement heads for Miroooo X2',
      },
    ],
    galleryImages: [
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-global-dental-innovation-award.webp', alt: 'Miroooo X2 Sonic Electric Toothbrush Silver with Global Dental Innovation 2026 Award and Luxury Travel Case', width: 1200, height: 1200, variantColor: 'Silver' },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-global-dental-innovation-award.webp', alt: 'Miroooo X2 Sonic Electric Toothbrush Pink with Global Dental Innovation 2026 Award and Luxury Travel Case', width: 1200, height: 1200, variantColor: 'Pink' },
      { src: '/assets_ref/x2/gallery/b6.webp', alt: 'Miroooo X2 Sonic Electric Toothbrush Grey with Global Dental Innovation 2026 Award and Luxury Travel Case', width: 1200, height: 1200, variantColor: 'Grey' },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-upright-grip.webp', alt: 'Miroooo X2 Silver Upright Grip', width: 700, height: 700, variantColor: 'Silver' },
    ],
    boxContents: [
      '1x Miroooo X2 Flagship Sonic Electric Toothbrush Handle',
      '1x DuPont™ Precision Bass-Sweep Brush Head',
      '1x Luxury Magnetic Wall & Mirror Storage Mount',
      '1x Slim Magnetic Protective Travel Case',
      '1x USB-C High-Speed Charging Cable',
      '1x User Manual & 2-Year Warranty Card',
    ],
  },

  'miroooo-x1-heads': {
    id: 'miroooo-x1-heads',
    handle: 'miroooo-x1-heads',
    name: 'Miroooo X1 Heads (2-Pack)',
    model: 'X1 Heads',
    headline: 'Engineered exclusively for Miroooo X1.',
    subtitle: 'Micro-diamond polished DuPont filaments protecting enamel.',
    description:
      '2-pack replacement DuPont acoustic precision brush heads. Micro-diamond polished tips protect enamel and remove 10x more plaque.',
    price: US_HEADS_PRICE,
    compareAt: HEADS_COMPARE_PRICE,
    formattedPrice: `$${US_HEADS_PRICE}`,
    formattedCompareAt: `$${HEADS_COMPARE_PRICE}`,
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675471182',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020710139724',
        name: 'Default',
        color: 'Default',
        available: true,
        swatch: '#888888',
        image: '/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp',
        checkoutImage: '/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp',
      },
    ],
    bundles: [
      { quantity: 1, name: 'BUY 1', price: US_HEADS_PRICE, promoPrice: US_HEADS_PRICE, compareAt: HEADS_COMPARE_PRICE, formattedPrice: `$${US_HEADS_PRICE}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: '1 Pack (2 Brush Heads)' },
      { quantity: 3, name: 'BUY 3', badge: 'Most Popular', price: US_HEADS_PRICE * 3, promoPrice: US_HEADS_PRICE * 3, compareAt: HEADS_COMPARE_PRICE * 3, formattedPrice: `$${US_HEADS_PRICE * 3}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE * 3}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: `3 Packs (6 Brush Heads), $${US_HEADS_PRICE} per pack` },
      { quantity: 6, name: 'BUY 6', badge: 'BEST VALUE', price: US_HEADS_PRICE * 6, promoPrice: US_HEADS_PRICE * 6, compareAt: HEADS_COMPARE_PRICE * 6, formattedPrice: `$${US_HEADS_PRICE * 6}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE * 6}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: `6 Packs (12 Brush Heads), $${US_HEADS_PRICE} per pack` },
    ],
    specs: [
      { label: 'Compatibility', value: '100% Miroooo X1 acoustic linear vibration motor' },
      { label: 'Bristle Rounding Rate', value: '90%+ End-rounded micro-polished filaments' },
      { label: 'Filament Diameter', value: '0.12mm Ultra-fine DuPont bristles' },
      { label: 'Package Contents', value: '2x Miroooo X1 Replacement Heads + 2x Hygienic Travel Caps' },
    ],
    highlights: [
      'DuPont Precision Bristles',
      '100% Miroooo X1 Compatibility',
      '3-Month Optimal Hygiene Cycle',
    ],
    gifts: [],
    galleryImages: [
      { src: '/assets_ref/x/heads/miroooo-x1-dupont-replacement-brush-heads-2pack.webp', alt: 'Miroooo X1 Replacement Heads 2-Pack', width: 800, height: 800 },
      { src: '/assets_ref/x/heads/miroooo-x1-replacement-brush-head-in-hand.webp', alt: 'Miroooo X1 DuPont Replacement Brush Head In Hand', width: 800, height: 800 },
      { src: '/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp', alt: 'Miroooo X1 Replacement Heads on Bathroom Vanity Counter', width: 1254, height: 1254 },
    ],
    boxContents: [
      '2x Miroooo X1 Replacement Brush Heads',
      '2x Transparent Hygienic Travel Caps',
    ],
  },

  'miroooo-x2-heads': {
    id: 'miroooo-x2-heads',
    handle: 'miroooo-x2-heads',
    name: 'Miroooo X2 Heads (2-Pack)',
    model: 'X2 Heads',
    headline: 'Engineered exclusively for Miroooo X2 45° Bass sweep.',
    subtitle: 'Dynamic 45° oscillating drive shaft coupling with DuPont bristles.',
    description:
      '2-pack replacement DuPont precision brush heads. Designed specifically for the Miroooo X2 dynamic 45° oscillating drive shaft.',
    price: US_HEADS_PRICE,
    compareAt: HEADS_COMPARE_PRICE,
    formattedPrice: `$${US_HEADS_PRICE}`,
    formattedCompareAt: `$${HEADS_COMPARE_PRICE}`,
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675616058',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020718937117',
        name: 'Default',
        color: 'Default',
        available: true,
        swatch: '#888888',
        image: '/assets_ref/x2/heads/B1.webp',
        checkoutImage: '/assets_ref/x2/heads/B1.webp',
      },
    ],
    bundles: [
      { quantity: 1, name: 'BUY 1', price: US_HEADS_PRICE, promoPrice: US_HEADS_PRICE, compareAt: HEADS_COMPARE_PRICE, formattedPrice: `$${US_HEADS_PRICE}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: '1 Pack (2 Brush Heads)' },
      { quantity: 3, name: 'BUY 3', badge: 'Most Popular', price: US_HEADS_PRICE * 3, promoPrice: US_HEADS_PRICE * 3, compareAt: HEADS_COMPARE_PRICE * 3, formattedPrice: `$${US_HEADS_PRICE * 3}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE * 3}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: `3 Packs (6 Brush Heads), $${US_HEADS_PRICE} per pack` },
      { quantity: 6, name: 'BUY 6', badge: 'BEST VALUE', price: US_HEADS_PRICE * 6, promoPrice: US_HEADS_PRICE * 6, compareAt: HEADS_COMPARE_PRICE * 6, formattedPrice: `$${US_HEADS_PRICE * 6}`, formattedCompareAt: `$${HEADS_COMPARE_PRICE * 6}`, freeHeadsCount: 0, savingText: `${HEADS_DISCOUNT_PERCENT}% OFF`, description: `6 Packs (12 Brush Heads), $${US_HEADS_PRICE} per pack` },
    ],
    specs: [
      { label: 'Compatibility', value: '100% Miroooo X2 45° Bass sweep oscillating drive shaft' },
      { label: 'Bristle Rounding Rate', value: '90%+ End-rounded micro-polished filaments' },
      { label: 'Filament Diameter', value: '0.12mm Ultra-fine DuPont bristles' },
      { label: 'Package Contents', value: '2x Miroooo X2 Replacement Heads + 2x Hygienic Travel Caps' },
    ],
    highlights: [
      '45° Bass Sweep Coupling',
      'DuPont Precision Bristles',
      '100% Miroooo X2 Compatibility',
    ],
    gifts: [],
    galleryImages: [
      { src: '/assets_ref/x2/heads/B1.webp', alt: 'Miroooo X2 Replacement Heads 2-Pack', width: 800, height: 800 },
      { src: '/assets_ref/x2/heads/B2.webp', alt: 'Miroooo X2 Heads Dynamic Bristles', width: 800, height: 800 },
    ],
    boxContents: [
      '2x Miroooo X2 Replacement Brush Heads',
      '2x Transparent Hygienic Travel Caps',
    ],
  },

  'wall-mounted-dock': {
    id: 'wall-mounted-dock',
    handle: 'wall-mounted-dock',
    name: 'Miroooo Magnetic Wall Mounted Dock',
    model: 'Wall Mount Dock',
    headline: 'Floating magnetic wall storage for Miroooo.',
    subtitle: 'Effortless bathroom mirror & tile mounting.',
    description:
      'Floating magnetic wall storage dock for Miroooo X1 & Miroooo X2 Sonic Electric Toothbrushes. Features 3M Command™ damage-free adhesive backing and aerospace polymer magnetic core for effortless mirror and tile mounting.',
    price: 15,
    compareAt: 15,
    formattedPrice: '$15',
    formattedCompareAt: '',
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675616059',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020718937118',
        name: 'Default',
        color: 'Default',
        available: false,
        swatch: '#888888',
        image: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-wall-mounted.webp',
        checkoutImage: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-wall-mounted.webp',
        price: 15,
        compareAt: 15,
        formattedPrice: '$15',
        formattedCompareAt: '',
      },
    ],
    bundles: [],
    specs: [
      { label: 'Compatibility', value: 'Miroooo X1 & Miroooo X2 Sonic Electric Toothbrushes' },
      { label: 'Mounting', value: '3M Command™ damage-free adhesive backing' },
      { label: 'Material', value: 'High-grade aerospace polymer with magnetic docking core' },
      { label: 'Dimensions', value: '42mm x 38mm x 18mm (18g)' },
    ],
    highlights: [
      '3M Command™ Damage-Free Adhesive Backing',
      'High-Grade Aerospace Magnetic Docking Core',
      'Miroooo X1 & X2 Universal Compatibility',
      'Minimalist Bathroom Space-Saving Floating Design',
    ],
    gifts: [],
    galleryImages: [
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-wall-mounted.webp', alt: 'Miroooo Magnetic Wall Mounted Dock Storage', width: 800, height: 800 },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-wall-mounted-dock-storage.webp', alt: 'Miroooo Magnetic Wall Mounted Dock Storage Cradle', width: 800, height: 800 },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-wall-mounted-storage.webp', alt: 'Miroooo Wall Mounted Dock Grey Storage', width: 800, height: 800 },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-wall-mounted-storage.webp', alt: 'Miroooo Wall Mounted Dock Pink Storage', width: 800, height: 800 },
    ],
    boxContents: [
      '1x Miroooo Magnetic Wall & Mirror Storage Mount',
      '1x 3M Command™ Damage-Free Adhesive Strip',
      '1x Quick Installation & Surface Guide',
    ],
  },

  'travel-case': {
    id: 'travel-case',
    handle: 'travel-case',
    name: 'Miroooo Luxury Magnetic Travel Case',
    model: 'Travel Case',
    headline: 'Slim, magnetic travel protection for Miroooo.',
    subtitle: 'Ventilated acoustic travel pod.',
    description:
      'Slim, magnetic travel protection for Miroooo sonic electric toothbrushes. Features quad-magnetic snap closure, micro-ventilation ports, and matte soft-touch impact-resistant casing engineered to hold 1 handle and 1 brush head securely.',
    price: 31,
    compareAt: 31,
    formattedPrice: '$31',
    formattedCompareAt: '',
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675616060',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020718937119',
        name: 'Default',
        color: 'Default',
        available: false,
        swatch: '#888888',
        image: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-luxury-travel-case-lifestyle.webp',
        checkoutImage: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-luxury-travel-case-lifestyle.webp',
        price: 31,
        compareAt: 31,
        formattedPrice: '$31',
        formattedCompareAt: '',
      },
    ],
    bundles: [],
    specs: [
      { label: 'Compatibility', value: 'Miroooo X1 & Miroooo X2 Handles + 1 Brush Head' },
      { label: 'Closure', value: 'Quad-magnetic snap closure with micro-ventilation ports' },
      { label: 'Material', value: 'Matte soft-touch impact-resistant casing' },
      { label: 'Dimensions', value: '215mm x 35mm x 28mm (62g)' },
    ],
    highlights: [
      'Quad-Magnetic Snap Closure',
      'Micro-Ventilation Acoustic Air Ports',
      'Matte Soft-Touch Impact-Resistant Shell',
      'Holds 1 Miroooo Handle + 1 Brush Head',
    ],
    gifts: [],
    galleryImages: [
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-luxury-travel-case-lifestyle.webp', alt: 'Miroooo Luxury Magnetic Travel Case Lifestyle', width: 800, height: 800 },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-ventilated-travel-case.webp', alt: 'Miroooo Ventilated Magnetic Travel Case', width: 800, height: 800 },
      { src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-handbag-travel-case.webp', alt: 'Miroooo Travel Case Handbag Portability', width: 800, height: 800 },
      { src: '/assets_ref/x2/miroooo-x2-sonic-electric-toothbrush-portable-luxury-travel-case.webp', alt: 'Miroooo Portable Luxury Travel Case', width: 800, height: 800 },
    ],
    boxContents: [
      '1x Miroooo Luxury Magnetic Travel Case',
      '1x Micro-Ventilated Interior Cushion Insert',
    ],
  },

  'x1-charger': {
    id: 'x1-charger',
    handle: 'x1-charger',
    name: 'Miroooo X1 Charging Dock',
    model: 'X1 Charging Dock',
    headline: 'High-speed magnetic inductive charging dock.',
    subtitle: 'Fast 2-hour full charge for 60+ days battery.',
    description:
      'High-speed magnetic inductive charging dock exclusively for Miroooo X1 Sonic Electric Toothbrush. Features fast 2-hour full charge delivering 60+ days of battery, integrated 1.0m braided USB cable, and complete multi-surge safety protection.',
    price: 28,
    compareAt: 28,
    formattedPrice: '$28',
    formattedCompareAt: '',
    rating: 4.9,
    reviewCount: 4275,
    customerCount: '4,275',
    plusBaseProductId: '1000000675616061',
    defaultQuantity: 1,
    variants: [
      {
        id: '1000020718937120',
        name: 'Default',
        color: 'Default',
        available: false,
        swatch: '#888888',
        image: '/assets_ref/x/gallery/miroooo-x1-charging-dock.webp',
        checkoutImage: '/assets_ref/x/gallery/miroooo-x1-charging-dock.webp',
        price: 28,
        compareAt: 28,
        formattedPrice: '$28',
        formattedCompareAt: '',
      },
    ],
    bundles: [],
    specs: [
      { label: 'Compatibility', value: 'Miroooo X1 Sonic Electric Toothbrush exclusively' },
      { label: 'Cable', value: 'Integrated 1.0m braided USB-A to magnetic inductive dock' },
      { label: 'Input', value: '5V/1A USB fast charging' },
      { label: 'Safety', value: 'Over-voltage, short-circuit and temperature surge protection' },
    ],
    highlights: [
      'High-Speed Magnetic Inductive Charging Base',
      'Fast 2-Hour Full Charge (60+ Days Battery)',
      'Integrated 1.0m Braided USB-A Cable',
      'Over-Voltage, Short-Circuit & Thermal Protection',
    ],
    gifts: [],
    galleryImages: [
      { src: '/assets_ref/x/gallery/miroooo-x1-charging-dock.webp', alt: 'Miroooo X1 Charging Dock Receptacle and USB Cable', width: 800, height: 800 },
      { src: '/assets_ref/x/gallery/MIROOOO-toothbrush-on-white-charging-dock.png', alt: 'Miroooo Toothbrush on White Charging Dock', width: 800, height: 800 },
      { src: '/assets_ref/x/gallery/Rose-gold-toothbrush-on-MIROOOO-charging-dock.png', alt: 'Rose Gold Toothbrush on Miroooo Charging Dock', width: 800, height: 800 },
      { src: '/assets_ref/x/gallery/White-toothbrush-with-subtle-MIROOOO-dock-logo.webp', alt: 'White Toothbrush with Subtle Miroooo Dock Logo', width: 800, height: 800 },
    ],
    boxContents: [
      '1x Miroooo X1 Magnetic Inductive Fast Charging Dock',
      '1x Integrated 1.0m Braided USB-A Cable',
      '1x Safety & Charging Manual',
    ],
  },

  'miroooo-gift-card': {
    id: 'miroooo-gift-card',
    handle: 'miroooo-gift-card',
    name: 'Miroooo Gift Card',
    model: 'Gift Card',
    headline: 'Official Miroooo Digital Gift Card.',
    subtitle: 'Digital gift card delivered instantly via email.',
    description:
      'Official Miroooo digital voucher delivered instantly via email. Expires in 3 months and valid across all Miroooo electric toothbrushes, replacement brush heads, and oral accessories.',
    price: 10,
    compareAt: 10,
    formattedPrice: '$10',
    formattedCompareAt: '',
    rating: 5.0,
    reviewCount: 320,
    customerCount: '320',
    plusBaseProductId: 'a2f687d2-56cd-4709-95a5-e6d280070c18',
    defaultQuantity: 1,
    variants: [
      {
        id: 'a2f687d5-32cc-427c-81f1-5d153911e592',
        name: 'Default',
        color: 'Default',
        available: true,
        swatch: '#111111',
        image: '/assets_ref/gifts/miroooo-x2-silver-digital-gift-card.webp',
        checkoutImage: '/assets_ref/gifts/miroooo-x2-silver-digital-gift-card.webp',
      },
    ],
    bundles: [
      {
        quantity: 1,
        name: '1x Gift Card',
        price: 10,
        compareAt: 0,
        formattedPrice: '$10',
        formattedCompareAt: '',
        freeHeadsCount: 0,
        promoPrice: 10,
        savingText: '',
        description: 'Miroooo Gift Card ($10)',
      },
    ],
    specs: [
      { label: 'Delivery', value: 'Instant digital delivery to recipient email' },
      { label: 'Expiration', value: 'Expires in 3 months' },
      { label: 'Redemption', value: 'Valid site-wide on all Miroooo products and replacement heads' },
    ],
    highlights: [
      'Instant Email Delivery',
      'Expires in 3 Months',
      'Site-Wide Redemption',
    ],
    gifts: [],
    galleryImages: [
      {
        src: '/assets_ref/gifts/miroooo-x2-silver-digital-gift-card.webp',
        alt: 'Miroooo official digital gift card $10 voucher',
        width: 800,
        height: 800,
      },
    ],
  },

  'miroooo-package-protection': {
    id: 'miroooo-package-protection',
    handle: 'miroooo-package-protection',
    name: 'Miroooo Package Protection',
    model: 'Package Protection',
    headline: 'Complete transit damage, loss, and theft guarantee.',
    subtitle: 'Priority zero-hassle replacement coverage in transit.',
    description:
      'Complete transit damage, loss, and theft guarantee for your Miroooo order with expedited zero-cost unit replacement.',
    price: 3,
    compareAt: 3,
    formattedPrice: '$3',
    formattedCompareAt: '',
    rating: 5.0,
    reviewCount: 940,
    customerCount: '940',
    plusBaseProductId: 'a2f6df9e-faf7-438b-a65a-da26ee25ce03',
    defaultQuantity: 1,
    variants: [
      {
        id: 'a2f6dfa1-50ae-46c9-a88e-fdb563e124a2',
        name: 'Default',
        color: 'Default',
        available: true,
        swatch: '#111111',
        image: '/assets_ref/gifts/miroooo-package-protection-transit-guarantee.webp',
        checkoutImage: '/assets_ref/gifts/miroooo-package-protection-transit-guarantee.webp',
      },
    ],
    bundles: [
      {
        quantity: 1,
        name: '1x Package Protection',
        price: 3,
        compareAt: 0,
        formattedPrice: '$3',
        formattedCompareAt: '',
        freeHeadsCount: 0,
        promoPrice: 3,
        savingText: '',
        description: 'Miroooo Package Protection ($3)',
      },
    ],
    specs: [
      { label: 'Coverage', value: 'Transit damage, lost shipments, and doorstep package theft' },
      { label: 'Replacement', value: 'Instant brand-new replacement unit with expedited dispatch' },
      { label: 'Claim Process', value: 'Hassle-free 24/7 dedicated priority resolution' },
    ],
    highlights: [
      'Complete Transit Damage & Theft Protection',
      'Expedited Zero-Cost Unit Replacement Promise',
      '24/7 Dedicated Priority Support Resolution',
    ],
    gifts: [],
    galleryImages: [
      {
        src: '/assets_ref/gifts/miroooo-package-protection-transit-guarantee.webp',
        alt: 'Miroooo official transit guarantee package protection',
        width: 800,
        height: 800,
      },
    ],
  },

  'miroooo-water-flosser': {
    id: 'miroooo-water-flosser',
    handle: 'miroooo-water-flosser',
    name: 'Miroooo Water Flosser',
    model: 'Water Flosser',
    headline: 'Deep interdental precision, engineered.',
    subtitle: 'High-frequency 2,000 pulses/min piston pump & 138 PSI deep plaque removal.',
    description:
      'Featuring a medical-grade piston pump delivering 60–138 PSI pressurized micro-jets, 4 cleaning modes, 320ml high-capacity reservoir, and 60-day battery life with IPX7 waterproof unibody.',
    price: US_BRUSH_PRICE,
    compareAt: US_BRUSH_PRICE,
    formattedPrice: `$${US_BRUSH_PRICE}`,
    formattedCompareAt: '',
    rating: 4.9,
    reviewCount: 3840,
    customerCount: '3,840',
    plusBaseProductId: 'a2f69a15-e357-403b-a11c-b3912eb49b1d',
    defaultQuantity: 1,
    variants: [
      {
        id: 'a2f69a19-e45d-48ab-9d9d-8f837f327b23',
        name: 'Black (7 Nozzles)',
        color: 'Black',
        swatch: '#1a1a1a',
        image: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp',
        checkoutImage: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_PRICE,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: '',
        discountBadge: '',
      },
      {
        id: 'a2f69a19-d524-4360-b333-91a4fd350f2d',
        name: 'Black (4 Nozzles)',
        color: 'Black',
        swatch: '#1a1a1a',
        image: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp',
        checkoutImage: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_PRICE,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: '',
        discountBadge: '',
      },
      {
        id: 'a2f69a19-c917-4de3-9d64-3db9502ee9a6',
        name: 'White (7 Nozzles)',
        color: 'White',
        swatch: '#f5f5f5',
        image: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp',
        checkoutImage: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_PRICE,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: '',
        discountBadge: '',
      },
      {
        id: 'a2f69a19-b908-40c1-8214-2b6922aa4617',
        name: 'White (4 Nozzles)',
        color: 'White',
        swatch: '#f5f5f5',
        image: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp',
        checkoutImage: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_PRICE,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: '',
        discountBadge: '',
      },
    ],
    bundles: [
      {
        quantity: 1,
        name: 'BUY 1',
        price: US_BRUSH_PRICE,
        compareAt: US_BRUSH_PRICE,
        formattedPrice: `$${US_BRUSH_PRICE}`,
        formattedCompareAt: '',
        freeHeadsCount: 0,
        promoPrice: US_BRUSH_PRICE,
        savingText: '',
        description: 'Includes 1 Miroooo Water Flosser & Free $10 Gift Card',
      },
      {
        quantity: 2,
        name: 'BUY 2',
        badge: 'Save 10%',
        price: US_BRUSH_PRICE * 2,
        compareAt: US_BRUSH_PRICE * 2,
        formattedPrice: `$${US_BRUSH_PRICE * 2}`,
        formattedCompareAt: '',
        freeHeadsCount: 0,
        promoPrice: US_BRUSH_PRICE * 2,
        savingText: '',
        description: 'Includes 2 Miroooo Water Flosser sets & Free Gifts',
      },
      {
        quantity: 3,
        name: 'BUY 3',
        badge: 'Best Value',
        price: US_BRUSH_PRICE * 3,
        compareAt: US_BRUSH_PRICE * 3,
        formattedPrice: `$${US_BRUSH_PRICE * 3}`,
        formattedCompareAt: '',
        freeHeadsCount: 0,
        promoPrice: US_BRUSH_PRICE * 3,
        savingText: '',
        description: 'Includes 3 Miroooo Water Flosser sets & Free Gifts',
      },
    ],
    specs: [
      { label: 'Rated Power', value: '5W' },
      { label: 'Battery Capacity', value: '2000mAh' },
      { label: 'Battery Life', value: '60+ days' },
      { label: 'Pump Type', value: 'Medical-grade high-frequency piston pump' },
      { label: 'Waterproof Rating', value: 'IPX7 Immersion waterproof unibody' },
      { label: 'Charging Time', value: '3 Hours fast USB Type-C charging' },
      { label: 'Water Tank Capacity', value: '320ml High-capacity detachable reservoir' },
      { label: 'Rated Water Pressure', value: '60–138 PSI Pressurized micro-jets' },
      { label: 'Operating Modes', value: '4 Modes (Normal, Soft, Pulse, Custom)' },
      { label: 'Pulse Frequency', value: '1,800–2,000 Pulses / minute' },
    ],
    highlights: [
      '2,000 Pulses/min Piston Pump',
      '60–138 PSI Precision Micro-Jets',
      '320ml High-Capacity Tank',
      '60-Day Battery & IPX7 Waterproof',
    ],
    gifts: [
      {
        id: 'gift-card-10',
        name: 'Free Miroooo Gift Card',
        value: 10.0,
        formattedValue: '$10',
        minimumQuantity: 1,
        image: '/assets_ref/gifts/miroooo-x2-silver-digital-gift-card.webp',
        subtitle: '$10 digital gift card delivered with your order',
      },
    ],
    galleryImages: [
      {
        src: '/assets_ref/flosser/gallery/miroooo-water-flosser-premium-black-white-duo-uk.webp',
        alt: 'Miroooo Water Flosser Black and White Duo Studio View - US',
        width: 1200,
        height: 1200,
      },
      {
        src: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp',
        alt: 'Miroooo Cordless Water Flosser Matte Black on Natural Ivory Stone - US',
        width: 1200,
        height: 1200,
        variantColor: 'Black',
      },
      {
        src: '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp',
        alt: 'Miroooo Cordless Water Flosser Pearl White on Architectural Porcelain Pedestal - US',
        width: 1200,
        height: 1200,
        variantColor: 'White',
      },
      {
        src: '/assets_ref/flosser/gallery/miroooo-water-flosser-black-7-attachments-precision-kit-uk.webp',
        alt: 'Miroooo Water Flosser 7 Specialized Precision Dental Nozzles Kit - US',
        width: 1200,
        height: 1200,
      },
    ],
    boxContents: [
      '1x Miroooo Water Flosser unit in selected finish',
      '7x Precision dental nozzles (or 4x based on selected set)',
      '1x USB Type-C fast charging cable',
      '1x Free Miroooo Gift Card ($10 complimentary voucher)',
      '1x User manual & warranty documentation',
    ],
  },
};

export const PRODUCTS: Record<string, Product> = Object.fromEntries(
  Object.entries(baseProducts).map(([handle, product]) => {
    const price = US_PRICES[handle];
    if (price === undefined) throw new Error('Missing US price for ' + handle);
    return [
      handle,
      {
        ...product,
        description: usCopy(product.description),
        subtitle: usCopy(product.subtitle),
        highlights: product.highlights.map(usCopy),
        specs: product.specs.map((spec) => ({ ...spec, value: usCopy(spec.value) })),
        bundles: product.bundles.map((tier) => ({ ...tier, description: usCopy(tier.description) })),
        boxContents: product.boxContents?.map(usCopy),
      },
    ];
  })
);

export function getDefaultBrushColor(): 'Silver' {
  return 'Silver';
}

export function getProduct(handle: string): Product | undefined {
  if (handle === 'miroooo_x1') return PRODUCTS['miroooo-x'];
  if (handle === 'miroooo_x2') return PRODUCTS['miroooo-x2'];
  if (
    handle === 'miroooo-water-flosser' ||
    handle === 'miroooo_water_flosser' ||
    handle === 'water-flosser' ||
    handle === 'water_flosser' ||
    handle === 'flosser'
  ) {
    return PRODUCTS['miroooo-water-flosser'];
  }
  if (handle === 'wall_mounted_dock') return PRODUCTS['wall-mounted-dock'];
  if (handle === 'travel_case') return PRODUCTS['travel-case'];
  if (handle === 'x1_charger' || handle === 'miroooo-x1-charging-dock' || handle === 'x1-charging-dock' || handle === 'charging-dock') return PRODUCTS['x1-charger'];
  if (handle === 'miroooo_gift_card' || handle === 'gift_card' || handle === 'gift-card' || handle === 'giftcard') return PRODUCTS['miroooo-gift-card'];
  if (handle === 'miroooo_package_protection' || handle === 'package_protection' || handle === 'package-protection' || handle === 'packageprotection') return PRODUCTS['miroooo-package-protection'];
  return PRODUCTS[handle];
}

export const ALL_PRODUCTS: Product[] = Object.values(PRODUCTS);

export function getAllProducts(): Product[] {
  return ALL_PRODUCTS;
}

export function getBrushes(): Product[] {
  return [PRODUCTS['miroooo-x2'], PRODUCTS['miroooo-x']];
}

export function getFlossers(): Product[] {
  return [PRODUCTS['miroooo-water-flosser']];
}

export function getAccessories(): Product[] {
  return [
    PRODUCTS['wall-mounted-dock'],
    PRODUCTS['travel-case'],
    PRODUCTS['x1-charger'],
    PRODUCTS['miroooo-x2-heads'],
    PRODUCTS['miroooo-x1-heads'],
    PRODUCTS['miroooo-gift-card'],
    PRODUCTS['miroooo-package-protection'],
  ];
}
