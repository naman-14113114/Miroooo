'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  CartItem,
  CartTotals,
  calculateTotals,
  minimumCartQuantity,
  normalizeCartItems,
  knownPromoCode,
  brushPromoPercent,
  x2HeadsPurchaseOption,
} from '@/lib/cart';
import { getDefaultBrushColor, PRODUCTS } from '@/data/products';

interface CartContextType {
  items: CartItem[];
  appliedPromoCodes: string[];
  autoAppliedPromoCodes: string[];
  pendingAutoPromo: string | null;
  giftMessage: string;
  isOpen: boolean;
  isCheckoutLoading: boolean;
  checkoutError: string | null;
  totals: CartTotals;
  isHydrated: boolean;
  addItem: (item: Partial<CartItem> & { productHandle: string }) => void;
  addBundle: (productHandle: string, quantity: 1 | 2 | 3, colors: string[]) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string, options?: { auto?: boolean }) => { success: boolean; message: string };
  removePromoCode: (code: string) => void;
  saveGiftMessage: (msg: string) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  proceedToCheckout: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'miroooo_cart';
const LOCAL_STORAGE_EMPTY_KEY = 'miroooo_cart_empty';
const LOCAL_STORAGE_PROMOS_KEY = 'miroooo_promo_codes';
const LEGACY_PROMO_KEY = 'miroooo_promo_code';
const SESSION_AUTO_PROMOS_KEY = 'miroooo_auto_applied_promos';
const SESSION_PENDING_PROMO_KEY = 'miroooo_pending_auto_promo';
const LOCAL_STORAGE_GIFT_MSG_KEY = 'miroooo_gift_message';
const URL_PROMO_KEYS = ['promo', 'promoCode', 'promo_code', 'discount', 'discountCode', 'coupon'];

const normalizeCode = (code: string) => code.trim().toUpperCase().replace(/\s+/g, '');

function readSessionList(key: string): string[] {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((c): c is string => typeof c === 'string') : [];
  } catch {
    return [];
  }
}

function readUrlPromoCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    for (const key of URL_PROMO_KEYS) {
      const value = params.get(key);
      if (value) {
        const cleaned = normalizeCode(value);
        if (knownPromoCode(cleaned)) return cleaned;
      }
    }
  } catch {}
  return '';
}

