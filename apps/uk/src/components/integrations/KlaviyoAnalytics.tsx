"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ALL_PRODUCTS, PRODUCTS, type Product } from "@/data/products";
import type { CartItem, CartTotals } from "@/lib/cart";
import { market } from "@/lib/market";
import { isKlaviyoStorefront, queueKlaviyo, type KlaviyoCommand } from "@/lib/klaviyo";

type CheckoutEventDetail = {
  lines?: CartItem[];
  totals?:
    | CartTotals
    | {
        finalSubtotal?: number;
        subtotal?: number;
        totalCents?: number;
      };
};

type AddToCartEventDetail = {
  product?: Product;
  item?: CartItem;
};

const KLAVIYO_COMPANY_ID =
  process.env.NEXT_PUBLIC_KLAVIYO_COMPANY_ID || "TQtq2j";
const KLAVIYO_POPUP_FORM_ID = "XECVNw";
const KLAVIYO_POPUP_REDISPLAY_MS = 3 * 24 * 60 * 60 * 1000;

let marketHost = "www.miroooo.us";
try {
  marketHost = new URL(market.siteUrl).hostname;
} catch {
  marketHost = "www.miroooo.us";
}

const poundOfferLabel = `${String.fromCharCode(163)}10`;
const staleDollarOfferLabel = `${String.fromCharCode(36)}10`;
const klaviyoNodeSelector =
  '[aria-modal="true"], [role="dialog"], [data-testid="POPUP"], div[class*="kl-private-reset-css"], .needsclick[class*="kl-private-reset-css"]';
const TEASER_DISMISS_STORAGE_KEY = "miroooo:klaviyo-teaser-dismissed";

function isTeaserDismissed(): boolean {
  try {
    return Number(localStorage.getItem(TEASER_DISMISS_STORAGE_KEY)) > Date.now();
  } catch {
    return false;
  }
}

function markTeaserDismissed(): void {
  try {
    localStorage.setItem(
      TEASER_DISMISS_STORAGE_KEY,
      String(Date.now() + KLAVIYO_POPUP_REDISPLAY_MS),
    );
    const key = `miroooo:klaviyo-popup:${KLAVIYO_POPUP_FORM_ID}`;
    if (localStorage.getItem(key) !== "submitted") {
      localStorage.setItem(
        key,
        String(Date.now() + KLAVIYO_POPUP_REDISPLAY_MS),
      );
    }
  } catch {
    // Private browsing can restrict local storage.
  }
}

const productBySlug = new Map(
  ALL_PRODUCTS.flatMap((product) => [
    [product.handle, product],
    [product.id, product],
  ]),
);

const x1Product = ALL_PRODUCTS.find(
  (p) => p.handle === "miroooo-x" || p.id === "miroooo-x1",
);
if (x1Product) {
  productBySlug.set("miroooo-x1", x1Product);
  productBySlug.set("x1", x1Product);
  productBySlug.set("miroooo-x", x1Product);
}
const x2Product = ALL_PRODUCTS.find(
  (p) => p.handle === "miroooo-x2" || p.id === "miroooo-x2",
);
if (x2Product) {
  productBySlug.set("x2", x2Product);
  productBySlug.set("miroooo-x2", x2Product);
}

function isEnabledHost() {
  return isKlaviyoStorefront();
}

function toAbsoluteUrl(url: string) {
  if (typeof window === "undefined") {
    return url;
  }
  if (!url) return window.location.origin;

  try {
    return new URL(url, window.location.origin).href;
  } catch {
    return url;
  }
}

function productPayload(product: Product) {
  const resolvedProduct = PRODUCTS[product.handle] || product;
  const image =
    resolvedProduct.galleryImages?.[0]?.src ||
    resolvedProduct.variants?.[0]?.image ||
    "";
  return {
    ProductName: resolvedProduct.name,
    ProductID: resolvedProduct.plusBaseProductId || resolvedProduct.id,
    SKU: resolvedProduct.id,
    Categories: [
      "Oral Care",
      resolvedProduct.name.toLowerCase().includes("toothbrush")
        ? "Electric Toothbrush"
        : "Accessories",
    ],
    ImageURL: toAbsoluteUrl(image),
    URL: toAbsoluteUrl(`/products/${resolvedProduct.handle}`),
    Brand: "Miroooo",
    Price: resolvedProduct.price,
    CompareAtPrice: resolvedProduct.compareAt,
    Market: "United States",
    Currency: "USD",
    SourceSite: marketHost,
  };
}

