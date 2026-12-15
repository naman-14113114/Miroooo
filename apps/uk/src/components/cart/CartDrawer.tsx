"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Plus, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";
import { formatPriceAmount, knownPromoCode } from "@/lib/cart";
import { headsUnitPrice } from "@/lib/commerce";
import { useDrawer } from "@/components/layout/useDrawer";
import { CartLines } from "./CartLines";
import {
  CartAutoOffersSummary,
  CartEmptyBestSellers,
  CartRewardsProgress,
  CartSecondBrushOffer,
  CartTrustFooter,
} from "./CartCroBlocks";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    totals,
    isHydrated,
    appliedPromoCodes,
    addItem,
    applyPromoCode,
  } = useCart();
  const [discountOpen, setDiscountOpen] = useState(false);
  const [drawerPromo, setDrawerPromo] = useState("");
  const [drawerPromoMsg, setDrawerPromoMsg] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const ref = useDrawer(isOpen, closeCart, "cart-drawer-open");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current && (items.length === 0 || isOpen)) {
      bodyRef.current.scrollTop = 0;
    }
  }, [items.length, isOpen]);

  const showHeadsUpsell =
    (totals.x2Count > 0 && totals.x2HeadsCount === 0) ||
    (totals.x1Count > 0 && totals.x2Count === 0 && totals.x1HeadsCount === 0);
  const upsellModel = totals.x2Count > 0 ? "X2" : "X1";
  const upsellHeadsHandle = upsellModel === "X2" ? "miroooo-x2-heads" : "miroooo-x1-heads";
  const upsellHeadsImg =
    upsellModel === "X2"
      ? "/assets_ref/x2/heads/B1.webp"
      : "/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp";

  const handleDrawerPromoSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = drawerPromo.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleaned) return;
    const res = applyPromoCode(cleaned);
    setDrawerPromoMsg(res);
    if (res.success) setDrawerPromo("");
  };

  const handleDrawerPromoChange = (val: string) => {
    setDrawerPromo(val);
    const cleaned = val.trim().toUpperCase().replace(/\s+/g, "");
    if (cleaned !== "MIROOOO" && knownPromoCode(cleaned)) {
      const res = applyPromoCode(cleaned);
      setDrawerPromoMsg(res);
      if (res.success) setDrawerPromo("");
    } else if (drawerPromoMsg) {
      setDrawerPromoMsg(null);
    }
  };

  return (
    <div
      ref={ref}
      id="CartDrawer"
      className={`miroooo-cart-drawer${isOpen ? " is-open" : ""}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <div
        className="miroooo-cart-backdrop"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        className="miroooo-cart-panel"
        aria-label="Shopping cart"
        role="dialog"
        aria-modal="true"
      >
        <div className="miroooo-cart-header">
          <div className="miroooo-cart-header-title-wrap">
            <p className="miroooo-cart-kicker">CART</p>
            <h2 className="miroooo-cart-title">Your Miroooo bag</h2>
          </div>
          <button
            type="button"
            className="miroooo-cart-close-btn"
            aria-label="Close cart"
            onClick={closeCart}
          >
            <X size={18} />
          </button>
        </div>
        <div ref={bodyRef} className="miroooo-cart-body">
          {!isHydrated ? (
            <div style={{ padding: "40px 16px", textAlign: "center", color: "#555555", fontSize: "0.9rem" }}>
              Loading bag...
            </div>
          ) : items.length ? (
            <>
              <CartRewardsProgress variant="drawer" />
              <div className="miroooo-cart-items">
                <CartLines drawer onNavigate={closeCart} />
              </div>
              {showHeadsUpsell && (
                <div className="miroooo-drawer-addon">
                  <img
                    src={upsellHeadsImg}
                    alt={`Miroooo ${upsellModel} Heads (1 Set)`}
                    width={52}
                    height={52}
                    className="miroooo-drawer-addon__img"
                  />
                  <div className="miroooo-drawer-addon__info">
                    <strong>Miroooo {upsellModel} Heads (1 Set)</strong>
                    <span>DuPont precision replacement heads for Miroooo {upsellModel}.</span>
                  </div>
                  <div className="miroooo-drawer-addon__cta">
                    <span className="miroooo-drawer-addon__price">{formatPriceAmount(headsUnitPrice(1))}</span>
                    <button
                      type="button"
                      className="cart-upsell-add-btn"
                      onClick={() =>
                        addItem({
                          productHandle: upsellHeadsHandle,
                          color: "Default",
                          quantity: 1,
                        })
                      }
                    >
                      <span className="btn-fill" />
                      <span className="btn-text">
                        <Plus size={12} strokeWidth={2.5} />
                        Add
                      </span>
                    </button>
                  </div>
                </div>
              )}
              <CartSecondBrushOffer variant="drawer" />
              {totals.isHeadsOnly && (
                <div className="miroooo-drawer-addon">
                  <img
                    src={PRODUCTS["miroooo-x2"].variants[0].image}
                    alt="Miroooo X2 Silver"
                    width={52}
                    height={52}
                    className="miroooo-drawer-addon__img"
                  />
                  <div className="miroooo-drawer-addon__info">
                    <strong>Pair with Miroooo X2</strong>
                    <span>90-day battery · Whisper-quiet motor</span>
                  </div>
                  <div className="miroooo-drawer-addon__cta">
                    <span className="miroooo-drawer-addon__price">{formatPriceAmount(PRODUCTS["miroooo-x2"].price)}</span>
                    <button
                      type="button"
                      className="cart-upsell-add-btn"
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
                        <Plus size={12} strokeWidth={2.5} />
                        Add
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="miroooo-cart-empty miroooo-cart-empty--cro">
              <h3 className="miroooo-empty-title">
                Your shopping bag is empty.
              </h3>
              <CartEmptyBestSellers variant="drawer" onNavigate={closeCart} />
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="miroooo-cart-footer">
            <div className="miroooo-drawer-promo-wrap">
              <form className="miroooo-drawer-promo-form" onSubmit={handleDrawerPromoSubmit}>
                <input
                  type="text"
                  className="miroooo-drawer-promo-input"
                  value={drawerPromo}
                  onChange={(e) => handleDrawerPromoChange(e.target.value)}
                  placeholder="ENTER PROMO CODE"
                  aria-label="Enter promo code"
                  autoComplete="off"
                />
                <button type="submit" className="miroooo-drawer-promo-btn">
                  APPLY
                </button>
              </form>
              {drawerPromoMsg && (!drawerPromoMsg.success || totals.promoDiscount > 0) && (
                <p
                  role="status"
                  className={`cart-promo-msg cart-promo-msg--${drawerPromoMsg.success ? "success" : "error"}`}
                  style={{ marginTop: 6 }}
                >
                  {drawerPromoMsg.message}
                </p>
              )}
              <CartAutoOffersSummary />
            </div>
            <div
              className={`miroooo-cart-discount-row${discountOpen ? " is-open" : ""}`}
            >
              <button
                type="button"
                className="miroooo-discount-btn"
                aria-expanded={discountOpen}
                onClick={() => setDiscountOpen(!discountOpen)}
              >
                <span className="miroooo-discount-label">
                  Total discount
                  <ChevronDown className="miroooo-chevron-icon" size={14} />
                </span>
                <span className="miroooo-discount-amount">
                  -{formatPriceAmount(totals.totalSavings)}
                </span>
              </button>
              {discountOpen && (
                <div
                  className="miroooo-discount-details"
                  style={{ display: "block" }}
                >
                  {[
                    ["Bundle Special Offer", totals.bundleSavings],
                    [totals.bundlePromoName, totals.bundlePromoDiscount],
                    ["Unlocked Free Gifts", totals.giftsValue],
                    [
                      appliedPromoCodes.length > 0
                        ? `Promo (${appliedPromoCodes.join(", ")})`
                        : "Promo Code",
                      totals.promoDiscount,
                    ],
                  ].map(
                    ([label, amount]) =>
                      Number(amount) > 0 && (
                        <div
                          key={label}
                          className="miroooo-discount-detail-item"
                        >
                          <span>{label}</span>
                          <span>-{formatPriceAmount(Number(amount))}</span>
                        </div>
                      ),
                  )}
                </div>
              )}
            </div>
            <div className="miroooo-drawer-subtotal">
              <span>Shipping</span>
              <strong>{totals.shipping ? formatPriceAmount(totals.shipping) : "Free"}</strong>
            </div>
            <div className="miroooo-drawer-subtotal">
              <span>TOTAL</span>
              <strong>{formatPriceAmount(totals.grandTotal)}</strong>
            </div>
            <div className="miroooo-checkout-btn-wrap">
              <Link
                href="/cart"
                className="cart-checkout-cta-btn miroooo-checkout-btn"
                onClick={closeCart}
              >
                <span className="btn-fill" />
                <span className="btn-text">Go to cart →</span>
              </Link>
            </div>
            <CartTrustFooter variant="drawer" />
          </div>
        )}
      </aside>
    </div>
  );
}