function readPromoCodes(key: string): string[] | null {
  const saved = localStorage.getItem(key);
  if (saved === null) return null;
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((code): code is string => typeof code === 'string') : null;
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const currentItems = useRef<CartItem[]>([]);
  const receiveItems = useCallback((nextItems: CartItem[]) => {
    currentItems.current = nextItems;
    setItems(nextItems);
  }, []);
  const [appliedPromoCodes, setAppliedPromoCodes] = useState<string[]>([]);
  const currentPromos = useRef<string[]>([]);
  const receivePromos = useCallback((codes: string[]) => {
    currentPromos.current = codes;
    setAppliedPromoCodes(codes);
  }, []);
  const [autoAppliedPromoCodes, setAutoAppliedPromoCodes] = useState<string[]>([]);
  const currentAutoPromos = useRef<string[]>([]);
  const saveAutoPromos = useCallback((codes: string[]) => {
    currentAutoPromos.current = codes;
    setAutoAppliedPromoCodes(codes);
    try {
      sessionStorage.setItem(SESSION_AUTO_PROMOS_KEY, JSON.stringify(codes));
    } catch {}
  }, []);
  const [pendingAutoPromo, setPendingAutoPromo] = useState<string | null>(null);
  const currentPendingAutoPromo = useRef<string | null>(null);
  const savePendingAutoPromo = useCallback((code: string | null) => {
    currentPendingAutoPromo.current = code;
    setPendingAutoPromo(code);
    try {
      if (code) sessionStorage.setItem(SESSION_PENDING_PROMO_KEY, code);
      else sessionStorage.removeItem(SESSION_PENDING_PROMO_KEY);
    } catch {}
  }, []);
  const [giftMessage, setGiftMessage] = useState<string>('');
  const [isOpen, setIsOpen] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const isHydratedRef = useRef(false);
  const checkoutRequest = useRef<AbortController | null>(null);

  const invalidateCheckout = useCallback(() => {
    checkoutRequest.current?.abort();
    checkoutRequest.current = null;
    setIsCheckoutLoading(false);
    setCheckoutError(null);
  }, []);

  useEffect(() => () => checkoutRequest.current?.abort(), []);

  const loadPromosFromStorage = useCallback(() => {
    try {
      const scoped = readPromoCodes(LOCAL_STORAGE_PROMOS_KEY);
      const saved = scoped ?? (localStorage.getItem(LEGACY_PROMO_KEY) || '').split(',');
      const codes = saved.map(code => code.trim().toUpperCase()).filter(knownPromoCode).slice(0, 1);
      receivePromos(codes);
      const storedAuto = readSessionList(SESSION_AUTO_PROMOS_KEY).map(normalizeCode).filter((code) => codes.includes(code));
      currentAutoPromos.current = storedAuto;
      setAutoAppliedPromoCodes(storedAuto);
      try {
        const storedPending = sessionStorage.getItem(SESSION_PENDING_PROMO_KEY);
        if (storedPending && knownPromoCode(normalizeCode(storedPending))) {
          const normalized = normalizeCode(storedPending);
          currentPendingAutoPromo.current = normalized;
          setPendingAutoPromo(normalized);
        }
      } catch {}
    } catch (e) {
      console.warn('Failed to restore promo codes:', e);
    }
  }, [receivePromos]);

  const validatePromoForItems = useCallback((formatted: string, targetItems: CartItem[]) => {
    if (!formatted) return { ok: false, message: 'Please enter a promo code.' };
    if (!knownPromoCode(formatted)) return { ok: false, message: 'Invalid promo code.' };
    if (brushPromoPercent(formatted) > 0 &&
      !targetItems.some(item => item.productHandle === 'miroooo-x' || item.productHandle === 'miroooo-x2')) {
      return { ok: false, message: 'Add a Miroooo toothbrush to use this code (no discount on heads).' };
    }
    return { ok: true, message: 'Promo code applied successfully!' };
  }, []);

  const savePromoCodes = useCallback((codes: string[]) => {
    receivePromos(codes);
    try {
      localStorage.setItem(LOCAL_STORAGE_PROMOS_KEY, JSON.stringify(codes));
      localStorage.setItem(LEGACY_PROMO_KEY, codes.join(','));
    } catch (e) {
      console.warn('Failed to save promo codes:', e);
    }
  }, [receivePromos]);

  const loadCartFromStorage = useCallback(() => {
    if (!isHydratedRef.current) loadPromosFromStorage();
    try {
      const storedGiftMsg = localStorage.getItem(LOCAL_STORAGE_GIFT_MSG_KEY);
      if (storedGiftMsg) setGiftMessage(storedGiftMsg);

      const storedCart = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
      if (!storedCart || localStorage.getItem(LOCAL_STORAGE_EMPTY_KEY) === 'true') {
        receiveItems([]);
      } else {
        const parsed = JSON.parse(storedCart);
        if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
          receiveItems(normalizeCartItems(parsed.items));
        } else if (parsed && parsed.quantity > 0) {
          const pHandle = parsed.productId || 'miroooo-x2';
          const p = PRODUCTS[pHandle] || PRODUCTS['miroooo-x2'];
          const colors = Array.isArray(parsed.colors) && parsed.colors.length > 0 ? parsed.colors : ['Silver'];
          const newItems: CartItem[] = colors.slice(0, parsed.quantity).map((col: string, idx: number) => {
            const v = p.variants.find((vr) => vr.color.toLowerCase() === col.toLowerCase()) || p.variants[0];
            return {
              id: `${p.handle}-${v.color}-${idx}`,
              productHandle: p.handle,
              productId: p.plusBaseProductId,
              variantId: v.id,
              title: (p.handle === 'miroooo-x' || p.handle === 'miroooo-x2') ? `${p.name} (${v.color})` : p.name,
              subtitle: p.subtitle,
              color: v.color,
              quantity: 1,
              unitPrice: p.price,
              comparePrice: p.compareAt,
              image: v.image,
              url: `/products/${p.handle}${(p.handle === 'miroooo-x' || p.handle === 'miroooo-x2') ? `?color=${v.color}` : ''}`,
            };
          });
          receiveItems(normalizeCartItems(newItems));
        } else {
          receiveItems([]);
        }
      }
    } catch (e) {
      console.warn('Failed to load cart state from localStorage:', e);
    } finally {
      isHydratedRef.current = true;
      setIsHydrated(true);
    }
  }, [loadPromosFromStorage, receiveItems]);

  // Capture ?promo= / ?discount= / ?promoCode= / ?coupon= from URL and auto-apply when eligible
  useEffect(() => {
    if (!isHydrated) return;
    const urlPromo = readUrlPromoCode();
    const candidate = urlPromo || currentPendingAutoPromo.current || '';
    if (!candidate) return;
    const check = validatePromoForItems(candidate, currentItems.current);
    if (check.ok) {
      if (!currentPromos.current.includes(candidate)) {
        invalidateCheckout();
        savePromoCodes([candidate]);
        saveAutoPromos([candidate]);
      }
      savePendingAutoPromo(null);
    } else if (urlPromo) {
      savePendingAutoPromo(urlPromo);
    }
  }, [isHydrated, invalidateCheckout, saveAutoPromos, savePendingAutoPromo, savePromoCodes, validatePromoForItems]);

  // Listen for custom promo events (e.g. from email/popup triggers)
  useEffect(() => {
    const handleCustomPromo = (event: Event) => {
      const detail = (event as CustomEvent<{ code?: string; auto?: boolean }>).detail;
      const code = normalizeCode(detail?.code || '');
      if (!code || !knownPromoCode(code)) return;
      const check = validatePromoForItems(code, currentItems.current);
      if (check.ok) {
        invalidateCheckout();
        savePromoCodes([code]);
        if (detail?.auto !== false) saveAutoPromos([code]);
        savePendingAutoPromo(null);
      } else {
        savePendingAutoPromo(code);
      }
    };
    window.addEventListener('miroooo:apply-promo', handleCustomPromo as EventListener);
    return () => window.removeEventListener('miroooo:apply-promo', handleCustomPromo as EventListener);
  }, [invalidateCheckout, saveAutoPromos, savePendingAutoPromo, savePromoCodes, validatePromoForItems]);

  // Initial load and bfcache/tab sync listeners
  useEffect(() => {
    if (!isHydratedRef.current) loadCartFromStorage();

    const handlePageShow = (event: PageTransitionEvent) => {
      invalidateCheckout();
      if (event.persisted) {
        window.location.reload();
        return;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        invalidateCheckout();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.storageArea !== localStorage) return;
      if (e.key === LOCAL_STORAGE_PROMOS_KEY || e.key === LEGACY_PROMO_KEY || e.key === null) {
        invalidateCheckout();
        loadPromosFromStorage();
      }
      if (e.key === LOCAL_STORAGE_CART_KEY || e.key === LOCAL_STORAGE_EMPTY_KEY || e.key === LOCAL_STORAGE_GIFT_MSG_KEY || e.key === null) {
        invalidateCheckout();
        loadCartFromStorage();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, [loadCartFromStorage, loadPromosFromStorage, invalidateCheckout]);

  const mutateItems = useCallback((update: (items: CartItem[]) => CartItem[]) => {
    if (!isHydratedRef.current) loadCartFromStorage();
    const nextItems = normalizeCartItems(update(currentItems.current));
    receiveItems(nextItems);
    const pending = currentPendingAutoPromo.current;
    if (pending && currentPromos.current.length === 0) {
      const check = validatePromoForItems(pending, nextItems);
      if (check.ok) {
        savePromoCodes([pending]);
        saveAutoPromos([pending]);
        savePendingAutoPromo(null);
      }
    }
    try {
      if (nextItems.length === 0) {
        localStorage.removeItem(LOCAL_STORAGE_CART_KEY);
        localStorage.setItem(LOCAL_STORAGE_EMPTY_KEY, 'true');
      } else {
        const totalQty = nextItems.reduce((sum, i) => sum + i.quantity, 0);
        const allColors = nextItems.flatMap((i) => Array(i.quantity).fill(i.color || 'Silver'));

        const payload = {
          version: 2,
          items: nextItems,
          productId: nextItems[0].productHandle,
          quantity: totalQty,
          colors: allColors,
        };
        localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(payload));
        localStorage.removeItem(LOCAL_STORAGE_EMPTY_KEY);
      }
    } catch (e) {
      console.warn('Failed to save cart to localStorage:', e);
    }
  }, [loadCartFromStorage, receiveItems, saveAutoPromos, savePendingAutoPromo, savePromoCodes, validatePromoForItems]);

  const totals = useMemo(() => calculateTotals(items, appliedPromoCodes), [items, appliedPromoCodes]);

  const addItem = useCallback((itemData: Partial<CartItem> & { productHandle: string }) => {
    const product = PRODUCTS[itemData.productHandle];
    if (!product || product.handle === 'miroooo-water-flosser') return;
    invalidateCheckout();
    const color = itemData.color || getDefaultBrushColor();
    const variant = (itemData.variantId && product.variants.find((v) => v.id === itemData.variantId)) ||
      product.variants.find((v) => v.color.toLowerCase() === color.toLowerCase()) || product.variants[0];
    if (!variant || variant.available === false) return;
    const isBrush = itemData.productHandle === 'miroooo-x2' || itemData.productHandle === 'miroooo-x';

    const option = x2HeadsPurchaseOption({ title: itemData.title || '', purchaseOption: itemData.purchaseOption });
    if (product.handle.endsWith('-heads') && option === 'subscription') return;
    let addedItem: CartItem | undefined;
    mutateItems((currentItems) => {
      const existingIndex = currentItems.findIndex(
        (i) => i.productHandle === product.handle && i.variantId === variant.id &&
          (!i.productHandle.endsWith('-heads') || i.purchaseOption !== 'subscription')
      );

      if (existingIndex > -1) {
        const updated = [...currentItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(99, updated[existingIndex].quantity + (itemData.quantity || 1)),
          unitPrice: itemData.unitPrice !== undefined ? itemData.unitPrice : updated[existingIndex].unitPrice,
          comparePrice: itemData.comparePrice !== undefined ? itemData.comparePrice : updated[existingIndex].comparePrice,
          title: itemData.title || updated[existingIndex].title,
          subtitle: itemData.subtitle || updated[existingIndex].subtitle,
          purchaseOption: itemData.purchaseOption || updated[existingIndex].purchaseOption,
        };
        addedItem = updated[existingIndex];
        return updated;
      }

      const newItem: CartItem = {
        id: itemData.id || `${product.handle}-${variant.id}-${option}-${Date.now()}`,
        productHandle: product.handle,
        productId: product.plusBaseProductId,
        variantId: variant.id,
        title: itemData.title || (isBrush ? `${product.name} (${color})` : product.name),
        subtitle: itemData.subtitle || product.subtitle,
        purchaseOption: itemData.purchaseOption,
        color: variant.color,
        quantity: Math.min(99, itemData.quantity || 1),
        unitPrice: itemData.unitPrice !== undefined ? itemData.unitPrice : (variant.price ?? product.price),
        comparePrice: itemData.comparePrice !== undefined ? itemData.comparePrice : (variant.compareAt ?? product.compareAt),
        image: itemData.image || variant.image || product.galleryImages[0]?.src || '',
        url: itemData.url || `/products/${product.handle}${isBrush ? `?color=${color}` : ''}`,
      };

      addedItem = newItem;
      return [...currentItems, newItem];
    });
    if (addedItem && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('miroooo:added-to-cart', {
        detail: { product, item: addedItem },
      }));
    }
  }, [invalidateCheckout, mutateItems]);

  const addBundle = useCallback((productHandle: string, quantity: 1 | 2 | 3, colors: string[]) => {
    const product = PRODUCTS[productHandle] || PRODUCTS['miroooo-x2'];
    if (!product || product.handle === 'miroooo-water-flosser') return;
    invalidateCheckout();
    const isBrush = productHandle === 'miroooo-x2' || productHandle === 'miroooo-x';

    let addedItem: CartItem | undefined;
    mutateItems((currentItems) => {
      const withoutProduct = currentItems.filter((i) => i.productHandle !== productHandle);

      const newItems: CartItem[] = [];
      const colorCounts: Record<string, number> = {};
      colors.slice(0, quantity).forEach((c) => {
        colorCounts[c] = (colorCounts[c] || 0) + 1;
      });

      Object.entries(colorCounts).forEach(([col, count]) => {
        const variant = product.variants.find((v) => v.color.toLowerCase() === col.toLowerCase()) || product.variants[0];
        if (!variant || variant.available === false) return;
        newItems.push({
          id: `${productHandle}-${col}-${Date.now()}`,
          productHandle,
          productId: product.plusBaseProductId,
          variantId: variant.id,
          title: isBrush ? `${product.name} (${col})` : product.name,
          subtitle: product.subtitle,
          color: col as 'Grey' | 'Pink' | 'Silver',
          quantity: count,
          unitPrice: product.price,
          comparePrice: product.compareAt,
          image: variant.image || product.galleryImages[0]?.src || '',
          url: `/products/${product.handle}${isBrush ? `?color=${col}` : ''}`,
        });
      });

      addedItem = newItems[0];
      return [...withoutProduct, ...newItems];
    });
    if (addedItem && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('miroooo:added-to-cart', {
        detail: { product, item: addedItem },
      }));
    }
  }, [invalidateCheckout, mutateItems]);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    invalidateCheckout();
    mutateItems((currentItems) => {
      if (quantity <= 0) {
        return currentItems.filter((i) => i.id !== id);
      }
      return currentItems.map((i) => (i.id === id ? {
        ...i, quantity: Math.max(minimumCartQuantity(i), Math.min(99, quantity)),
      } : i));
    });
  }, [invalidateCheckout, mutateItems]);

  const removeItem = useCallback((id: string) => {
    invalidateCheckout();
    mutateItems((currentItems) => currentItems.filter((i) => i.id !== id));
  }, [invalidateCheckout, mutateItems]);

  const clearCart = useCallback(() => {
    invalidateCheckout();
    mutateItems(() => []);
  }, [invalidateCheckout, mutateItems]);

  const applyPromoCode = useCallback((code: string, options?: { auto?: boolean }) => {
    const formatted = normalizeCode(code);
    if (!formatted) return { success: false, message: 'Please enter a promo code.' };

    if (!isHydratedRef.current) loadCartFromStorage();

    const validation = validatePromoForItems(formatted, currentItems.current);
    if (!validation.ok) return { success: false, message: validation.message };

    invalidateCheckout();
    savePromoCodes([formatted]);
    if (options?.auto) saveAutoPromos([formatted]);
    else saveAutoPromos([]);
    savePendingAutoPromo(null);
    return { success: true, message: validation.message };
  }, [invalidateCheckout, loadCartFromStorage, saveAutoPromos, savePendingAutoPromo, savePromoCodes, validatePromoForItems]);

  const removePromoCode = useCallback((code: string) => {
    invalidateCheckout();
    const normalized = normalizeCode(code);
    savePromoCodes(currentPromos.current.filter(current => current !== normalized && current !== code));
    saveAutoPromos(currentAutoPromos.current.filter(current => current !== normalized && current !== code));
    if (currentPendingAutoPromo.current === normalized) savePendingAutoPromo(null);
  }, [invalidateCheckout, saveAutoPromos, savePendingAutoPromo, savePromoCodes]);

  const saveGiftMessage = useCallback((msg: string) => {
    const trimmed = msg.trim();
    setGiftMessage(trimmed);
    try {
      localStorage.setItem(LOCAL_STORAGE_GIFT_MSG_KEY, trimmed);
    } catch (e) {
      console.warn('Failed to save gift message:', e);
    }
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const proceedToCheckout = useCallback(async () => {
    const activeItems = currentItems.current;
    if (activeItems.length === 0 || checkoutRequest.current) return;
    const promos = currentPromos.current;
    const activeTotals = calculateTotals(activeItems, promos);
    const controller = new AbortController();
    checkoutRequest.current = controller;

    setIsCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const allowed = [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_term',
        'utm_content',
        'msclkid',
        'gclid',
        'fbclid',
        'source',
      ];
      let attribution: Record<string, string> = {};
      try {
        const fromSession = JSON.parse(sessionStorage.getItem('miroooo_attribution') || '{}');
        const fromLocal = JSON.parse(localStorage.getItem('miroooo_attribution') || '{}');
        attribution = { ...fromLocal, ...fromSession };
      } catch {}

      if (typeof window !== 'undefined') {
        const currentParams = new URLSearchParams(window.location.search);
        allowed.forEach((key) => {
          const val = currentParams.get(key) || attribution[key];
          if (val) attribution[key] = val;
        });

        window.dispatchEvent(
          new CustomEvent('miroooo:started-checkout', {
            detail: { lines: activeItems, totals: activeTotals },
          }),
        );
      }

      const checkoutItems = activeItems.map((item) => ({
        id: item.id,
        productHandle: item.productHandle,
        title: item.title,
        productId: item.productId,
        variantId: item.variantId,
        color: item.color,
        quantity: item.quantity,
        purchaseOption: item.purchaseOption,
      }));

      if (activeTotals.extraX1BrushHeadSets > 0) {
        checkoutItems.push({
          id: 'miroooo-x1-heads:free',
          productHandle: 'miroooo-x1-heads',
          title: 'Miroooo X1 Heads',
          productId: '1000000675471182',
          variantId: '1000020710139724',
          color: 'Heads',
          quantity: activeTotals.extraX1BrushHeadSets,
          purchaseOption: undefined,
        });
      }

      const brushEligible = activeTotals.x1Count + activeTotals.x2Count > 0;
      const promoEligible = (code: string) =>
        knownPromoCode(code) && (!brushPromoPercent(code) || brushEligible);
      const discountCode = promos.find(promoEligible) || '';

      const prepRes = await fetch('/api/checkout/prepare', {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: checkoutItems,
          discountCode,
          discountCodes: discountCode ? [discountCode] : [],
          attribution,
          giftMessage,
        }),
      });

      const data = await prepRes.json().catch(() => null);
      if (checkoutRequest.current !== controller) return;
      if (prepRes.ok && data?.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setCheckoutError(data?.error || 'Secure checkout is temporarily unavailable. Please try again.');
    } catch (err) {
      if (checkoutRequest.current !== controller) return;
      console.error('Checkout error:', err);
      setCheckoutError('Unable to connect to checkout. Please try again.');
    } finally {
      if (checkoutRequest.current === controller) {
        checkoutRequest.current = null;
        setIsCheckoutLoading(false);
      }
    }
  }, [giftMessage]);

  return (
    <CartContext.Provider
      value={{
        items,
        appliedPromoCodes,
        autoAppliedPromoCodes,
        pendingAutoPromo,
        giftMessage,
        isOpen,
        isCheckoutLoading,
        checkoutError,
        totals,
        isHydrated,
        addItem,
        addBundle,
        updateQuantity,
        removeItem,
        clearCart,
        applyPromoCode,
        removePromoCode,
        saveGiftMessage,
        openCart,
        closeCart,
        toggleCart,
        proceedToCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
