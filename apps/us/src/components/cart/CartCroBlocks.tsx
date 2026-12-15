"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Plus, Star, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";
import {
  formatPriceAmount,
  secondBrushOfferDetails,
  brushPromoPercent,
} from "@/lib/cart";

const PDP_SWATCH_ORDER = ["Grey", "Pink", "Silver"] as const;

const X2_HERO_IMAGES: Record<string, string> = {
  Silver: "/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-global-dental-innovation-award.webp",
  Pink: "/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-global-dental-innovation-award.webp",
  Grey: "/assets_ref/x2/gallery/b6.webp",
};

export function freeShippingThresholdAmount() {
  return 59;
}

export function PdpColorSwatches({
  selectedColor,
  onSelect,
  groupLabel,
  showLabel = true,
}: {
  selectedColor: string;
  onSelect: (color: string) => void;
  groupLabel: string;
  showLabel?: boolean;
}) {
  return (
    <div className="miroooo-pdp-swatch-row">
      {showLabel && (
        <span className="miroooo-pdp-swatch-label">
          Color: <strong>{selectedColor}</strong>
        </span>
      )}
      <div className="brush-color-swatches" role="group" aria-label={groupLabel}>
        {PDP_SWATCH_ORDER.map((col) => (
          <button
            key={col}
            type="button"
            data-color={col}
            aria-label={col}
            title={col}
            aria-pressed={selectedColor === col}
            className={`color-swatch-btn swatch-${col.toLowerCase()}${selectedColor === col ? " is-active" : ""}`}
            onClick={() => onSelect(col)}
          />
        ))}
      </div>
    </div>
  );
}