function cartLinePayload(line: CartItem) {
  return {
    ProductID: line.productId || line.productHandle,
    SKU: line.variantId || line.id,
    ProductName: line.title,
    Quantity: line.quantity,
    ItemPrice: line.unitPrice,
    RowTotal: line.unitPrice * line.quantity,
    ProductURL: toAbsoluteUrl(line.url || `/products/${line.productHandle}`),
    ImageURL: toAbsoluteUrl(line.image),
    ProductCategories: [
      "Oral Care",
      line.title.toLowerCase().includes("toothbrush")
        ? "Electric Toothbrush"
        : "Accessories",
    ],
  };
}

function pushKlaviyo(command: KlaviyoCommand) {
  queueKlaviyo(command);
}

function loadKlaviyo() {
  if (
    typeof document === "undefined" ||
    document.querySelector("script[data-miroooo-klaviyo='true']")
  ) {
    return;
  }

  const script = document.createElement("script");
  script.async = true;
  script.dataset.mirooooKlaviyo = "true";
  script.src = `https://static.klaviyo.com/onsite/js/klaviyo.js?company_id=${encodeURIComponent(
    KLAVIYO_COMPANY_ID,
  )}`;
  document.head.appendChild(script);
}

function runAfterEngagement(callback: () => void, delay = 25000) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  let hasRun = false;
  const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
  const listenerOptions = {
    once: true,
    passive: true,
  } as AddEventListenerOptions;

  function cleanupListeners() {
    events.forEach((eventName) => {
      window.removeEventListener(eventName, run, listenerOptions);
    });
  }

  function run() {
    if (hasRun) {
      return;
    }

    hasRun = true;
    window.clearTimeout(timer);
    cleanupListeners();
    callback();
  }

  const timer = window.setTimeout(run, delay);

  events.forEach((eventName) => {
    window.addEventListener(eventName, run, listenerOptions);
  });

  return () => {
    window.clearTimeout(timer);
    cleanupListeners();
  };
}

function isVisibleElement(node: HTMLElement) {
  const style = window.getComputedStyle(node);
  const rect = node.getBoundingClientRect();

  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    Number(style.opacity) > 0 &&
    rect.width > 8 &&
    rect.height > 8
  );
}

function isBlockingKlaviyoModal(node: HTMLElement) {
  if (!isVisibleElement(node)) {
    return false;
  }

  const rect = node.getBoundingClientRect();
  const style = window.getComputedStyle(node);
  const text = (node.textContent || "").toUpperCase();
  const modalAncestor = node.closest<HTMLElement>(
    '[aria-modal="true"], [role="dialog"], [data-testid="POPUP"]',
  );
  const container = modalAncestor ?? node;
  const containerRect = container.getBoundingClientRect();
  const containerStyle = window.getComputedStyle(container);
  const isFixedLayer =
    style.position === "fixed" ||
    containerStyle.position === "fixed" ||
    style.position === "sticky" ||
    containerStyle.position === "sticky";
  const coversModalArea =
    containerRect.width >= Math.min(window.innerWidth * 0.62, 420) &&
    containerRect.height >= Math.min(window.innerHeight * 0.28, 260);
  const looksLikeOfferModal =
    (text.includes("WELCOME") ||
      text.includes("NO, THANKS") ||
      text.includes(poundOfferLabel) ||
      text.includes(staleDollarOfferLabel)) &&
    rect.width >= 240 &&
    rect.height >= 160;

  return (
    Boolean(modalAncestor && coversModalArea) ||
    (isFixedLayer && looksLikeOfferModal)
  );
}

