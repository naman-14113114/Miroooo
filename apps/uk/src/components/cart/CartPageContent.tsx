"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Gift,
  LockKeyhole,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPriceAmount, knownPromoCode } from "@/lib/cart";
import { headsUnitPrice } from "@/lib/commerce";
import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { PRODUCTS } from "@/data/products";
import { CartLines } from "./CartLines";
import {
  CartAutoOffersSummary,
  CartEmptyBestSellers,
  CartRewardsProgress,
  CartSecondBrushOffer,
  CartTrustFooter,
} from "./CartCroBlocks";

function useCheckoutTimer(initialSeconds: number = 593) {
  const [seconds, setSeconds] = useState(initialSeconds);
  useEffect(() => {
    const interval = setInterval(
      () => setSeconds((value) => (value <= 0 ? 599 : value - 1)),
      1000,
    );
    return () => clearInterval(interval);
  }, []);
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}m : ${String(secs).padStart(2, "0")}s`;
}

export function CartPageContent() {
  const {
    items,
    appliedPromoCodes,
    giftMessage,
    applyPromoCode,
    saveGiftMessage,
    totals,
    proceedToCheckout,
    isCheckoutLoading,
    checkoutError,
    addItem,
    isHydrated,
  } = useCart();
  const timer = useCheckoutTimer(593);
  const [promoInput, setPromoInput] = useState("");
  const promoField = useRef<HTMLInputElement>(null);
  const [promoStatus, setPromoStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [giftInput, setGiftInput] = useState<string | null>(null);
  const [giftSaved, setGiftSaved] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [isPriceUpdated, setIsPriceUpdated] = useState(false);
  const prevTotalRef = useRef(totals.grandTotal);

  useEffect(() => {
    if (prevTotalRef.current !== totals.grandTotal) {
      prevTotalRef.current = totals.grandTotal;
      setIsPriceUpdated(true);
      const t = setTimeout(() => setIsPriceUpdated(false), 350);
      return () => clearTimeout(t);
    }
  }, [totals.grandTotal]);

  const handlePromoChange = (val: string) => {
    setPromoInput(val);
    const normalized = val.trim().toUpperCase().replace(/\s+/g, "");
    if (normalized !== "MIROOOO" && knownPromoCode(normalized)) {
      const result = applyPromoCode(normalized);
      setPromoStatus(result);
      if (result.success) setPromoInput("");
    } else if (promoStatus) {
      setPromoStatus(null);
    }
  };

  const handlePromoBlur = () => {
    const normalized = promoInput.trim().toUpperCase().replace(/\s+/g, "");
    if (knownPromoCode(normalized)) {
      const result = applyPromoCode(normalized);
      setPromoStatus(result);
      if (result.success) setPromoInput("");
    }
  };

  const handlePromoSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const normalized = promoInput.trim().toUpperCase().replace(/\s+/g, "");
    if (!normalized) return;
    const result = applyPromoCode(normalized);
    setPromoStatus(result);
    if (result.success) setPromoInput("");
  };

  const handleCheckout = async () => {
    const pendingCode = promoField.current?.value ?? promoInput;
    if (pendingCode.trim()) {
      const normalized = pendingCode.trim().toUpperCase().replace(/\s+/g, "");
      if (knownPromoCode(normalized)) {
        const result = applyPromoCode(normalized);
        if (!result.success) {
          setPromoStatus(result);
          return;
        }
        setPromoInput("");
      }
    }
    await proceedToCheckout();
  };

  const draft = giftInput ?? giftMessage;
  const showUpsell =
    (totals.x2Count > 0 && totals.x2HeadsCount === 0) ||
    (totals.x1Count > 0 && totals.x2Count === 0 && totals.x1HeadsCount === 0);
  const model = totals.x2Count > 0 ? "X2" : "X1";
  const upsellHandle = model === "X2" ? "miroooo-x2-heads" : "miroooo-x1-heads";
  const upsellImage =
    model === "X2"
      ? "/assets_ref/x2/heads/B1.webp"
      : "/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp";
  const discountRows: [string, number][] = (
    [
      ["Bundle Special Offer", totals.bundleSavings],
      [totals.bundlePromoName, totals.bundlePromoDiscount],
      ...(totals.hasFreeGiftCard
        ? [["Free Miroooo Digital Gift Card", 10] as [string, number]]
        : []),
      ...(totals.promoDiscount > 0 && appliedPromoCodes.length > 0
        ? [
            [
              `Promo (${appliedPromoCodes.join(", ")})`,
              totals.promoDiscount,
            ] as [string, number],
          ]
        : []),
    ] as [string, number][]
  ).filter(([label, amount]) => Boolean(label) && Number(amount) > 0);

  return (
    <main id="main" className="cart-page">
      <div className="cart-page-wrapper">
        {!isHydrated ? (
          <div
            className="cart-empty-state"
            style={{
              minHeight: "360px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                border: "2px solid rgba(255,255,255,0.15)",
                borderTopColor: "#ffffff",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                marginBottom: 14,
              }}
            />
            <p
              className="cart-empty-desc"
              style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.95rem" }}
            >
              Loading your cart...
            </p>
          </div>
        ) : items.length === 0 ? (
          <section
            id="cart-empty-container"
            className="cart-empty-state"
            aria-live="polite"
          >
            <ShoppingBag className="cart-empty-icon" strokeWidth={1.6} />
            <h1 className="cart-empty-title">Your cart is empty.</h1>
            <p className="cart-empty-desc">
              Add the Miroooo X2 or Miroooo X1 to unlock 3 free gifts, free
              tracked delivery, and extra bundle savings.
            </p>
            <CartEmptyBestSellers variant="page" />
          </section>
        ) : (
          <div id="cart-active-grid" className="cart-main-grid">
            <div className="cart-left-column">
              <div className="cart-luxury-card miroooo-progress-card">
                <CartRewardsProgress variant="page" />
              </div>
              <div className="cart-luxury-card">
                <div
                  id="cart-line-items-wrapper"
                  className="cart-items-container"
                >
                  <CartLines />
                </div>
              </div>
              {showUpsell && (
                <div
                  className="cart-luxury-card cart-upsell-card"
                  id="cart-upsell-container"
                >
                  <div className="cart-upsell-header">
                    <div className="cart-upsell-badge">
                      <Star size={12} strokeWidth={2.5} />
                      <span>Recommended Add-On</span>
                    </div>
                  </div>
                  <div className="cart-upsell-body">
                    <div className="cart-upsell-media">
                      <Link
                        href={`/products/${upsellHandle}`}
                        className="cart-upsell-media-link"
                      >
                        <img
                          src={upsellImage}
                          width={72}
                          height={72}
                          alt={`Miroooo ${model} Precision Replacement Heads 1 Set`}
                        />
                      </Link>
                    </div>
                    <div className="cart-upsell-content">
                      <div className="cart-upsell-info">
                        <h3 className="cart-upsell-title">
                          <Link
                            href={`/products/${upsellHandle}`}
                            className="cart-upsell-title-link"
                          >
                            Miroooo {model} Heads (1 Set)
                          </Link>
                        </h3>
                        <p className="cart-upsell-subtitle">
                          DuPont precision replacement heads for Miroooo {model}.
                        </p>
                      </div>
                      <div className="cart-upsell-action-row">
                        <div className="cart-upsell-price-wrap">
                          <span className="cart-upsell-price">
                            {formatPriceAmount(headsUnitPrice(1))}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="cart-upsell-add-btn"
                          id="cart-upsell-add-btn"
                          aria-label={`Add Miroooo ${model} Heads (1 Set) to cart`}
                          onClick={() =>
                            addItem({
                              productHandle: upsellHandle,
                              color: "Default",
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
                </div>
              )}
              <CartSecondBrushOffer variant="page" />
              {totals.isHeadsOnly && (
                <div
                  className="cart-luxury-card cart-upsell-card"
                  id="cart-upsell-container"
                >
                  <div className="cart-upsell-header">
                    <div className="cart-upsell-badge">
                      <Star size={12} strokeWidth={2.5} />
                      <span>Complete Your Setup</span>
                    </div>
                  </div>
                  <div className="cart-upsell-body">
                    <div className="cart-upsell-media">
                      <Link
                        href="/products/miroooo-x2"
                        className="cart-upsell-media-link"
                      >
                        <img
                          src={PRODUCTS["miroooo-x2"].variants[0].image}
                          width={72}
                          height={72}
                          alt="Miroooo X2 Electric Toothbrush Silver"
                        />
                      </Link>
                    </div>
                    <div className="cart-upsell-content">
                      <div className="cart-upsell-info">
                        <h3 className="cart-upsell-title">
                          <Link
                            href="/products/miroooo-x2"
                            className="cart-upsell-title-link"
                          >
                            Miroooo X2 Electric Toothbrush
                          </Link>
                        </h3>
                        <p className="cart-upsell-subtitle">
                          90-day battery, whisper-quiet motor &amp; 3 free gifts
                          included.
                        </p>
                      </div>
                      <div className="cart-upsell-action-row">
                        <div className="cart-upsell-price-wrap">
                          <span className="cart-upsell-price">
                            {formatPriceAmount(PRODUCTS["miroooo-x2"].price)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="cart-upsell-add-btn"
                          aria-label="Add Miroooo X2 to cart"
                          onClick={() =>
                            addItem({
                              productHandle: "miroooo-x2",
                              color: "Silver",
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
                </div>
              )}
            </div>
            <aside className="cart-sidebar-stack">
              <div className="cart-luxury-card">
                <button
                  type="button"
                  className="cart-discount-toggle-btn"
                  id="discount-toggle-btn"
                  aria-expanded={discountOpen}
                  aria-controls="discount-details-panel"
                  onClick={() => setDiscountOpen(!discountOpen)}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    Total discount
                    <ChevronDown
                      className="cart-discount-chevron"
                      size={14}
                      style={{
                        transform: discountOpen ? "rotate(180deg)" : undefined,
                      }}
                    />
                  </span>
                  <span className="font-extrabold">
                    -{formatPriceAmount(totals.totalSavings)}
                  </span>
                </button>
                <div
                  className={`cart-discount-panel${discountOpen ? " is-open" : ""}`}
                  id="discount-details-panel"
                  inert={!discountOpen}
                >
                  {discountRows
                    .filter(([, amount]) => amount > 0)
                    .map(([label, amount]) => (
                      <div className="cart-discount-breakdown-row" key={label}>
                        <span className="uppercase">{label}</span>
                        <span>-{formatPriceAmount(amount)}</span>
                      </div>
                    ))}
                  {totals.shipping === 0 && (
                    <div className="cart-discount-breakdown-row">
                      <span className="uppercase">Free Tracked Shipping</span>
                      <strong>FREE</strong>
                    </div>
                  )}
                </div>
                <div id="promo-code-container">
                  <form
                    className="cart-promo-form"
                    onSubmit={handlePromoSubmit}
                  >
                    <input
                      ref={promoField}
                      className="cart-promo-input"
                      value={promoInput}
                      onChange={(event) =>
                        handlePromoChange(event.target.value)
                      }
                      onBlur={handlePromoBlur}
                      placeholder="ENTER PROMO CODE"
                      aria-label="Enter promo code"
                      autoComplete="off"
                    />
                    <button type="submit" className="cart-promo-apply-btn">
                      <span className="btn-fill" />
                      <span className="btn-text">APPLY</span>
                    </button>
                  </form>
                  {promoStatus &&
                    (!promoStatus.success || totals.promoDiscount > 0) && (
                      <p
                        role="status"
                        className={`cart-promo-msg cart-promo-msg--${promoStatus.success ? "success" : "error"}`}
                      >
                        {promoStatus.message}
                      </p>
                    )}
                  <CartAutoOffersSummary />
                </div>
                <div
                  aria-label="Cart price breakdown"
                  style={{
                    display: "grid",
                    gap: "10px",
                    paddingBottom: "16px",
                    color: "#111111",
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Subtotal</span>
                    <span>{formatPriceAmount(totals.finalSubtotal)}</span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span>Tracked shipping</span>
                    <span>
                      {totals.shipping
                        ? formatPriceAmount(totals.shipping)
                        : "Free"}
                    </span>
                  </div>
                  {totals.shipping > 0 && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12px",
                        color: "#555555",
                      }}
                    >
                      Free shipping from $59 after discounts.
                    </p>
                  )}
                </div>
                <div className="cart-subtotal-section">
                  <span className="cart-subtotal-label">TOTAL</span>
                  <span
                    className="cart-subtotal-amount"
                    id="summary-subtotal-price"
                    style={{
                      transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                      opacity: isPriceUpdated ? 0.45 : 1,
                      transform: isPriceUpdated ? "scale(0.97)" : "scale(1)",
                      color: isPriceUpdated ? "#666666" : "#000000",
                    }}
                  >
                    {formatPriceAmount(totals.grandTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  id="main-checkout-btn"
                  className="cart-checkout-cta-btn"
                  aria-label="Proceed to secure checkout"
                  onClick={handleCheckout}
                  disabled={isCheckoutLoading}
                >
                  <span className="btn-fill" />
                  <span className="btn-text">
                    <LockKeyhole size={17} />
                    <span>
                      {isCheckoutLoading
                        ? "PREPARING CHECKOUT…"
                        : "CHECKOUT SECURELY"}
                    </span>
                  </span>
                </button>
                {checkoutError && (
                  <p role="alert" className="cart-checkout-error">
                    {checkoutError}
                  </p>
                )}
                <CartTrustFooter variant="page" />
                <div
                  className="cart-early-dispatch-note"
                  style={{
                    marginTop: "14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    fontSize: "0.82rem",
                    color: "#555555",
                    textAlign: "center",
                  }}
                >
                  <span
                    className="cart-early-dispatch-truck"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "22px",
                      height: "18px",
                      flexShrink: 0,
                      filter: "brightness(0)",
                    }}
                  >
                    <AnimatedIcon
                      kind="truck"
                      style={{
                        width: 22,
                        height: 18,
                        filter: "brightness(0)",
                      }}
                    />
                  </span>
                  <span>
                    Order within{" "}
                    <strong style={{ color: "#000000", fontWeight: 700 }}>
                      {timer}
                    </strong>{" "}
                    to get early dispatch
                  </span>
                </div>
              </div>
              <div className="cart-luxury-card">
                <button
                  type="button"
                  className="gift-msg-toggle"
                  aria-expanded={giftOpen}
                  aria-controls="gift-message-panel"
                  onClick={() => setGiftOpen(!giftOpen)}
                >
                  <span className="gift-msg-toggle__left">
                    <span className="gift-msg-toggle__icon">
                      <Gift size={17} />
                    </span>
                    <span>
                      <span className="gift-msg-toggle__title">
                        Add Gift Message
                      </span>
                      <span className="gift-msg-toggle__sub">
                        Price will be hidden on packing slip.
                      </span>
                    </span>
                  </span>
                  <span className="gift-msg-toggle__right">
                    <span className="gift-msg-toggle__counter">
                      {draft.length}/300
                    </span>
                    <ChevronDown
                      className="gift-msg-toggle__chevron"
                      size={18}
                      style={{
                        transform: giftOpen ? "rotate(180deg)" : undefined,
                      }}
                    />
                  </span>
                </button>
                <div
                  className={`gift-msg-panel${giftOpen ? " is-open" : ""}`}
                  id="gift-message-panel"
                  inert={!giftOpen}
                >
                  <textarea
                    className="gift-msg-textarea"
                    aria-label="Gift message"
                    maxLength={300}
                    placeholder="Write your warm wish..."
                    value={draft}
                    onChange={(event) => {
                      setGiftInput(event.target.value);
                      setGiftSaved(false);
                    }}
                  />
                  <button
                    type="button"
                    className="gift-msg-save-btn"
                    onClick={() => {
                      saveGiftMessage(draft);
                      setGiftSaved(true);
                    }}
                  >
                    <span role="status">
                      {giftSaved ? "Gift message saved" : "Save gift message"}
                    </span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