export function CartRewardsProgress({ variant }: { variant: "drawer" | "page" }) {
  const { totals } = useCart();
  const threshold = freeShippingThresholdAmount();
  const offer = secondBrushOfferDetails();
  const brushCount = totals.x1Count + totals.x2Count;
  const freeShippingUnlocked = totals.finalSubtotal >= threshold || totals.shipping === 0;
  const secondBrushUnlocked = brushCount >= 2;
  const giftsUnlocked = brushCount > 0 || totals.unlockedGiftsCount > 0;
  const bundleTotal = offer.firstPrice * 2 - offer.savings;

  const fillPercent = secondBrushUnlocked
    ? 100
    : freeShippingUnlocked
    ? 66
    : giftsUnlocked || totals.finalSubtotal > 0
    ? Math.max(22, Math.min(58, Math.round((totals.finalSubtotal / threshold) * 58)))
    : 10;

  const remainingForShipping = Math.max(0, Number((threshold - totals.finalSubtotal).toFixed(2)));

  let title = "Unlock Your VIP Rewards";
  let subtitle = "";
  let badge = "VIP";

  if (secondBrushUnlocked) {
    title = "VIP Bundle Unlocked";
    subtitle = `Free tracked delivery + ${formatPriceAmount(totals.bundlePromoDiscount || offer.savings)} extra brush saving active`;
    badge = "3/3";
  } else if (brushCount === 1 && freeShippingUnlocked) {
    title = "Free Delivery Unlocked";
    subtitle = `Add an extra brush to save ${formatPriceAmount(offer.savings)} (2-brush bundle ${formatPriceAmount(bundleTotal)})`;
    badge = "2/3";
  } else if (!freeShippingUnlocked) {
    title = `Add ${formatPriceAmount(remainingForShipping)} for Free Delivery`;
    subtitle = `Free tracked shipping on orders ${formatPriceAmount(threshold)}+`;
    badge = `${giftsUnlocked ? 1 : 0}/3`;
  } else {
    title = "Free Tracked Delivery Unlocked";
    subtitle = `Add a toothbrush to unlock free gifts & ${formatPriceAmount(offer.savings)} extra 2-brush savings`;
    badge = "2/3";
  }

  return (
    <div className={`miroooo-cro-progress miroooo-cro-progress--${variant}`}>
      <div className="rewards-card-header" style={{ marginBottom: variant === "drawer" ? "10px" : "14px" }}>
        <div>
          <h3 className="rewards-card-title">{title}</h3>
          <p className="rewards-card-subtitle">{subtitle}</p>
        </div>
        <span className="rewards-card-badge">{badge}</span>
      </div>
      <div className="rewards-progress-track-wrap" style={{ margin: variant === "drawer" ? "10px 0 2px" : "14px 0 4px" }}>
        <div className="rewards-progress-line-bg" />
        <div className="rewards-progress-line-fill" style={{ width: `${fillPercent}%` }} />
        <div className={`rewards-progress-step${giftsUnlocked ? " is-unlocked" : ""}`}>
          <div className="rewards-progress-node">
            {giftsUnlocked ? <Check size={13} strokeWidth={2.8} /> : "1"}
          </div>
          <div className="rewards-progress-label">Free Gifts</div>
        </div>
        <div className={`rewards-progress-step${freeShippingUnlocked ? " is-unlocked" : ""}`}>
          <div className="rewards-progress-node">
            {freeShippingUnlocked ? <Check size={13} strokeWidth={2.8} /> : "2"}
          </div>
          <div className="rewards-progress-label">Free Shipping</div>
        </div>
        <div className={`rewards-progress-step${secondBrushUnlocked ? " is-unlocked" : ""}`}>
          <div className="rewards-progress-node">
            {secondBrushUnlocked ? <Check size={13} strokeWidth={2.8} /> : "3"}
          </div>
          <div className="rewards-progress-label">
            2nd Brush {formatPriceAmount(offer.savings)} Off
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartSecondBrushOffer({ variant }: { variant: "drawer" | "page" }) {
  const { items, totals, addItem } = useCart();
  const brushCount = totals.x1Count + totals.x2Count;
  const offer = secondBrushOfferDetails();

  const existingBrush = items.find(
    (item) => item.productHandle === "miroooo-x2" || item.productHandle === "miroooo-x",
  );
  const matchedHandle: "miroooo-x2" | "miroooo-x" =
    existingBrush?.productHandle === "miroooo-x" ? "miroooo-x" : "miroooo-x2";
  const defaultColor = existingBrush?.color === "Silver" ? "Pink" : "Silver";
  const [selectedColor, setSelectedColor] = useState<string>(defaultColor);

  if (brushCount !== 1 || !existingBrush) return null;

  const product = PRODUCTS[matchedHandle];
  const selectedVariant =
    product.variants.find((v) => v.color.toLowerCase() === selectedColor.toLowerCase()) ||
    product.variants[0];

  const bundleTotal = offer.firstPrice * 2 - offer.savings;
  const regularTwoPrice = offer.firstPrice * 2;
  const topLine = `${formatPriceAmount(offer.savings)} OFF`;
  const subLine = `${offer.comparePercent}% OFF`;
  const thumbSrc =
    matchedHandle === "miroooo-x2"
      ? X2_HERO_IMAGES[selectedVariant.color] || selectedVariant.image
      : selectedVariant.image;

  return (
    <section
      className={`miroooo-second-brush-card miroooo-second-brush-card--${variant}`}
      aria-label="Add Extra Brush Offer"
      id={variant === "page" ? "cart-second-brush-offer" : undefined}
    >
      <div className="tier-popular-badge-wrap badge-popular miroooo-extra-brush-seal">
        <div className="tier-popular-seal">
          <svg width="90" height="58" viewBox="0 0 90 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M 85.0 28.0 Q 80.2 31.2 83.0 35.1 Q 76.8 37.3 77.4 41.5 Q 70.2 42.5 68.5 46.6 Q 61.2 46.3 57.4 49.9 Q 50.6 48.2 45.0 51.0 Q 39.4 48.2 32.6 49.9 Q 28.8 46.3 21.5 46.6 Q 19.8 42.5 12.6 41.5 Q 13.2 37.3 7.0 35.1 Q 9.8 31.2 5.0 28.0 Q 9.8 24.8 7.0 20.9 Q 13.2 18.7 12.6 14.5 Q 19.8 13.5 21.5 9.4 Q 28.8 9.7 32.6 6.1 Q 39.4 7.8 45.0 5.0 Q 50.6 7.8 57.4 6.1 Q 61.2 9.7 68.5 9.4 Q 70.2 13.5 77.4 14.5 Q 76.8 18.7 83.0 20.9 Q 80.2 24.8 85.0 28.0 Z" fill="#22c55e" />
            <ellipse cx="45" cy="28" rx="34" ry="18.5" stroke="rgba(255, 255, 255, 0.45)" strokeWidth="0.9" strokeDasharray="2 1.5" fill="none" />
            <text x="45" y="25" textAnchor="middle" fill="#ffffff" fontFamily="'Inter', -apple-system, sans-serif" fontSize="13.5" fontWeight="900" letterSpacing="0.2">{topLine}</text>
            <text x="45" y="39" textAnchor="middle" fill="#ffffff" fontFamily="'Inter', -apple-system, sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="0.5">{subLine}</text>
          </svg>
        </div>
      </div>

      <div className="miroooo-second-brush-card__eyebrow">
        <span>ADD EXTRA BRUSH</span>
      </div>

      <div className="miroooo-second-brush-card__body">
        <Link
          href={`/products/${matchedHandle}?color=${selectedVariant.color}`}
          className="miroooo-second-brush-media"
        >
          <img
            src={thumbSrc}
            alt={`${product.name} - ${selectedVariant.color}`}
            className="miroooo-second-brush-thumb"
            width={variant === "drawer" ? 64 : 76}
            height={variant === "drawer" ? 64 : 76}
          />
        </Link>
        <div className="miroooo-second-brush-main">
          <h3 className="miroooo-second-brush-title">
            Add Another {matchedHandle === "miroooo-x2" ? "Miroooo X2" : "Miroooo X1"}
          </h3>
          <p className="miroooo-second-brush-sub">
            Get a 2-brush bundle for <strong>{formatPriceAmount(bundleTotal)}</strong> instead of{" "}
            {formatPriceAmount(regularTwoPrice)} — extra {formatPriceAmount(offer.savings)} savings applied automatically.
          </p>

          <div className="miroooo-second-brush-controls">
            <PdpColorSwatches
              selectedColor={selectedVariant.color}
              onSelect={setSelectedColor}
              groupLabel="Select finish for extra brush"
            />
          </div>

          <div className="miroooo-second-brush-footer">
            <div className="miroooo-second-brush-price-wrap">
              <strong className="miroooo-second-brush-price">{formatPriceAmount(product.price)}</strong>
              {product.compareAt > product.price && (
                <s className="miroooo-second-brush-compare">
                  {formatPriceAmount(product.compareAt)}
                </s>
              )}
              <span className="miroooo-second-brush-bundle-note">
                Bundle: {formatPriceAmount(bundleTotal)}
              </span>
            </div>
            <button
              type="button"
              className="cart-upsell-add-btn miroooo-second-brush-btn"
              onClick={() =>
                addItem({
                  productHandle: matchedHandle,
                  color: selectedVariant.color,
                  quantity: 1,
                })
              }
            >
              <span className="btn-fill" />
              <span className="btn-text">
                <Plus size={13} strokeWidth={2.5} />
                Add
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CartEmptyBestSellers({
  variant,
  onNavigate,
}: {
  variant: "drawer" | "page";
  onNavigate?: () => void;
}) {
  const { addItem } = useCart();
  const offer = secondBrushOfferDetails();
  const bundleTotal = offer.firstPrice * 2 - offer.savings;
  const [colors, setColors] = useState<Record<string, string>>({
    "miroooo-x2": "Silver",
    "miroooo-x": "Silver",
  });

  const featured = [
    {
      handle: "miroooo-x2" as const,
      label: "MOST POPULAR",
      title: "Miroooo X2",
      sub: "90-day battery · <45 dB · 3 modes",
      badge: "50% OFF",
    },
    {
      handle: "miroooo-x" as const,
      label: "ESSENTIAL",
      title: "Miroooo X1",
      sub: "60-day battery · Charging dock · Free extra heads",
      badge: "50% OFF",
    },
  ];

  return (
    <div className={`miroooo-empty-cro miroooo-empty-cro--${variant}`}>
      <div className="miroooo-empty-rating-pill">
        <span className="miroooo-stars" aria-hidden="true">★★★★★</span>
        <span>4.9/5 · 4,275+ verified customer reviews</span>
      </div>

      <div className="miroooo-empty-promo-callout">
        <span>
          Order any 2 brushes for <strong>{formatPriceAmount(bundleTotal)}</strong> — save an extra{" "}
          <strong>{formatPriceAmount(offer.savings)}</strong> automatically
        </span>
      </div>

      <div className="miroooo-empty-grid miroooo-empty-grid--two">
        {featured.map((entry) => {
          const product = PRODUCTS[entry.handle];
          const chosen = colors[entry.handle] || "Silver";
          const activeVariant =
            product.variants.find((v) => v.color === chosen) || product.variants[0];
          const imgSrc =
            entry.handle === "miroooo-x2"
              ? X2_HERO_IMAGES[activeVariant.color] || activeVariant.image
              : activeVariant.image;

          return (
            <div key={entry.handle} className="miroooo-empty-card">
              <div className="miroooo-empty-card__top">
                <span className="miroooo-empty-card__eyebrow">{entry.label}</span>
                {entry.badge && (
                  <span className="miroooo-empty-card__badge">{entry.badge}</span>
                )}
              </div>
              <div className="miroooo-empty-card__main">
                <Link
                  href={`/products/${entry.handle}?color=${activeVariant.color}`}
                  onClick={onNavigate}
                  className="miroooo-empty-card__media"
                >
                  <img
                    src={imgSrc}
                    alt={`${entry.title} - ${activeVariant.color}`}
                    width={variant === "drawer" ? 64 : 84}
                    height={variant === "drawer" ? 64 : 84}
                  />
                </Link>
                <div className="miroooo-empty-card__info">
                  <Link
                    href={`/products/${entry.handle}?color=${activeVariant.color}`}
                    onClick={onNavigate}
                    className="miroooo-empty-card__title"
                  >
                    {entry.title}
                  </Link>
                  <p className="miroooo-empty-card__sub">{entry.sub}</p>
                  <PdpColorSwatches
                    selectedColor={activeVariant.color}
                    onSelect={(color) =>
                      setColors((prev) => ({ ...prev, [entry.handle]: color }))
                    }
                    groupLabel={`${entry.title} color`}
                    showLabel={true}
                  />
                </div>
              </div>
              <div className="miroooo-empty-card__bottom">
                <div className="miroooo-empty-card__prices">
                  <strong>{formatPriceAmount(product.price)}</strong>
                  {product.compareAt > product.price && (
                    <s>{formatPriceAmount(product.compareAt)}</s>
                  )}
                </div>
                <button
                  type="button"
                  className="cart-upsell-add-btn"
                  onClick={() =>
                    addItem({
                      productHandle: entry.handle,
                      color: activeVariant.color,
                      quantity: 1,
                    })
                  }
                >
                  <span className="btn-fill" />
                  <span className="btn-text">
                    <Plus size={13} strokeWidth={2.5} />
                    Add
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="miroooo-empty-footer-links">
        <Link href="/pages/dentalcare-quiz" onClick={onNavigate} className="miroooo-empty-quiz-btn">
          Not sure? Take the Dental Care Quiz →
        </Link>
        <Link href="/all-products" onClick={onNavigate} className="miroooo-empty-all-link">
          Browse All Products
        </Link>
      </div>
    </div>
  );
}

export function CartAutoOffersSummary() {
  const { totals, appliedPromoCodes, autoAppliedPromoCodes, removePromoCode } = useCart();
  const headsOnlyBrushPromo =
    totals.isHeadsOnly &&
    appliedPromoCodes.some((code) => brushPromoPercent(code) > 0);

  if (appliedPromoCodes.length === 0) return null;

  return (
    <div className="miroooo-auto-offers-wrap">
      <div className="cart-promo-applied-badges" id="promo-applied-badges">
        {appliedPromoCodes.map((code) => {
          const isAuto = autoAppliedPromoCodes.includes(code);
          return (
            <span key={code} className="cart-promo-pill miroooo-promo-chip">
              {isAuto && <span className="miroooo-promo-chip__auto">AUTO-APPLIED</span>}
              <span className="miroooo-promo-chip__code">{code}</span>
              <button
                type="button"
                onClick={() => removePromoCode(code)}
                aria-label={`Remove promo code ${code}`}
                className="cart-promo-pill-remove"
              >
                <X size={13} strokeWidth={2.5} />
              </button>
            </span>
          );
        })}
      </div>

      {headsOnlyBrushPromo && (
        <p className="miroooo-promo-heads-note" role="status">
          Brush promo codes apply to toothbrushes only.
        </p>
      )}
    </div>
  );
}

export function CartTrustFooter({ variant }: { variant: "drawer" | "page" }) {
  return (
    <div className={`miroooo-cta-trust-stack miroooo-cta-trust-stack--${variant}`}>
      <span className="miroooo-cta-trust-item">
        <Star size={12} fill="currentColor" strokeWidth={0} />
        <strong>4.9/5</strong> (4,275+ Reviews)
      </span>
      <span className="miroooo-cta-trust-dot" aria-hidden="true">·</span>
      <span className="miroooo-cta-trust-item">Trusted by 40,000+ Customers</span>
    </div>
  );
}