function guardKlaviyoScrollLock() {
  let raf = 0;
  let startupChecks = 0;
  let sessionTeaserDismissed = isTeaserDismissed();

  if (!document.getElementById("miroooo-klaviyo-ui-fix")) {
    const fixStyle = document.createElement("style");
    fixStyle.id = "miroooo-klaviyo-ui-fix";
    fixStyle.textContent = `
      button.klaviyo-close-form {
        background-color: rgba(255, 255, 255, 0.96) !important;
        border: 1.5px solid rgba(17, 17, 17, 0.24) !important;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.22) !important;
        border-radius: 9999px !important;
        opacity: 1 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      button.klaviyo-close-form svg circle {
        fill: rgba(255, 255, 255, 0.96) !important;
        stroke: rgba(17, 17, 17, 0.16) !important;
      }
      button.klaviyo-close-form svg path {
        stroke: #111111 !important;
        stroke-width: 1.8 !important;
      }
      [class*="kl-teaser-"] [aria-label*="close" i]:not([data-miroooo-teaser-close="true"]),
      [class*="kl-teaser-"] .klaviyo-close-form {
        background-color: #111111 !important;
        color: #ffffff !important;
        border: 1.5px solid #ffffff !important;
        border-radius: 9999px !important;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3) !important;
        opacity: 1 !important;
        z-index: 90005 !important;
      }
      [class*="kl-teaser-"] [aria-label*="close" i]:not([data-miroooo-teaser-close="true"]) svg circle {
        fill: #111111 !important;
        stroke: #ffffff !important;
      }
      [class*="kl-teaser-"] [aria-label*="close" i]:not([data-miroooo-teaser-close="true"]) svg path {
        stroke: #ffffff !important;
        stroke-width: 2 !important;
      }
    `;
    document.head.appendChild(fixStyle);
  }

  const removeTeaserNodes = () => {
    document
      .querySelectorAll<HTMLElement>(
        '[class*="kl-teaser-"], [data-testid="animated-teaser"]',
      )
      .forEach((node) => {
        const root = node.closest<HTMLElement>('[class*="kl-teaser-"]') ?? node;
        root.remove();
      });
  };

  const removeAllOfferDialogsAndTeasers = () => {
    removeTeaserNodes();
    document
      .querySelectorAll<HTMLElement>(
        '[aria-modal="true"], [role="dialog"][aria-label*="POPUP" i], [data-testid="POPUP"]',
      )
      .forEach((node) => {
        const text = (node.textContent || "").toUpperCase();
        if (
          text.includes("WELCOME") ||
          text.includes("NO, THANKS") ||
          text.includes("10% OFF") ||
          text.includes("FREE GIFT") ||
          node.querySelector("form[data-testid^='klaviyo-form']")
        ) {
          const popup =
            node.closest<HTMLElement>('[aria-modal="true"], [role="dialog"]') ??
            node;
          popup.remove();
        }
      });
  };

  const syncTeaserCloseControls = () => {
    if (sessionTeaserDismissed || isTeaserDismissed()) {
      removeAllOfferDialogsAndTeasers();
      return;
    }

    document
      .querySelectorAll<HTMLElement>('[class*="kl-teaser-"]')
      .forEach((teaser) => {
        if (teaser.style.overflow !== "visible") {
          teaser.style.overflow = "visible";
        }
        const clickableSpan = teaser.querySelector<HTMLElement>(
          'span[role="button"]',
        );
        if (clickableSpan && clickableSpan.dataset.mirooooTeaserPadded !== "1") {
          clickableSpan.dataset.mirooooTeaserPadded = "1";
          clickableSpan.style.paddingRight = "32px";
          clickableSpan.style.paddingLeft = "12px";
        }

        if (
          teaser.querySelector(
            '[aria-label*="close" i], .klaviyo-close-form, [data-miroooo-teaser-close="true"]',
          )
        ) {
          return;
        }

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.setAttribute("aria-label", "Close 10% off offer");
        closeBtn.setAttribute("data-miroooo-teaser-close", "true");
        closeBtn.style.cssText = [
          "position: absolute",
          "top: 50%",
          "right: 6px",
          "transform: translateY(-50%)",
          "width: 22px",
          "height: 22px",
          "border-radius: 9999px",
          "background-color: #111111",
          "color: #FFFFFF",
          "border: 1.5px solid #FFFFFF",
          "box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3)",
          "display: inline-flex",
          "align-items: center",
          "justify-content: center",
          "cursor: pointer",
          "z-index: 90005",
          "padding: 0",
          "line-height: 1",
        ].join("; ");

        const svg = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "svg",
        );
        svg.setAttribute("width", "12");
        svg.setAttribute("height", "12");
        svg.setAttribute("viewBox", "0 0 12 12");
        svg.setAttribute("fill", "none");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        path.setAttribute("d", "M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5");
        path.setAttribute("stroke", "#FFFFFF");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("stroke-linecap", "round");
        svg.appendChild(path);
        closeBtn.appendChild(svg);

        const dismissFromTeaser = (ev: Event) => {
          ev.preventDefault();
          ev.stopPropagation();
          ev.stopImmediatePropagation();
          sessionTeaserDismissed = true;
          markTeaserDismissed();
          removeAllOfferDialogsAndTeasers();
          unlockRepeatedly();
        };

        closeBtn.addEventListener("pointerdown", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("pointerup", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("mousedown", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("mouseup", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("touchstart", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("touchend", dismissFromTeaser, {
          capture: true,
        });
        closeBtn.addEventListener("click", dismissFromTeaser, { capture: true });
        teaser.appendChild(closeBtn);
      });
  };

  const removeStaleDollarPopupNodes = () => {
    document
      .querySelectorAll<HTMLElement>(klaviyoNodeSelector)
      .forEach((node) => {
        const text = node.textContent || "";

        if (!/(^|[^A-Z])\$10\b/i.test(text)) {
          return;
        }

        const popup =
          node.closest<HTMLElement>(
            '[aria-modal="true"], [role="dialog"], [data-testid="POPUP"]',
          ) ?? node;
        popup.remove();
      });
  };

  const removeVisibleOfferPopups = () => {
    document
      .querySelectorAll<HTMLElement>(klaviyoNodeSelector)
      .forEach((node) => {
        const text = node.textContent || "";

        if (
          !text.includes(`${staleDollarOfferLabel} WELCOME`) &&
          !text.includes(`${poundOfferLabel} WELCOME`)
        ) {
          return;
        }

        const popup =
          node.closest<HTMLElement>(
            '[aria-modal="true"], [role="dialog"], [data-testid="POPUP"]',
          ) ?? node;
        popup.remove();
      });
  };

  const hasVisibleBlockingKlaviyoModal = () =>
    Array.from(document.querySelectorAll<HTMLElement>(klaviyoNodeSelector)).some(
      isBlockingKlaviyoModal,
    );

  const clearScrollLock = () => {
    document.documentElement.style.overflow = "";
    document.documentElement.style.overflowX = "";
    document.documentElement.style.overflowY = "";
    document.documentElement.style.position = "";
    document.documentElement.style.height = "";
    document.documentElement.classList.remove("klaviyo-prevent-body-scrolling");
    document.body.classList.remove("klaviyo-prevent-body-scrolling");
    document.body.style.overflow = "";
    document.body.style.overflowX = "";
    document.body.style.overflowY = "";
    document.body.style.position = "";
    document.body.style.width = "";
    document.body.style.top = "";
    document.body.style.height = "";
  };

  const unlockScroll = () => {
    window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(() => {
      removeStaleDollarPopupNodes();
      syncTeaserCloseControls();

      if (hasVisibleBlockingKlaviyoModal()) {
        return;
      }

      clearScrollLock();
    });
  };

  const unlockRepeatedly = () => {
    [50, 150, 350, 700, 1200].forEach((delay) => {
      window.setTimeout(unlockScroll, delay);
    });
  };

  unlockRepeatedly();

  const startupInterval = window.setInterval(() => {
    startupChecks += 1;
    unlockScroll();

    if (startupChecks >= 24) {
      window.clearInterval(startupInterval);
    }
  }, 500);

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "attributes") {
        unlockScroll();
        continue;
      }

      if (mutation.addedNodes.length || mutation.removedNodes.length) {
        unlockScroll();
      }
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "style"],
    childList: true,
    subtree: true,
  });

  const handleDismissClick = (event: MouseEvent | PointerEvent | TouchEvent) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const clickedTeaserClose = Boolean(
      target.closest('[data-miroooo-teaser-close="true"]') ||
        target.closest('[class*="kl-teaser-"] [aria-label*="close" i]') ||
        target.closest('[class*="kl-teaser-"] .klaviyo-close-form'),
    );

    if (clickedTeaserClose) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      sessionTeaserDismissed = true;
      markTeaserDismissed();
      removeAllOfferDialogsAndTeasers();
      unlockRepeatedly();
      window.setTimeout(() => {
        removeAllOfferDialogsAndTeasers();
        unlockRepeatedly();
      }, 60);
      return;
    }

    const clickedClose = Boolean(
      target.closest('[aria-label*="close" i], .klaviyo-close-form'),
    );
    const clickedNoThanks = (target.textContent || "")
      .trim()
      .toUpperCase()
      .includes("NO, THANKS");

    if (!clickedClose && !clickedNoThanks) {
      return;
    }

    window.setTimeout(() => {
      removeVisibleOfferPopups();
      syncTeaserCloseControls();
      unlockRepeatedly();
    }, 50);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      unlockRepeatedly();
    }
  };

  document.addEventListener("click", handleDismissClick, { capture: true });
  document.addEventListener("pointerdown", handleDismissClick, {
    capture: true,
  });
  document.addEventListener("pointerup", handleDismissClick, { capture: true });
  document.addEventListener("mousedown", handleDismissClick, { capture: true });
  document.addEventListener("mouseup", handleDismissClick, { capture: true });
  document.addEventListener("touchstart", handleDismissClick, {
    capture: true,
  });
  document.addEventListener("touchend", handleDismissClick, { capture: true });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("load", unlockRepeatedly);
  window.addEventListener("pageshow", unlockRepeatedly);

  return () => {
    observer.disconnect();
    document.removeEventListener("click", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("pointerdown", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("pointerup", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("mousedown", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("mouseup", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("touchstart", handleDismissClick, {
      capture: true,
    });
    document.removeEventListener("touchend", handleDismissClick, {
      capture: true,
    });
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("load", unlockRepeatedly);
    window.removeEventListener("pageshow", unlockRepeatedly);
    window.clearInterval(startupInterval);
    window.cancelAnimationFrame(raf);
  };
}

export function KlaviyoAnalytics({
  enableExitPopup = true,
}: {
  enableExitPopup?: boolean;
} = {}) {
  const pathname = usePathname();
  const trackedProductSlugs = useRef(new Set<string>());

  useEffect(() => {
    if (!KLAVIYO_COMPANY_ID || !isEnabledHost()) {
      return;
    }

    window._klOnsite = window._klOnsite || [];
    const cleanupScrollGuard = guardKlaviyoScrollLock();
    const cleanupKlaviyoLoad = runAfterEngagement(loadKlaviyo);

    if (!enableExitPopup) {
      return () => {
        cleanupKlaviyoLoad();
        cleanupScrollGuard();
      };
    }

    const formId = KLAVIYO_POPUP_FORM_ID;
    const storageKey = `miroooo:klaviyo-popup:${formId}`;
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
    let hasTriggered = false;
    const popupSuppressed = () => {
      try {
        if (isTeaserDismissed()) return true;
        const value = localStorage.getItem(storageKey);
        return value === "submitted" || Number(value) > Date.now();
      } catch {
        return false;
      }
    };
    const rememberPopupActivity = (event: Event) => {
      const detail = (
        event as CustomEvent<{ formId?: string; type?: string }>
      ).detail;
      if (detail?.formId !== formId) return;
      try {
        if (detail.type === "submit") {
          localStorage.setItem(storageKey, "submitted");
        } else if (
          detail.type === "close" &&
          localStorage.getItem(storageKey) !== "submitted"
        ) {
          localStorage.setItem(
            storageKey,
            String(Date.now() + KLAVIYO_POPUP_REDISPLAY_MS),
          );
        }
      } catch {
        // Private browsing can restrict local storage.
      }
    };
    const openPopup = (event: MouseEvent) => {
      if (
        hasTriggered ||
        event.clientY > 12 ||
        !desktop.matches ||
        popupSuppressed()
      ) {
        return;
      }
      hasTriggered = true;
      loadKlaviyo();
      pushKlaviyo([
        "isIdentified",
        (identified: boolean) => {
          if (identified === false && !popupSuppressed()) {
            pushKlaviyo(["openForm", formId]);
          }
        },
      ]);
    };
    window.addEventListener("klaviyoForms", rememberPopupActivity);
    document.addEventListener("mouseleave", openPopup, { capture: true });

    return () => {
      window.removeEventListener("klaviyoForms", rememberPopupActivity);
      document.removeEventListener("mouseleave", openPopup, { capture: true });
      cleanupKlaviyoLoad();
      cleanupScrollGuard();
    };
  }, [enableExitPopup]);

  useEffect(() => {
    if (!KLAVIYO_COMPANY_ID || !isEnabledHost()) {
      return;
    }

    pushKlaviyo([
      "track",
      "Viewed Page",
      {
        PageName: document.title,
        URL: window.location.href,
        Path: pathname,
        Market: "United States",
        Currency: "USD",
        SourceSite: marketHost,
      },
    ]);

    const slug = pathname?.match(/^\/products\/([^/]+)/)?.[1];
    if (!slug || trackedProductSlugs.current.has(slug)) {
      return;
    }

    const product = productBySlug.get(slug);
    if (!product) {
      return;
    }

    const payload = productPayload(product);
    trackedProductSlugs.current.add(slug);

    pushKlaviyo(["track", "Viewed Product", payload]);
    pushKlaviyo([
      "trackViewedItem",
      {
        Title: payload.ProductName,
        ItemId: payload.ProductID,
        Categories: payload.Categories,
        ImageUrl: payload.ImageURL,
        Url: payload.URL,
        Metadata: {
          Brand: payload.Brand,
          Price: payload.Price,
          CompareAtPrice: payload.CompareAtPrice,
          Market: payload.Market,
        },
      },
    ]);
  }, [pathname]);

  useEffect(() => {
    if (!KLAVIYO_COMPANY_ID || !isEnabledHost()) {
      return;
    }

    function handleAddToCart(event: Event) {
      const detail = (event as CustomEvent<AddToCartEventDetail>).detail;
      const product = detail?.product;
      const item = detail?.item;

      if (!product && !item) {
        return;
      }

      const name = product?.name || item?.title || "Miroooo Product";
      const id =
        product?.plusBaseProductId ||
        product?.id ||
        item?.productId ||
        item?.productHandle ||
        "";
      const sku = product?.id || item?.variantId || item?.id || "";
      const price = product?.price ?? item?.unitPrice ?? 0;
      const image = product?.galleryImages?.[0]?.src || item?.image || "";
      const url = product?.handle
        ? `/products/${product.handle}`
        : item?.url || "/products/miroooo-x2";

      pushKlaviyo([
        "track",
        "Added to Cart",
        {
          $value: price,
          AddedItemProductName: name,
          AddedItemProductID: id,
          AddedItemSKU: sku,
          AddedItemCategories: ["Oral Care"],
          AddedItemImageURL: toAbsoluteUrl(image),
          AddedItemURL: toAbsoluteUrl(url),
          AddedItemPrice: price,
          AddedItemQuantity: item?.quantity || 1,
          ItemNames: [name],
          CheckoutURL: toAbsoluteUrl("/cart"),
          Items: [
            {
              ProductID: id,
              SKU: sku,
              ProductName: name,
              Quantity: item?.quantity || 1,
              ItemPrice: price,
              RowTotal: price * (item?.quantity || 1),
              ProductURL: toAbsoluteUrl(url),
              ImageURL: toAbsoluteUrl(image),
              ProductCategories: ["Oral Care"],
            },
          ],
          Market: "United States",
          Currency: "USD",
          SourceSite: marketHost,
        },
      ]);
    }

    function handleStartedCheckout(event: Event) {
      const detail = (event as CustomEvent<CheckoutEventDetail>).detail;
      const lines = detail?.lines ?? [];
      const items = lines.map(cartLinePayload);

      if (!items.length) {
        return;
      }

      const totalVal =
        typeof (detail?.totals as CartTotals)?.finalSubtotal === "number"
          ? (detail.totals as CartTotals).finalSubtotal
          : typeof (detail?.totals as { subtotal?: number })?.subtotal === "number"
            ? (detail.totals as { subtotal?: number }).subtotal
            : items.reduce((total, item) => total + item.RowTotal, 0);

      pushKlaviyo([
        "track",
        "Started Checkout",
        {
          $event_id: `us-miroooo-${Date.now()}`,
          $value: totalVal,
          ItemNames: items.map((item) => item.ProductName),
          CheckoutURL: toAbsoluteUrl("/cart"),
          Categories: Array.from(
            new Set(items.flatMap((item) => item.ProductCategories)),
          ),
          Items: items,
          Market: "United States",
          Currency: "USD",
          SourceSite: marketHost,
        },
      ]);
    }

    window.addEventListener("miroooo:added-to-cart", handleAddToCart);
    window.addEventListener("miroooo:add-to-cart", handleAddToCart);
    window.addEventListener("buudy:add-to-cart", handleAddToCart);
    window.addEventListener("miroooo:started-checkout", handleStartedCheckout);
    window.addEventListener("buudy:started-checkout", handleStartedCheckout);

    return () => {
      window.removeEventListener("miroooo:added-to-cart", handleAddToCart);
      window.removeEventListener("miroooo:add-to-cart", handleAddToCart);
      window.removeEventListener("buudy:add-to-cart", handleAddToCart);
      window.removeEventListener(
        "miroooo:started-checkout",
        handleStartedCheckout,
      );
      window.removeEventListener("buudy:started-checkout", handleStartedCheckout);
    };
  }, []);

  return null;
}
