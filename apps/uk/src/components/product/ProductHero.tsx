'use client';

import { useState, useEffect, useRef } from 'react';
import { AnimatedIcon } from '@/components/ui/AnimatedIcon';
import { x1Gallery, x1GalleryMirooooX1 } from '@/data/x1Gallery';
import { x2Gallery } from '@/data/x2Gallery';
import { getFlosserHeroSlides } from '@/data/flosserGallery';
import { ProductAccordions } from './ProductAccordions';
import { getDefaultBrushColor, PRODUCTS, type Product } from '@/data/products';
import { formatPriceAmount } from '@/lib/cart';
import {
  headsComparePrice,
  headsDiscountPercent,
  headsUnitPrice,
  US_BRUSH_COMPARE_AT,
  US_PAIR_PRICE,
  US_TRIPLE_PRICE,
} from '@/lib/commerce';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { FreeBrushHeadsGift } from './FreeBrushHeadsGift';
import { ShippingInfoTooltip } from '@/components/ui/ShippingInfoTooltip';
import { useStickyAddToCart } from './useStickyAddToCart';

interface ProductHeroProps {
  product: Product;
  initialColor?: string;
  onColorChange?: (color: string) => void;
  isSimpleBuybox?: boolean;
  isPrimaryX2?: boolean;
  isMirooooX1Route?: boolean;
  isHalloween?: boolean;
}

interface InfographicBadge {
  pos: string;
  title: string;
  sub: string;
}

interface GallerySlide {
  type: 'image' | 'video';
  src?: string;
  alt: string;
  thumbImg: string;
  videoSrc?: string;
  poster?: string;
  badge?: InfographicBadge;
  badges?: InfographicBadge[];
  isModesBadge?: boolean;
}

export function ProductHero({
  product,
  initialColor = getDefaultBrushColor(),
  onColorChange,
  isSimpleBuybox = false,
  isPrimaryX2 = false,
  isMirooooX1Route = true,
  isHalloween = false,
}: ProductHeroProps) {
  const router = useRouter();
  const { addItem, addBundle } = useCart();
  const isX2 = product.handle === 'miroooo-x2';
  const isWaterFlosser = product.handle === 'miroooo-water-flosser' || product.handle === 'water-flosser';
  const defaultInitialColor = initialColor || (isWaterFlosser ? 'Black' : getDefaultBrushColor());

  // Active color & tier state
  const [selectedColor, setSelectedColor] = useState<string>(defaultInitialColor);
  const [selectedTier, setSelectedTier] = useState<'single' | 'bundle-2' | 'bundle-3'>('single');
  const [quantity, setQuantity] = useState(1);

  // Color choices per tier
  const [singleColor, setSingleColor] = useState<string>(initialColor);
  const [bundle2Colors, setBundle2Colors] = useState<[string, string]>([initialColor, isX2 ? initialColor : 'Grey']);
  const [bundle3Colors, setBundle3Colors] = useState<[string, string, string]>([initialColor, 'Grey', initialColor === 'Pink' ? 'Silver' : 'Pink']);

  // Addon checkbox for Buy 1 tier
  const [buy1HeadsChecked, setBuy1HeadsChecked] = useState(false);
  const [simpleHeadsChecked, setSimpleHeadsChecked] = useState(false);
  const [headsQuantity, setHeadsQuantity] = useState(1);
  const maxHeadsQuantity = Math.max(1, 99 - quantity);
  const simpleHeadsQuantity = Math.min(headsQuantity, maxHeadsQuantity);
  function changeHeadsQuantity(delta: number) {
    setHeadsQuantity(Math.max(1, Math.min(maxHeadsQuantity, simpleHeadsQuantity + delta)));
    setSimpleHeadsChecked(true);
  }
  const headsHandle = isX2 ? 'miroooo-x2-heads' : 'miroooo-x1-heads';
  const headsProduct = PRODUCTS[headsHandle];
  const showHeadsAddon = isSimpleBuybox && !isPrimaryX2 && (isX2 || product.handle === 'miroooo-x');
  const includeSimpleHeads = showHeadsAddon && simpleHeadsChecked;
  // Gallery active index & Lightbox state
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isLightboxZoomed, setIsLightboxZoomed] = useState(false);

  // Urgency banner countdown timer
  const [urgencyTime, setUrgencyTime] = useState('09:15:54');

  const { heroCtaRef, isStickyVisible } = useStickyAddToCart();
  const navRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);

  // Calculate midnight countdown (US Eastern time)
  useEffect(() => {
    const updateTimers = () => {
      const now = new Date();

      const easternParts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).formatToParts(now);
      const easternValue = (type: string) => Number(easternParts.find((part) => part.type === type)?.value || 0);
      const remaining = 86400 - ((easternValue('hour') % 24) * 3600 + easternValue('minute') * 60 + easternValue('second'));
      const hours = Math.floor(remaining / 3600);
      const minutes = Math.floor((remaining % 3600) / 60);
      const seconds = remaining % 60;
      setUrgencyTime(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync standalone color with gallery & tier choices
  const handleSelectStandaloneColor = (color: string) => {
    setSelectedColor(color);
    onColorChange?.(color);
    setSingleColor(color);
    setBundle2Colors([color, bundle2Colors[1]]);
    setBundle3Colors([color, bundle3Colors[1], bundle3Colors[2]]);
    setActiveMediaIndex(0);
  };

  useEffect(() => {
    const videos = document.querySelectorAll<HTMLVideoElement>('#MirooooGallerySlides video');
    videos.forEach((video) => {
      if (video.closest('.is-active')) video.play().catch(() => {});
      else video.pause();
    });
  }, [activeMediaIndex]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('gallery-open');
    return () => { document.body.style.overflow = overflow; document.body.classList.remove('gallery-open'); };
  }, [isLightboxOpen]);

  // Scroll thumbnails into view with active thumbnail centered
  useEffect(() => {
    if (navRef.current) {
      const container = navRef.current;
      const activeThumb = container.children[activeMediaIndex] as HTMLElement;
      if (activeThumb) {
        const containerRect = container.getBoundingClientRect();
        const thumbRect = activeThumb.getBoundingClientRect();

        const currentScrollTop = container.scrollTop;
        const thumbRelativeTop = thumbRect.top - containerRect.top + currentScrollTop;
        const targetScrollTop = thumbRelativeTop - (container.clientHeight - thumbRect.height) / 2;

        const currentScrollLeft = container.scrollLeft;
        const thumbRelativeLeft = thumbRect.left - containerRect.left + currentScrollLeft;
        const targetScrollLeft = thumbRelativeLeft - (container.clientWidth - thumbRect.width) / 2;

        container.scrollTo({
          top: Math.max(0, targetScrollTop),
          left: Math.max(0, targetScrollLeft),
          behavior: 'smooth',
        });
      }
    }
  }, [activeMediaIndex]);

  // Thumbnail scrolling arrow handler
  const scrollThumbnails = (dir: 'up' | 'down') => {
    if (navRef.current) {
      const offset = dir === 'up' ? -120 : 120;
      navRef.current.scrollBy({ top: offset, left: offset, behavior: 'smooth' });
    }
  };

  // Pricing calculations (US-only USD)
  const activeColor = isSimpleBuybox ? selectedColor : (selectedTier === 'single' ? singleColor : selectedColor);
  const activeVariant = product.variants.find((v) => v.color.toLowerCase() === (activeColor || '').toLowerCase()) || product.variants[0];
  const singlePrice = activeVariant?.price ?? product.price;
  const singleCompare = activeVariant?.compareAt ?? product.compareAt;
  const singleDiscountBadge = activeVariant?.discountBadge ?? `${Math.round((1 - singlePrice / singleCompare) * 100)}% OFF`;
  const heroCompareAt = singleCompare;
  const heroDiscountBadge = singleDiscountBadge;
  const bundle2Price = US_PAIR_PRICE;
  const bundle2Compare = US_BRUSH_COMPARE_AT * 2;
  const bundle3Price = US_TRIPLE_PRICE;
  const bundle3Compare = US_BRUSH_COMPARE_AT * 3;

  const currentPrice =
    isSimpleBuybox
      ? (isX2 ? singlePrice * quantity - (quantity === 2 ? 10 : quantity === 3 ? 30 : 0)
        : showHeadsAddon && quantity === 2 ? bundle2Price
        : showHeadsAddon && quantity === 3 ? bundle3Price : singlePrice * quantity)
        + (includeSimpleHeads ? headsUnitPrice(simpleHeadsQuantity) * simpleHeadsQuantity : 0)
      : selectedTier === 'single'
      ? singlePrice + (buy1HeadsChecked ? headsUnitPrice(1) : 0)
      : selectedTier === 'bundle-2'
      ? bundle2Price
      : bundle3Price;

  const addToCartLabel = isWaterFlosser
    ? 'Add to Cart + Free Gift Card'
    : isSimpleBuybox
    ? (quantity === 2
        ? 'Add to Cart + Free 4 Brush Heads'
        : quantity === 3
        ? 'Add to Cart + Free 6 Brush Heads'
        : 'Add to Cart + 3 Free Gifts')
    : (selectedTier === 'bundle-2'
        ? 'Add to Cart + Free 4 Brush Heads'
        : selectedTier === 'bundle-3'
        ? 'Add to Cart + Free 6 Brush Heads'
        : (buy1HeadsChecked ? 'Add to Cart + 4 Heads' : 'Add to Cart + 3 Free Gifts'));

  const selectedColours = isSimpleBuybox ? [selectedColor] : selectedTier === 'single' ? [singleColor] : selectedTier === 'bundle-2' ? bundle2Colors : bundle3Colors;
  const isSoldOut = selectedColours.some(color => product.variants.find(v => v.color === color)?.available === false);

  // Add to Cart handler
  const handleAddToCart = () => {
    if (isSoldOut) return;
    if (isWaterFlosser) {
      if (isSimpleBuybox) {
        addItem({
          productHandle: product.handle,
          color: selectedColor,
          quantity,
        });
      } else if (selectedTier === 'single') {
        addItem({
          productHandle: product.handle,
          color: singleColor,
          quantity: 1,
        });
      } else if (selectedTier === 'bundle-2') {
        addBundle(product.handle, 2, bundle2Colors);
      } else {
        addBundle(product.handle, 3, bundle3Colors);
      }
      router.push('/cart');
      return;
    }

    if (isSimpleBuybox) {
      addItem({
        productHandle: product.handle,
        color: selectedColor,
        quantity: isPrimaryX2 ? 1 : quantity,
      });
      if (includeSimpleHeads) {
        addItem({ productHandle: headsHandle, color: 'Default', quantity: simpleHeadsQuantity });
      }
      router.push('/cart');
      return;
    }

    if (selectedTier === 'single') {
      addItem({
        productHandle: product.handle,
        color: singleColor,
        quantity: 1,
      });
      if (buy1HeadsChecked) {
        addItem({
          productHandle: isX2 ? 'miroooo-x2-heads' : 'miroooo-x1-heads',
          color: 'Default',
          quantity: 1,
        });
      }
    } else if (selectedTier === 'bundle-2') {
      addBundle(product.handle, 2, bundle2Colors);
    } else {
      addBundle(product.handle, 3, bundle3Colors);
    }
    router.push('/cart');
  };

  // Gallery items for X2 (dynamically reactive to selected color)
  const getX2Slides = (): GallerySlide[] => {
    const colorLower = selectedColor.toLowerCase();
    const heroImage =
      colorLower === 'pink'
        ? '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-global-dental-innovation-award.webp'
        : colorLower === 'grey'
        ? '/assets_ref/x2/gallery/b6.webp'
        : '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-global-dental-innovation-award.webp';

    const heroAlt =
      colorLower === 'pink'
        ? 'Miroooo X2 Sonic Electric Toothbrush Pink with Global Dental Innovation 2026 Award and Luxury Travel Case'
        : colorLower === 'grey'
        ? 'Miroooo X2 Sonic Electric Toothbrush Grey with Global Dental Innovation 2026 Award and Luxury Travel Case'
        : 'Miroooo X2 Sonic Electric Toothbrush Silver with Global Dental Innovation 2026 Award and Luxury Travel Case';

    const uprightGrip =
      colorLower === 'pink'
        ? '/assets_ref/x2/gallery/miroooo-x2-rose-pink-sonic-electric-toothbrush-lightweight-handle.webp'
        : colorLower === 'grey'
        ? '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-upright-grip.webp'
        : '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-upright-grip.webp';

    const inHandGrip =
      colorLower === 'pink'
        ? '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-in-hand.webp?v=pink-v2'
        : colorLower === 'grey'
        ? '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-in-hand.webp'
        : '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-in-hand.webp';

    const slides: GallerySlide[] = [
      {
        type: 'image',
        src: heroImage,
        alt: heroAlt,
        thumbImg: heroImage,
      },
      {
        type: 'video',
        videoSrc: '/assets_ref/x2/vbj9qc-h264-hd.mp4',
        poster: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-video-thumbnail.webp',
        alt: 'Miroooo X2 Video Showcase',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-video-thumbnail.webp',
      },
      {
        type: 'image',
        src: uprightGrip,
        alt: colorLower === 'pink' ? 'Miroooo X2 rose pink sonic electric toothbrush held in two hands, showing the brush head and power button' : `Miroooo X2 Sonic Electric Toothbrush ${selectedColor} Upright Grip in Hand`,
        thumbImg: uprightGrip,
        ...(colorLower === 'silver'
          ? {
              badge: {
                pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
                title: '51g Ultra<br>Lightweight',
                sub: 'Featherlight Handle For<br>Fatigue-Free Brushing',
              },
            }
          : colorLower === 'pink'
          ? {
              badge: {
                pos: 'miroooo-infographic-badge--top-right',
                title: '51g Ultra<br>Lightweight',
                sub: 'Featherlight Handle For<br>Fatigue-Free Brushing',
              },
            }
          : {
              badges: [
                {
                  pos: 'miroooo-infographic-badge--top-left',
                  title: '51g Ultra<br>Lightweight',
                  sub: 'Featherlight Handle For<br>Fatigue-Free Brushing',
                },
                {
                  pos: 'miroooo-infographic-badge--top-right',
                  title: '90-Day Battery<br>Life',
                  sub: '3 Full Months Power<br>On A Single Charge',
                },
              ],
            }),
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-luxury-travel-case-lifestyle.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Luxury Travel Case Lifestyle Presentation',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-luxury-travel-case-lifestyle.webp',
        badge: {
          pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
          title: 'Free Luxury<br>Travel Case',
          sub: 'Travel-Friendly Slim Case<br>Included For On-The-Go Care',
        },
      },
      ...(colorLower === 'silver'
        ? [
            {
              type: 'image' as const,
              src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-90-day-battery-life.webp',
              alt: 'Miroooo X2 Sonic Electric Toothbrush Silver 90-Day Battery Life',
              thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-90-day-battery-life.webp',
              badge: {
                pos: 'miroooo-infographic-badge--bottom-left',
                title: '90-Day Battery<br>Life',
                sub: '3 Full Months Power<br>On A Single Charge',
              },
            },
          ]
        : []),
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-ipx7-waterproof-submersion.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush IPX7 Full Immersion Waterproof Design',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-ipx7-waterproof-submersion.webp',
        badge: {
          pos:
            colorLower === 'grey' || colorLower === 'silver'
              ? 'miroooo-infographic-badge--bottom-right miroooo-infographic-badge--white'
              : 'miroooo-infographic-badge--bottom-right',
          title: 'IPX7 100% Waterproof',
          sub: 'Shower-Safe & Fully Submersible',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-45-degree-bass-sweep-action.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush 45-Degree Bass Sweep Method Sonic Vibration',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-45-degree-bass-sweep-action.webp',
        badge: {
          pos: 'miroooo-infographic-badge--bottom-left',
          title: '45° Bass Sweep<br>Motion',
          sub: 'Dentist-Approved<br>Gumline Cleaning',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-usbc-fast-charging-port.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Concealed USB-C Fast Charging Port',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-usbc-fast-charging-port.webp',
        badge: {
          pos: 'miroooo-infographic-badge--top-right',
          title: 'USB-C Fast<br>Charging',
          sub: 'Full 2-Hour Quick Charge<br>Universal Type-C Port',
        },
      },
      {
        type: 'image',
        src: inHandGrip,
        alt: `Miroooo X2 Sonic Electric Toothbrush ${selectedColor} Dynamic Grip in Hand`,
        thumbImg: inHandGrip,
        badge: {
          pos:
            colorLower === 'silver'
              ? 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white'
              : 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
          title: 'Whisper-Quiet<br>Operation',
          sub: 'Sub-45dB Acoustic<br>Sonic Motor',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-smart-microchip-architecture.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Intelligent Microprocessor and Internal Circuitry',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-smart-microchip-architecture.webp',
        badge: {
          pos: 'miroooo-infographic-badge--top-left',
          title: 'Smart Pressure Sensor',
          sub: 'Intelligent Microchip Protects Gums',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-precision-bristle-head-halo-ring.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Precision DuPont Bristle Head and LED Halo Ring',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-precision-bristle-head-halo-ring.webp',
        isModesBadge: true,
      },
      ...(colorLower === 'grey'
        ? [
            {
              type: 'image' as const,
              src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-stone-vanity.webp',
              alt: 'Miroooo X2 Sonic Electric Toothbrush Grey on Stone Vanity',
              thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-stone-vanity.webp',
            },
          ]
        : []),
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-aerospace-aluminum-body.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Aerospace Grade Aluminum Alloy Finish',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-aerospace-aluminum-body.webp',
        badge: {
          pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
          title: 'Aerospace<br>Aluminum Body',
          sub: 'Precision CNC<br>Anodized Unibody',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-handbag-travel-case.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Portable Luxury Travel Case in Handbag',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-handbag-travel-case.webp',
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-ventilated-travel-case.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush Ventilated Protective Travel Case',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-ventilated-travel-case.webp',
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-dupont-bristle-head-macro.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush DuPont Multi-Action Replacement Bristle Head',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-dupont-bristle-head-macro.webp',
        badge: {
          pos: 'miroooo-infographic-badge--top-left',
          title: 'DuPont™<br>Premium Bristles',
          sub: 'End-Rounded For<br>Gentle Enamel Care',
        },
      },
      {
        type: 'image',
        src: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-smile-coach-app.webp',
        alt: 'Miroooo X2 Sonic Electric Toothbrush and Smile Coach Companion App on Smartphone',
        thumbImg: '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-smile-coach-app.webp',
      },
    ];
    const variant = x2Gallery[selectedColor as keyof typeof x2Gallery] || x2Gallery.Silver;
    let imageIndex = 0;
    return slides.map((slide) => {
      if (slide.type === 'video') return slide;
      const index = imageIndex++;
      return { ...slide, src: variant.images[index], thumbImg: variant.thumbnails[index], alt: variant.alts[index] };
    });
  };

  const getX1Slides = (): GallerySlide[] => {
    const gallerySource = isMirooooX1Route ? x1GalleryMirooooX1 : x1Gallery;
    const variant = gallerySource[selectedColor as keyof typeof gallerySource] || gallerySource.Silver;
    return variant.images.map((src, index): GallerySlide => {
      const isVideo = src.endsWith('.mp4');
      const thumb = variant.thumbnails[index];

      let badge: GallerySlide['badge'] | undefined;
      let isModesBadge = false;

      if (isMirooooX1Route) {
        if (src.includes('luxury-travel-case-lifestyle.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: 'Free Luxury<br>Travel Case',
            sub: 'Travel-Friendly Slim Case<br>Included For On-The-Go Care',
          };
        } else if (
          src.includes('Silver-3.webp') ||
          src.includes('silver-twin-wet-stone') ||
          src.includes('Pink-5.webp') ||
          src.includes('Grey-5.webp')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white',
            title: 'IPX7 100% Waterproof',
            sub: 'Shower-Safe & Fully Submersible',
          };
        } else if (
          src.includes('Sonic toothbrush floating on glossy black water-2') ||
          src.includes('grey-ipx7-waterproof-floating')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'IPX7 100% Waterproof',
            sub: 'Shower-Safe & Fully Submersible',
          };
        } else if (
          src.includes('grey-twin-lava-rock.webp') ||
          (src.includes('silver-grey-twin-lava-rock') && selectedColor === 'Grey')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'Aerospace<br>Aluminum Body',
            sub: 'Precision CNC<br>Anodized Unibody',
          };
        } else if (
          src.includes('grey-flat-lay-water-glass.webp') ||
          src.includes('grey-flat-lay-included-brush-heads')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: '2 Free<br>Brush Heads',
            sub: 'Included Free For Today Only',
          };
        } else if (
          src.includes('grey-replacement-heads-counter.webp') ||
          src.includes('replacement-brush-heads-beside-retail-carton')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: '2 Free<br>Brush Heads',
            sub: 'Included Free For Today Only',
          };
        } else if (
          src.includes('pink-lifestyle-in-hand.webp') ||
          src.includes('pink-51g-ultralight-in-hand')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: '51g Ultra<br>Lightweight',
            sub: 'Featherlight Handle For<br>Fatigue-Free Brushing',
          };
        } else if (
          src.includes('390f19e3-c9d8-4ec1-a9b0-4360f7860c48') ||
          src.includes('silver-51g-ultralight-wall') ||
          src.includes('grey-dark-metallic-vanity')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: '51g Ultra<br>Lightweight',
            sub: 'Featherlight Handle For<br>Fatigue-Free Brushing',
          };
        } else if (src.includes('pink-whisper-quiet-beach-lifestyle')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: 'Whisper-Quiet<br>Operation',
            sub: 'Sub-50dB Acoustic<br>Sonic Motor',
          };
        } else if (
          src.includes('fast-charging-dock') ||
          src.includes('White-toothbrush-with-subtle-MIROOOO-dock-logo.webp') ||
          src.includes('charging-dock')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'USB-C Fast<br>Charging',
            sub: 'Full 2-Hour Quick Charge<br>Universal Type-C Port',
          };
        } else if (
          src.includes('silver-60-day-battery-counter')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: '60-Day Battery<br>Life',
            sub: '2 Full Months Power<br>On A Single Charge',
          };
        } else if (
          src.includes('pink-robe-routine-lifestyle') ||
          src.includes('grey-set-branded-speckled-stone')
        ) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: '60-Day Battery<br>Life',
            sub: '2 Full Months Power<br>On A Single Charge',
          };
        } else if (src.includes('smart-pressure-sensor.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'Smart Pressure Sensor',
            sub: 'Intelligent Microchip Protects Gums',
          };
        } else if (src.includes('whisper-quiet-acoustic-motor.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'Whisper-Quiet<br>Operation',
            sub: 'Sub-45dB Acoustic<br>Sonic Motor',
          };
        } else if (src.includes('Grey-2.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white',
            title: 'Whisper-Quiet<br>Operation',
            sub: 'Sub-45dB Acoustic<br>Sonic Motor',
          };
        } else if (src.includes('Pink-2.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: 'Whisper-Quiet<br>Operation',
            sub: 'Sub-45dB Acoustic<br>Sonic Motor',
          };
        } else if (src.includes('Silver-11.webp') || src.includes('Pink-8.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left max-w-[160px] miroooo-infographic-badge--white',
            title: 'DuPont™<br>Precision<br>Bristles',
            sub: 'End-Rounded For<br>Gentle Enamel Care',
          };
        } else if (src.includes('Grey-8.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white',
            title: '3 Tailored<br>Clean Modes',
            sub: 'Standard, Whitening &<br>Deep Clean Precision',
          };
          isModesBadge = false;
        } else if (src.includes('3-cleaning-modes.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: '3 Tailored<br>Clean Modes',
            sub: 'Standard, Whitening &<br>Deep Clean Precision',
          };
          isModesBadge = false;
        } else if (src.includes('Pink-4.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-right miroooo-infographic-badge--white',
            title: '3 Tailored<br>Clean Modes',
            sub: 'Standard, Whitening &<br>Deep Clean Precision',
          };
          isModesBadge = false;
        } else if (src.includes('Grey-4.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white',
            title: 'Aerospace<br>Aluminum Body',
            sub: 'Precision CNC<br>Anodized Unibody',
          };
        }
      } else {
        if (src.includes('Pink-2.webp') || src.includes('Grey-2.webp') || src.includes('Silver-1.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: 'Whisper-Quiet<br>Operation',
            sub: 'Sub-50dB Acoustic<br>Sonic Motor',
          };
        } else if (src.includes('luxury-travel-case-lifestyle.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-right miroooo-infographic-badge--white',
            title: 'Ultra<br>Lightweight (51g)',
            sub: 'Travel-Friendly Slim Case',
          };
        } else if (src.includes('Pink-4.webp') || src.includes('Grey-8.webp') || src.includes('Silver-2.webp')) {
          isModesBadge = true;
        } else if (src.includes('Grey-4.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left',
            title: 'Aerospace<br>Aluminum Body',
            sub: 'Precision CNC<br>Anodized Unibody',
          };
        } else if (src.includes('Pink-5.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left miroooo-infographic-badge--white',
            title: 'IPX7 100% Waterproof',
            sub: 'Shower-Safe & Fully Submersible',
          };
        } else if (src.includes('Grey-5.webp') || src.includes('Silver-3.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white',
            title: 'IPX7 100% Waterproof',
            sub: 'Shower-Safe & Fully Submersible',
          };
        } else if (src.includes('Pink-8.webp') || src.includes('Silver-11.webp')) {
          badge = {
            pos: 'miroooo-infographic-badge--top-left',
            title: 'DuPont™<br>Precision Bristles',
            sub: 'End-Rounded For<br>Gentle Enamel Care',
          };
        }
      }

      return {
        type: isVideo ? 'video' : 'image',
        ...(isVideo ? { videoSrc: src, poster: thumb } : { src }),
        thumbImg: thumb,
        alt: (variant as unknown as { alts?: readonly string[] }).alts?.[index] || `Miroooo X1 ${selectedColor} product view ${index + 1}`,
        badge,
        isModesBadge,
      };
    });
  };

  const gallerySlides: GallerySlide[] = isX2
    ? getX2Slides()
    : isWaterFlosser
    ? (getFlosserHeroSlides(selectedColor) as GallerySlide[])
    : getX1Slides();
  const totalSlides = gallerySlides.length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLightboxOpen(false);
        setIsLightboxZoomed(false);
      }
      if (!isLightboxOpen || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      setIsLightboxZoomed(false);
      setActiveMediaIndex((index) => (index + (event.key === 'ArrowRight' ? 1 : totalSlides - 1)) % totalSlides);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLightboxOpen, totalSlides]);

  useEffect(() => {
    router.prefetch('/cart');
  }, [router]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const diffX = touch.clientX - touchStartXRef.current;
    const diffY = touch.clientY - touchStartYRef.current;
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX < 0) {
        // Swipe left -> next
        setActiveMediaIndex((prev) => (prev + 1) % totalSlides);
      } else {
        // Swipe right -> prev
        setActiveMediaIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
      }
    }
  };

  // Helper to get checkout thumbnail image for sticky bar
  const getColorThumbnail = (color: string) => {
    const col = color.toLowerCase();
    if (isWaterFlosser) {
      if (col.includes('white')) {
        return '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-white-porcelain-pedestal-uk.webp';
      }
      return '/assets_ref/flosser/gallery/miroooo-cordless-water-flosser-black-ivory-stone-uk.webp';
    }
    if (isX2) {
      if (col === 'pink') return '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-pink-checkout.webp';
      if (col === 'grey') return '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-grey-checkout.webp';
      return '/assets_ref/x2/gallery/miroooo-x2-sonic-electric-toothbrush-silver-checkout.webp';
    } else {
      if (col === 'pink') {
        return '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-pink-retail-packaging.webp';
      }
      if (col === 'grey') {
        return '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-grey-retail-packaging.webp';
      }
      return '/assets_ref/x/gallery/miroooo-x1-sonic-electric-toothbrush-silver-retail-packaging.webp';
    }
  };

  return (
    <div id="shopify-section-template--24203751129433__main-product" className="shopify-section">
      <div className="section section--padding section--rounded relative" style={{ paddingTop: 0, paddingBottom: 0 }}>
        <div className="page-width relative">
          <div id="miroooo-urgency-banner" className="x2-urgency-banner" role="region" aria-label="Limited Time Upgrade Offer">
            <div className="x2-urgency-banner__left">
              <span className="x2-urgency-banner__icon" aria-hidden="true">
                🔥
              </span>
              <div className="x2-urgency-banner__text-wrap">
                <span className="x2-urgency-banner__eyebrow">
                  CHRISTMAS SALE
                </span>
                <strong className="x2-urgency-banner__headline">
                  {isWaterFlosser ? 'Free Miroooo Digital Gift Card ($10 Value) Included' : isX2 ? 'Get X2 + 3 Free Gifts for today only' : '3 Free Gifts for today only'}
                </strong>
              </div>
            </div>

            <div className="x2-urgency-banner__right">
              <div className="x2-urgency-banner__applied" id="x2BannerApplied" role="status" aria-label="Discount applied">
                <svg className="x2-applied-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                  <path d="M16.667 5 7.5 14.167 3.333 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="x2-applied-text">APPLIED</span>
              </div>

              <div className="x2-urgency-banner__timer-block">
                <span className="x2-timer-label">OFFER ENDS IN</span>
                <span className="x2-timer-digits" id="x2CountdownTimer" aria-live="off" aria-label="Offer ends at midnight Eastern time">
                  {urgencyTime}
                </span>
              </div>
            </div>
          </div>

          <div className="featured-product product product--columns flex flex-col items-start lg:grid gap-5 w-full relative">
            {/* Left: Product Gallery */}
            <div className="product__gallery product__gallery--full_width block w-full relative" aria-label="Product Gallery">
              <div className="miroooo-minmun-gallery" id="MirooooMainGallery">
                {/* Thumbnails Navigation Strip */}
                <div className="miroooo-gallery__nav-wrap" aria-label="Product image thumbnails">
                  <button
                    type="button"
                    className="miroooo-gallery__nav-arrow miroooo-gallery__nav-arrow--prev"
                    id="MirooooGalleryNavPrev"
                    aria-label="Scroll thumbnails up"
                    onClick={() => scrollThumbnails('up')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="18 15 12 9 6 15"></polyline>
                    </svg>
                  </button>

                  <div className="miroooo-gallery__nav" id="MirooooGalleryNav" ref={navRef}>
                    {gallerySlides.map((slide, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`miroooo-gallery__thumb ${activeMediaIndex === idx ? 'is-active' : ''}`}
                        data-index={idx}
                        aria-label={slide.alt}
                        aria-current={activeMediaIndex === idx ? 'true' : 'false'}
                        onClick={() => setActiveMediaIndex(idx)}
                      >
                        <div className={`thumb-inner ${slide.type === 'video' ? 'thumb-video-inner' : ''}`}>
                          <img src={slide.thumbImg} alt={slide.alt} loading="eager" decoding="async" />
                          {slide.type === 'video' && (
                            <span className="thumb-play-icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="miroooo-gallery__nav-arrow miroooo-gallery__nav-arrow--next"
                    id="MirooooGalleryNavNext"
                    aria-label="Scroll thumbnails down"
                    onClick={() => scrollThumbnails('down')}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                </div>

                {/* Main 1:1 Featured Media Stage */}
                <div className="miroooo-gallery__stage-wrap">
                  <div
                    className="miroooo-gallery__stage"
                    id="MirooooGalleryStage"
                    role="region"
                    aria-label="Product media carousel"
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    <button
                      type="button"
                      className="miroooo-gallery__arrow miroooo-gallery__arrow--prev"
                      id="MirooooGalleryPrevBtn"
                      aria-label="Previous product image"
                      onClick={() => setActiveMediaIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                      </svg>
                    </button>

                    <div className="miroooo-gallery__slides" id="MirooooGallerySlides">
                      {gallerySlides.map((slide, idx) => {
                        return (
                          <div
                            key={idx}
                            className={`miroooo-gallery__slide gallery-zoom-cursor ${activeMediaIndex === idx ? 'is-active' : ''}`}
                            aria-hidden={activeMediaIndex !== idx}
                            inert={activeMediaIndex !== idx}
                            data-media-type={slide.type}
                            data-index={idx}
                            onClick={() => {
                              setIsLightboxOpen(true);
                              setIsLightboxZoomed(false);
                            }}
                          >
                            {slide.type === 'video' ? (
                              <div
                                className="video-wrapper"
                                style={{
                                  width: 'auto',
                                  height: '100%',
                                  maxHeight: '100%',
                                  maxWidth: '100%',
                                  aspectRatio: '9 / 16',
                                  borderRadius: '16px',
                                  overflow: 'hidden',
                                  transform: 'translateZ(0)',
                                  WebkitMaskImage: '-webkit-radial-gradient(white, black)',
                                }}
                              >
                                <video
                                  id="gallery-featured-video"
                                  src={slide.videoSrc}
                                  poster={slide.poster}
                                  autoPlay={activeMediaIndex === idx}
                                  loop
                                  muted
                                  playsInline
                                  disablePictureInPicture
                                  controlsList="nodownload nofullscreen noremoteplayback"
                                  preload={activeMediaIndex === idx ? 'auto' : 'none'}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    aspectRatio: '9 / 16',
                                    objectFit: 'cover',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    display: 'block',
                                  }}
                                ></video>
                              </div>
                            ) : (
                              <>
                                <img
                                  src={slide.src}
                                  alt={slide.alt}
                                  width="1000"
                                  height="1000"
                                  fetchPriority={activeMediaIndex === idx ? 'high' : 'auto'}
                                  loading={activeMediaIndex === idx ? 'eager' : 'lazy'}
                                  decoding="async"
                                />
                                {slide.badges ? (
                                  slide.badges.map((b, bIdx) => (
                                    <div key={bIdx} className={`miroooo-infographic-badge ${b.pos}`}>
                                      <div className="miroooo-infographic-badge__header">
                                        <span
                                          className="miroooo-infographic-badge__title"
                                          dangerouslySetInnerHTML={{ __html: b.title }}
                                        ></span>
                                      </div>
                                      <span
                                        className="miroooo-infographic-badge__sub"
                                        dangerouslySetInnerHTML={{ __html: b.sub }}
                                      ></span>
                                    </div>
                                  ))
                                ) : slide.badge ? (
                                  <div className={`miroooo-infographic-badge ${slide.badge.pos}`}>
                                    <div className="miroooo-infographic-badge__header">
                                      <span
                                        className="miroooo-infographic-badge__title"
                                        dangerouslySetInnerHTML={{ __html: slide.badge.title }}
                                      ></span>
                                    </div>
                                    <span
                                      className="miroooo-infographic-badge__sub"
                                      dangerouslySetInnerHTML={{ __html: slide.badge.sub }}
                                    ></span>
                                  </div>
                                ) : null}
                                {slide.isModesBadge && (
                                  <div
                                    className={`miroooo-infographic-badge ${
                                      isMirooooX1Route
                                        ? 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white'
                                        : 'miroooo-infographic-badge--top-left'
                                    }`}
                                  >
                                    <div className="miroooo-infographic-badge__header">
                                      <span className="miroooo-infographic-badge__title">
                                        {isX2 || isMirooooX1Route ? (
                                          <>3 Tailored<br />Clean Modes</>
                                        ) : (
                                          <>3 Cleaning<br />Modes</>
                                        )}
                                      </span>
                                    </div>
                                    <div className="miroooo-infographic-modes">
                                      <div className="miroooo-infographic-mode-item">
                                        <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--purple" aria-hidden="true"></span>
                                        <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Standard' : 'Clean'}</span>
                                      </div>
                                      <div className="miroooo-infographic-mode-item">
                                        <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--blue" aria-hidden="true"></span>
                                        <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Whitening' : 'Soft'}</span>
                                      </div>
                                      <div className="miroooo-infographic-mode-item">
                                        <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--green" aria-hidden="true"></span>
                                        <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Deep Clean' : 'White'}</span>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className="miroooo-gallery__arrow miroooo-gallery__arrow--next"
                      id="MirooooGalleryNextBtn"
                      aria-label="Next product image"
                      onClick={() => setActiveMediaIndex((prev) => (prev + 1) % totalSlides)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Product Info / Buy Box */}
            <div
              id="ProductInfo-template--24203751129433__main-product-9593510658393"
              className="product__info block sticky w-full"
            >
              {/* 1. Green Stars Rating Badge */}
              <div className="product__title">
                <a
                  href="#shopify-section-template--24203751129433__reviews"
                  className="product__reviews-badge inline-flex items-center gap-2 mb-2 no-underline hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '8px', textDecoration: 'none' }}
                >
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }} aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <img
                        key={i}
                        src="/assets/star.png"
                        alt="★"
                        width="16"
                        height="15"
                        style={{ width: '16px', height: '15px', display: 'block', objectFit: 'contain' }}
                        loading="eager"
                        decoding="async"
                      />
                    ))}
                  </div>
                  <span
                    className="product__reviews-text"
                    style={{
                      color: isHalloween ? '#ffffff' : 'rgba(255, 255, 255, 0.9)',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                    }}
                  >
                    4.9 · TRUSTED BY 40,000+ CUSTOMERS
                  </span>
                </a>
                <div style={{ position: 'relative' }}>
                  <h1
                    className="heading leading-none product-title-sm mobile:product-title-sm col-span-full font-bold"
                    id="main-product-title"
                    style={{ fontSize: '40px', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em', margin: '4px 0 2px 0', color: '#ffffff' }}
                  >
                    {product.name} - {selectedColor}
                  </h1>
                </div>
              </div>

              {/* 2. Price Display */}
              <div className="product__price grid gap-2 mt-1" id="main-product-price-section">
                <div className="flex flex-wrap items-baseline gap-2" style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white" id="main-price-display" style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff' }}>
                    {formatPriceAmount(singlePrice)}
                  </span>
                  {heroCompareAt > singlePrice && (
                    <span className="text-base sm:text-lg price-compare-strike" id="main-compare-price-display" title={`Compare at ${formatPriceAmount(heroCompareAt)}`} style={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '1.15rem' }}>
                      {formatPriceAmount(heroCompareAt)}
                    </span>
                  )}
                  {heroCompareAt > singlePrice && (
                    <div className="inline-flex items-center gap-2 py-0.5" id="main-discount-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontFamily: "var(--font-didot), 'Playfair Display', Georgia, serif", fontSize: '24px', fontWeight: 400, lineHeight: 1, color: '#00b67a', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{heroDiscountBadge}</span>
                      <span aria-hidden="true" style={{ display: 'inline-block', width: '1px', height: '22px', background: 'rgba(255, 255, 255, 0.3)', flexShrink: 0 }} />
                      <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.15, flexShrink: 0 }}>
                        <span style={{ fontFamily: "var(--font-inter), Inter, sans-serif", fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#ffffff', lineHeight: 1.15 }}>CHRISTMAS</span>
                        <span style={{ fontFamily: "var(--font-inter), Inter, sans-serif", fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.15 }}>SALE</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Bullet Features */}
              <div className="product__features-list my-4" style={{ margin: '16px 0 18px 0' }}>
                {isWaterFlosser ? (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'rgba(255, 255, 255, 0.9)', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', flexShrink: 0, background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
                      </span>
                      <span><strong>60–138 PSI Precision Micro-Jets</strong> powered by high-frequency piston pump.</span>
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', flexShrink: 0, background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="16" height="10" rx="2" ry="2"></rect><line x1="22" y1="11" x2="22" y2="13"></line><polyline points="11 9 9 12 12 12 10 15"></polyline></svg>
                      </span>
                      <span>Up to <strong>60 days battery life</strong> (2000mAh) on a single 3-hour USB-C charge.</span>
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', flexShrink: 0, background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                      </span>
                      <span>Includes <strong>7 specialized precision nozzles</strong> + Free {formatPriceAmount(10)} Miroooo Gift Voucher.</span>
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#ffffff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', flexShrink: 0, background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                      </span>
                      <span><strong>320ml High-Capacity Reservoir</strong> with IPX7 100% submersible waterproof rating.</span>
                    </li>
                  </ul>
                ) : (
                  <ul
                    aria-label="Key product specifications"
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: 0,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      columnGap: '14px',
                      rowGap: '12px',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontSize: 'clamp(12.5px, 1.05vw, 13.75px)',
                      lineHeight: 1.35,
                    }}
                  >
                    {[
                      {
                        key: 'battery',
                        icon: (
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="2.5" y="6.75" width="16.5" height="10.5" rx="2.75" />
                            <path d="M21.25 10.25v3.5" />
                            <path d="M11.5 9.25 9 12.25h3.25l-1.75 2.5" />
                          </svg>
                        ),
                        label: (
                          <>
                            <strong style={{ color: '#ffffff', fontWeight: 700 }}>{isX2 ? '90-day' : '60-day'}</strong> battery on one charge
                          </>
                        ),
                      },
                      {
                        key: 'vpm',
                        icon: (
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M2 12h2.75l2.1-5.25 3.1 10.5 3.1-12 2.9 8.75 1.8-2H22" />
                          </svg>
                        ),
                        label: (
                          <>
                            <strong style={{ color: '#ffffff', fontWeight: 700 }}>{isX2 ? '40,000' : '32,000'}</strong> sonic vibrations / min
                          </>
                        ),
                      },
                      {
                        key: 'modes',
                        icon: (
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="7.75" strokeDasharray="3.2 2.8" />
                            <circle cx="12" cy="12" r="2.75" />
                            <circle cx="12" cy="4.25" r="1.1" fill="currentColor" stroke="none" />
                            <circle cx="18.7" cy="15.85" r="1.1" fill="currentColor" stroke="none" />
                            <circle cx="5.3" cy="15.85" r="1.1" fill="currentColor" stroke="none" />
                          </svg>
                        ),
                        label: (
                          <>
                            <strong style={{ color: '#ffffff', fontWeight: 700 }}>3 modes:</strong> Whitening, Standard, Deep
                          </>
                        ),
                      },
                      {
                        key: 'body',
                        icon: (
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
                            <path d="M16 8 3 21" />
                            <path d="M17.5 15H9" />
                          </svg>
                        ),
                        label: (
                          <>
                            <strong style={{ color: '#ffffff', fontWeight: 700 }}>51g</strong> aluminum body
                          </>
                        ),
                      },
                      {
                        key: 'case',
                        icon: (
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="7" y="2.75" width="10" height="18.5" rx="5" />
                            <path d="M7.25 11.25h9.5" />
                            <path d="M7.25 13.75h9.5" />
                          </svg>
                        ),
                        label: (
                          <>
                            <strong style={{ color: '#ffffff', fontWeight: 700 }}>Free</strong> luxury travel case
                          </>
                        ),
                      },
                      isX2
                        ? {
                            key: 'quiet',
                            icon: (
                              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M3.5 10.25v3.5" />
                                <path d="M7.75 7.5v9" />
                                <path d="M12 4.5v15" />
                                <path d="M16.25 7.5v9" />
                                <path d="M20.5 10.25v3.5" />
                              </svg>
                            ),
                            label: (
                              <>
                                <strong style={{ color: '#ffffff', fontWeight: 700 }}>Whisper-quiet</strong> (&lt;45 dB)
                              </>
                            ),
                          }
                        : {
                            key: 'charger',
                            icon: (
                              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M13 3 5.5 13.5H11l-1 7.5 8.5-10.5H13V3z" />
                              </svg>
                            ),
                            label: (
                              <>
                                <strong style={{ color: '#ffffff', fontWeight: 700 }}>Induction charger</strong> + 2 heads
                              </>
                            ),
                          },
                    ].map((item) => (
                      <li
                        key={item.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            color: '#ffffff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '30px',
                            height: '30px',
                            flexShrink: 0,
                            borderRadius: '50%',
                            background: 'radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.04) 72%)',
                            border: '1px solid rgba(255, 255, 255, 0.24)',
                            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 2px 8px rgba(0, 0, 0, 0.45)',
                          }}
                        >
                          {item.icon}
                        </span>
                        <span style={{ letterSpacing: '-0.005em', color: 'rgba(255, 255, 255, 0.88)' }}>
                          {item.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Standalone Color Selector */}
              <div className="standalone-color-selector my-4" style={{ margin: '20px 0 16px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', fontSize: '14px' }}>
                  <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontWeight: 500 }}>Color:</span>
                  <span id="standalone-color-name" style={{ color: '#ffffff', fontWeight: 700 }}>{selectedColor}{isSoldOut && ' (Sold out)'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} id="standalone-swatches-group">
                  {(isWaterFlosser ? ['Black', 'White'] : ['Silver', 'Pink', 'Grey']).map((col) => (
                    <button
                      key={col}
                      type="button"
                      className={`standalone-swatch-btn swatch-${col.toLowerCase()} ${selectedColor === col ? 'is-active' : ''}`}
                      data-color={col}
                      onClick={() => handleSelectStandaloneColor(col)}
                      title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                      aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                      style={
                        col === 'Black'
                          ? { background: '#111111', border: selectedColor === 'Black' ? '2px solid #ffffff' : '1px solid #444444' }
                          : col === 'White'
                          ? { background: '#f5f5f5', border: selectedColor === 'White' ? '2px solid #ffffff' : '1px solid #cccccc' }
                          : undefined
                      }
                    ></button>
                  ))}
                </div>
              </div>

              {/* Quantity Selector Bar for Simple Buybox */}
              {isSimpleBuybox && !isPrimaryX2 && (
                <div className="quantity-selector-container my-4" style={{ margin: '18px 0 16px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontSize: '14px' }}>
                    <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontWeight: 500 }}>Quantity:</span>
                  </div>
                  <div
                    className="inline-flex items-center"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      borderRadius: '9999px',
                      padding: '4px 6px',
                      gap: '8px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: '#ffffff',
                        border: 'none',
                        cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                        opacity: quantity <= 1 ? 0.4 : 1,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                    </button>
                    <span
                      style={{
                        minWidth: '32px',
                        textAlign: 'center',
                        fontWeight: 700,
                        fontSize: '15px',
                        color: '#ffffff',
                        userSelect: 'none',
                      }}
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((prev) => prev + 1)}
                      aria-label="Increase quantity"
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255, 255, 255, 0.1)',
                        color: '#ffffff',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {showHeadsAddon && (
                <div className="simple-heads-bundle-card" id="simple-heads-bundle-addon">
                  <label className="simple-heads-bundle-selection">
                    <input
                      className="simple-heads-bundle-checkbox"
                      type="checkbox"
                      checked={simpleHeadsChecked}
                      onChange={(event) => setSimpleHeadsChecked(event.target.checked)}
                      aria-label={`Add Miroooo ${headsProduct.model}`}
                    />
                    <span className="simple-heads-bundle-check" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <img className="simple-heads-bundle-image" src={headsProduct.variants[0].image} alt="" width="68" height="68" />
                    <span className="simple-heads-bundle-copy">
                      <strong>Miroooo {headsProduct.model} ({simpleHeadsQuantity} {simpleHeadsQuantity === 1 ? 'Set' : 'Sets'})</strong>
                      <span>{simpleHeadsQuantity * 2}x DuPont precision replacement heads</span>
                    </span>
                  </label>
                  <div className="simple-heads-bundle-price">
                    <strong>+{formatPriceAmount(headsUnitPrice(simpleHeadsQuantity) * simpleHeadsQuantity)}</strong>
                    <span className="simple-heads-bundle-saving"><del>{formatPriceAmount(headsComparePrice() * simpleHeadsQuantity)}</del> {headsDiscountPercent()}% off</span>
                    <div className="simple-heads-bundle-stepper" role="group" aria-label="Number of extra head sets">
                      <button type="button" aria-label="Decrease extra head sets" disabled={simpleHeadsQuantity <= 1} onClick={() => changeHeadsQuantity(-1)}>−</button>
                      <output aria-live="polite">{simpleHeadsQuantity}</output>
                      <button type="button" aria-label="Increase extra head sets" disabled={simpleHeadsQuantity >= maxHeadsQuantity} onClick={() => changeHeadsQuantity(1)}>+</button>
                    </div>
                  </div>
                </div>
              )}

              {!isSimpleBuybox && (
                <>
                  {/* Bundle Divider */}
                  <div className="bundle-header-divider flex items-center gap-3 my-4">
                <span className="h-px flex-1" style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', height: '1px', flex: 1 }}></span>
                <span className="font-bold uppercase" style={{ fontSize: 15, lineHeight: 'normal', letterSpacing: '0.12em', color: 'rgba(255, 255, 255, 0.7)' }}>
                  BUNDLE &amp; SAVE + FREE SHIPPING
                </span>
                <span className="h-px flex-1" style={{ backgroundColor: 'rgba(255, 255, 255, 0.15)', height: '1px', flex: 1 }}></span>
              </div>

              {/* 3 Tier Cards */}
              <div className="bundle-tiers-container flex flex-col gap-4" id="bundle-tiers" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Tier 1: Buy 1 */}
                <div
                  className={`bundle-tier-card ${selectedTier === 'single' ? 'is-selected' : ''}`}
                  data-tier="single"
                  onClick={() => setSelectedTier('single')}
                >
                  <button type="button" className="tier-header-btn" aria-label="Select Buy 1 Tier">
                    <div className="tier-radio"><div className="tier-radio-dot"></div></div>
                    <div className="flex-1 flex justify-between items-start gap-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flex: 1 }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-normal text-[13px] sm:text-[15px] leading-[1.6] uppercase tracking-tight" style={{ color: '#111111' }}>Buy 1</span>
                        </div>
                        <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#555555' }}>Includes 1 {product.name} set</p>
                      </div>
                      <div className="text-right" style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', flexShrink: 0 }}>
                        <div className="flex items-baseline gap-1.5 justify-end" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: '6px' }}>
                          <span className="font-bold text-base sm:text-lg" id="tier-single-price" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111111' }}>
                            {formatPriceAmount(singlePrice)}
                          </span>
                          <span className="text-xs sm:text-sm price-compare-strike" id="tier-single-compare-price" style={{ fontSize: 12, color: '#777777' }}>
                            {formatPriceAmount(singleCompare)}
                          </span>
                        </div>
                        <span className="tier-badge-pill mt-0.5" style={{ background: 'rgba(0, 0, 0, 0.08)', color: '#111111', fontSize: '10.5px', fontWeight: 800, padding: '2px 8px', borderRadius: '9999px', display: 'inline-block' }}>
                          {singleDiscountBadge}
                        </span>
                      </div>
                    </div>
                  </button>

                  {/* Expanded Row (Tier 1) */}
                  <div className="tier-expanded-panel" id="panel-single" style={{ display: selectedTier === 'single' ? 'flex' : 'none' }}>
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="0">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${singleColor === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectStandaloneColor(col);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Embedded Addon Strip (Buy 1) */}
                  {!isWaterFlosser && (
                    <div
                      className="tier-gift-strip tier-addon-strip"
                      id="buy1-heads-addon-strip"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBuy1HeadsChecked(selectedTier !== 'single' || !buy1HeadsChecked);
                        setSelectedTier('single');
                      }}
                      title="Add 2 Brush Heads"
                    >
                      <div className="tier-gift-strip-left">
                        <label className="tier-addon-checkbox-wrap" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            id="buy1-heads-checkbox"
                            className="tier-addon-checkbox"
                            checked={buy1HeadsChecked}
                            onChange={(e) => { setBuy1HeadsChecked(e.target.checked); setSelectedTier('single'); }}
                            aria-label="Add 2 brush heads"
                          />
                          <span className="tier-addon-custom-check" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: buy1HeadsChecked ? 1 : 0 }}>
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          </span>
                        </label>
                        <span className="tier-gift-strip-title">+ 2 Brush Heads</span>
                      </div>
                      <div className="tier-gift-strip-right">
                        <span className="tier-addon-price-tag" id="tier-single-heads-price">{'+' + formatPriceAmount(headsUnitPrice(1))}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tier 2: Buy 2 (Most Popular) */}
                <div
                  className={`bundle-tier-card has-top-badge ${selectedTier === 'bundle-2' ? 'is-selected' : ''}`}
                  data-tier="bundle-2"
                  onClick={() => { setSelectedTier('bundle-2'); setBuy1HeadsChecked(false); }}
                >
                  <div className="tier-popular-badge-wrap badge-popular">
                    <div className="tier-popular-seal">
                      <svg width="84" height="53" viewBox="0 0 90 56" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M 85.0 28.0 Q 80.2 31.2 83.0 35.1 Q 76.8 37.3 77.4 41.5 Q 70.2 42.5 68.5 46.6 Q 61.2 46.3 57.4 49.9 Q 50.6 48.2 45.0 51.0 Q 39.4 48.2 32.6 49.9 Q 28.8 46.3 21.5 46.6 Q 19.8 42.5 12.6 41.5 Q 13.2 37.3 7.0 35.1 Q 9.8 31.2 5.0 28.0 Q 9.8 24.8 7.0 20.9 Q 13.2 18.7 12.6 14.5 Q 19.8 13.5 21.5 9.4 Q 28.8 9.7 32.6 6.1 Q 39.4 7.8 45.0 5.0 Q 50.6 7.8 57.4 6.1 Q 61.2 9.7 68.5 9.4 Q 70.2 13.5 77.4 14.5 Q 76.8 18.7 83.0 20.9 Q 80.2 24.8 85.0 28.0 Z" fill="#22c55e" />
                        <ellipse cx="45" cy="28" rx="34" ry="18.5" stroke="rgba(255, 255, 255, 0.45)" strokeWidth="0.9" strokeDasharray="2 1.5" fill="none" />
                        <text x="45" y="23" textAnchor="middle" fill="#ffffff" fontFamily="'Playfair Display', Georgia, serif" fontSize="12.5" fontStyle="italic" fontWeight="600" letterSpacing="0.3">Most</text>
                        <text x="45" y="37.5" textAnchor="middle" fill="#ffffff" fontFamily="'Inter', -apple-system, sans-serif" fontSize="11" fontWeight="800" letterSpacing="0.5">Popular</text>
                      </svg>
                    </div>
                  </div>
                  <button type="button" className="tier-header-btn" aria-label="Select Buy 2 Tier">
                    <div className="tier-radio"><div className="tier-radio-dot"></div></div>
                    <div className="flex-1 flex justify-between items-start gap-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flex: 1 }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-normal text-[13px] sm:text-[15px] leading-[1.6] uppercase tracking-tight" style={{ color: '#111111' }}>Buy 2</span>
                          <span className="tier-badge-pill" id="tier-bundle-2-discount-badge" style={{ background: 'rgba(0, 0, 0, 0.08)', color: '#111111' }}>{formatPriceAmount(10) + ' OFF'}</span>
                        </div>
                        <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#555555', lineHeight: 1.4 }}>Includes 2 {product.name} sets</p>
                      </div>
                      <div className="text-right" style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', flexShrink: 0, marginTop: '14px' }}>
                        <div className="flex items-baseline gap-1.5 justify-end" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: '6px' }}>
                          <span className="font-bold text-base sm:text-lg" id="tier-bundle-2-price" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111111' }}>
                            {formatPriceAmount(bundle2Price)}
                          </span>
                          <span className="text-xs sm:text-sm price-compare-strike" id="tier-bundle-2-compare-price" style={{ fontSize: 12, color: '#777777' }}>
                            {formatPriceAmount(bundle2Compare)}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5 justify-end" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: '4px' }}>
                          <span className="font-bold text-xs sm:text-sm" id="tier-bundle-2-each-price" style={{ color: '#111111', fontWeight: 700, fontSize: '11.5px' }}>
                            ({formatPriceAmount(Math.round(bundle2Price / 2))} each)
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Expanded Rows (Tier 2) */}
                  <div className="tier-expanded-panel" id="panel-bundle-2" style={{ display: selectedTier === 'bundle-2' ? 'flex' : 'none' }}>
                    {/* Row 1 */}
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>#1 Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="0">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${bundle2Colors[0] === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBundle2Colors([col, bundle2Colors[1]]);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                    {/* Row 2 */}
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>#2 Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="1">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${bundle2Colors[1] === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBundle2Colors([bundle2Colors[0], col]);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Free Gift Strip (Buy 2) */}
                  {!isWaterFlosser && (
                    <a className="tier-gift-strip" href={isX2 ? '/products/miroooo-x2-heads' : '/products/miroooo-x1-heads'} onClick={(event) => event.stopPropagation()}>
                      <div className="tier-gift-strip-left">
                        <span className="tier-gift-strip-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="20 12 20 22 4 22 4 12"></polyline>
                            <rect x="2" y="7" width="20" height="5"></rect>
                            <line x1="12" y1="22" x2="12" y2="7"></line>
                            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                          </svg>
                        </span>
                        <span className="tier-gift-strip-title">{isX2 ? '+ 4 Brush Heads (2 Sets)' : '+ 2 Brush Heads'}</span>
                      </div>
                      <div className="tier-gift-strip-right">
                        <span className="tier-gift-original-price" id="tier-bundle-2-gift-price">{formatPriceAmount(headsUnitPrice(1) * (isX2 ? 2 : 1))}</span>
                        <span className="tier-gift-free-badge">FREE</span>
                      </div>
                    </a>
                  )}
                </div>

                {/* Tier 3: Buy 3 (Best Value) */}
                <div
                  className={`bundle-tier-card has-top-badge ${selectedTier === 'bundle-3' ? 'is-selected' : ''}`}
                  data-tier="bundle-3"
                  onClick={() => { setSelectedTier('bundle-3'); setBuy1HeadsChecked(false); }}
                >
                  <div className="tier-best-value-wrap badge-value">
                    <div className="tier-best-value-ribbon">
                      BEST VALUE
                    </div>
                  </div>
                  <button type="button" className="tier-header-btn" aria-label="Select Buy 3 Tier">
                    <div className="tier-radio"><div className="tier-radio-dot"></div></div>
                    <div className="flex-1 flex justify-between items-start gap-2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', flex: 1 }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-normal text-[13px] sm:text-[15px] leading-[1.6] uppercase tracking-tight" style={{ color: '#111111' }}>Buy 3</span>
                          <span className="tier-badge-pill" id="tier-bundle-3-discount-badge" style={{ background: 'rgba(0, 0, 0, 0.08)', color: '#111111' }}>{formatPriceAmount(30) + ' OFF'}</span>
                        </div>
                        <p className="text-xs sm:text-sm mt-0.5" style={{ color: '#555555', lineHeight: 1.4 }}>Includes 3 {product.name} sets</p>
                      </div>
                      <div className="text-right" style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', flexShrink: 0 }}>
                        <div className="flex items-baseline gap-1.5 justify-end" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: '6px' }}>
                          <span className="font-bold text-base sm:text-lg" id="tier-bundle-3-price" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111111' }}>
                            {formatPriceAmount(bundle3Price)}
                          </span>
                          <span className="text-xs sm:text-sm price-compare-strike" id="tier-bundle-3-compare-price" style={{ fontSize: 12, color: '#777777' }}>
                            {formatPriceAmount(bundle3Compare)}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5 justify-end" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: '4px' }}>
                          <span className="font-bold text-xs sm:text-sm" id="tier-bundle-3-each-price" style={{ color: '#111111', fontWeight: 700, fontSize: '11.5px' }}>
                            ({formatPriceAmount(Math.round(bundle3Price / 3))} each)
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Expanded Rows (Tier 3) */}
                  <div className="tier-expanded-panel" id="panel-bundle-3" style={{ display: selectedTier === 'bundle-3' ? 'flex' : 'none' }}>
                    {/* Row 1 */}
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>#1 Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="0">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${bundle3Colors[0] === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBundle3Colors([col, bundle3Colors[1], bundle3Colors[2]]);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                    {/* Row 2 */}
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>#2 Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="1">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${bundle3Colors[1] === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBundle3Colors([bundle3Colors[0], col, bundle3Colors[2]]);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                    {/* Row 3 */}
                    <div className="brush-selection-row">
                      <span className="text-xs sm:text-sm font-medium" style={{ color: '#444444' }}>#3 Brush Color:</span>
                      <div className="brush-color-swatches" data-brush-index="2">
                        {['Grey', 'Pink', 'Silver'].map((col) => (
                          <button
                            key={col}
                            type="button"
                            className={`color-swatch-btn swatch-${col.toLowerCase()} ${bundle3Colors[2] === col ? 'is-active' : ''}`}
                            title={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            aria-label={`${col}${product.variants.find(v => v.color === col)?.available === false ? ' (Sold out)' : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setBundle3Colors([bundle3Colors[0], bundle3Colors[1], col]);
                            }}
                          ></button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Free Gift Strip (Buy 3) */}
                  {!isWaterFlosser && (
                    <a className="tier-gift-strip" href={isX2 ? '/products/miroooo-x2-heads' : '/products/miroooo-x1-heads'} onClick={(event) => event.stopPropagation()}>
                      <div className="tier-gift-strip-left">
                        <span className="tier-gift-strip-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <polyline points="20 12 20 22 4 22 4 12"></polyline>
                            <rect x="2" y="7" width="20" height="5"></rect>
                            <line x1="12" y1="22" x2="12" y2="7"></line>
                            <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                            <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
                          </svg>
                        </span>
                        <span className="tier-gift-strip-title">{isX2 ? '+ 6 Brush Heads (3 Sets)' : '+ 4 Brush Heads (2 Sets)'}</span>
                      </div>
                      <div className="tier-gift-strip-right">
                        <span className="tier-gift-original-price" id="tier-bundle-3-gift-price">{formatPriceAmount(headsUnitPrice(1) * (isX2 ? 3 : 2))}</span>
                        <span className="tier-gift-free-badge">FREE</span>
                      </div>
                    </a>
                  )}
                </div>
              </div>
              </>
              )}

              {/* US Delivery Notice Box */}
              <div
                className="delivery-timer-box rounded-xl p-3.5 my-4 flex items-center gap-3 text-sm"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.85)', margin: '16px 0', position: 'relative' }}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#ffffff', width: '32px', height: '32px', borderRadius: '9999px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px' }}>
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
                <div className="flex-1 text-xs sm:text-sm leading-snug" style={{ fontSize: '13px', lineHeight: 1.4 }}>
                  Orders are processed in 1–3 business days. Tracking is provided after dispatch.
                </div>

                {/* Tooltip / Question Mark Button */}
                <ShippingInfoTooltip isDark={true} />
              </div>

              {/* Add To Cart Main Button */}
              <div
                className="main-cta-wrapper my-4"
                style={{ margin: '18px 0 14px 0' }}
              >
                <button
                  ref={heroCtaRef}
                  type="button"
                  id="hero-cta"
                  className="button button--primary miroooo-buy-sheen"
                  style={{ width: '100%', fontSize: '1.05rem' }}
                  onClick={handleAddToCart}
                  disabled={isSoldOut}
                >
                  <span className="btn-fill" data-fill></span>
                  <span className="btn-text" id="main-cta-text">
                    {isSoldOut ? 'Sold Out' : addToCartLabel}
                  </span>
                </button>
              </div>

              {/* Trust Badges Strip */}
              <div
                className="grid grid-cols-3 gap-2 py-3 px-1 mb-6 text-center"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderBottom: '1px solid rgba(255, 255, 255, 0.12)', padding: '12px 0 16px', marginBottom: '24px' }}
              >
                <div className="flex flex-col items-center gap-1.5" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <svg style={{ width: '24px', height: '24px', color: '#ffffff' }} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.7"><rect x="2" y="7" width="16" height="10" rx="2" ry="2" /><line x1="22" y1="11" x2="22" y2="13" /><polyline points="11 9 9 12 12 12 10 15" /></svg>
                  <span className="text-[11px] font-bold uppercase tracking-tight leading-tight" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>{isX2 ? '90-Day' : '60-Day'}<br />Battery</span>
                </div>
                <div className="flex flex-col items-center gap-1.5" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <svg style={{ width: '24px', height: '24px', color: '#ffffff' }} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></svg>
                  <span className="text-[11px] font-bold uppercase tracking-tight leading-tight" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>{isWaterFlosser ? <>138 PSI<br />Deep Power</> : <>51g Ultra<br />Light Weight</>}</span>
                </div>
                <div className="flex flex-col items-center gap-1.5" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <svg style={{ width: '24px', height: '24px', color: '#ffffff' }} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.7"><rect x="1" y="3" width="15" height="13" rx="1" /><polygon points="16 8 20 8 23 11 23 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>
                  <span className="text-[11px] font-bold uppercase tracking-tight leading-tight" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>Free Tracked<br />Shipping</span>
                </div>
              </div>

              <FreeBrushHeadsGift model={isX2 ? 'X2' : isWaterFlosser ? 'WaterFlosser' : 'X1'} currency="$" onlyGiftCard={isWaterFlosser} highlightHeading={isPrimaryX2} />

              <ProductAccordions model={isWaterFlosser ? 'flosser' : (isX2 ? 'x2' : 'x1')} />
            </div>
          </div>

          {/* Floating Sticky Add To Cart Pill */}
          <div className={`miroooo-sticky-cart-wrap ${isStickyVisible ? 'is-visible' : ''}`} id="miroooo-sticky-cart" aria-hidden={!isStickyVisible}>
            <div className="miroooo-sticky-pill">
              <div className="miroooo-sticky-left hidden md:flex">
                <div className="miroooo-sticky-img-stack" id="sticky-bar-img-stack" aria-hidden="true">
                  {isSimpleBuybox ? (
                    <>
                      <div className="miroooo-sticky-img-thumb" style={{ zIndex: 1 }}>
                        <img src={getColorThumbnail(selectedColor)} alt={`${product.name} - ${selectedColor}`} width="50" height="50" decoding="async" />
                      </div>
                      {includeSimpleHeads && (
                        <div className="miroooo-sticky-img-thumb" style={{ zIndex: 2 }}>
                          <img src={headsProduct.variants[0].image} alt="" width="50" height="50" decoding="async" />
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {(selectedTier === 'single' ? [singleColor] : selectedTier === 'bundle-2' ? bundle2Colors : bundle3Colors).map((color, index) => (
                        <div className="miroooo-sticky-img-thumb" key={index} style={{ zIndex: index + 1 }}>
                          <img src={getColorThumbnail(color)} alt={`${product.name} - ${color}`} width="50" height="50" decoding="async" />
                        </div>
                      ))}
                      {selectedTier === 'single' && buy1HeadsChecked && (
                        <div className="miroooo-sticky-img-thumb" style={{ zIndex: 4 }}>
                          <img src={isX2 ? '/assets_ref/x2/heads/B1.webp' : '/assets_ref/x/gallery/miroooo-x1-replacement-brush-heads-beside-retail-carton.webp'} alt={`${product.name} Heads`} width="50" height="50" decoding="async" />
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="miroooo-sticky-info">
                  <p className="miroooo-sticky-title" id="sticky-bar-title">
                    {isSimpleBuybox
                      ? `${product.name} - ${selectedColor}${includeSimpleHeads ? ' + Heads' : ''}`
                      : selectedTier === 'single'
                      ? `${product.name} - ${singleColor}${buy1HeadsChecked ? ' + Heads' : ''}`
                      : selectedTier === 'bundle-2'
                      ? `Buy 2 - ${product.name} (${bundle2Colors[0]} + ${bundle2Colors[1]})`
                      : `Buy 3 - ${product.name} (${bundle3Colors[0]} + ${bundle3Colors[1]} + ${bundle3Colors[2]})`}
                  </p>
                  <p className="miroooo-sticky-sub" id="sticky-bar-subtitle">
                    {isSimpleBuybox ? (
                      <>
                        {!isPrimaryX2 && <span style={{ marginRight: '8px', color: 'rgba(255, 255, 255, 0.7)' }}>Qty: {quantity}</span>}
                        <span id="sticky-bar-price" style={{ fontWeight: 700, color: '#ffffff' }}>
                          {formatPriceAmount(currentPrice)}
                        </span>
                      </>
                    ) : (
                      <span id="sticky-bar-price" style={{ fontWeight: 700, color: '#ffffff' }}>
                        {formatPriceAmount(currentPrice)}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="sticky-bar-cta-btn"
                className="button button--primary miroooo-sticky-btn"
                aria-label="Add to cart"
                onClick={handleAddToCart}
                disabled={isSoldOut}
              >
                <span className="btn-fill" data-fill></span>
                <span className="btn-text">
                  <AnimatedIcon kind="cart" className="miroooo-lottie-cart" />
                  <span id="sticky-bar-cta-text">
                    {isSoldOut ? 'Sold Out' : addToCartLabel}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox Modal */}
      {isLightboxOpen && (
        <div
          id="MirooooGalleryLightbox"
          className="miroooo-gallery-lightbox is-open"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded Product Gallery"
          style={{ display: 'flex' }}
        >
          <div
            className="miroooo-gallery-lightbox__backdrop"
            onClick={() => {
              setIsLightboxOpen(false);
              setIsLightboxZoomed(false);
            }}
            aria-hidden="true"
          ></div>

          <button
            type="button"
            className="miroooo-gallery-lightbox__close"
            id="MirooooGalleryLightboxClose"
            aria-label="Close product gallery"
            onClick={() => {
              setIsLightboxOpen(false);
              setIsLightboxZoomed(false);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>

          <button
            type="button"
            className="miroooo-gallery-lightbox__arrow miroooo-gallery-lightbox__prev"
            id="MirooooGalleryLightboxPrev"
            aria-label="Previous product media"
            onClick={() => {
              setActiveMediaIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
              setIsLightboxZoomed(false);
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <div
            className="miroooo-gallery-lightbox__stage"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="miroooo-gallery-lightbox__media-box"
              id="MirooooGalleryLightboxMediaBox"
              key={activeMediaIndex}
              style={{
                cursor: gallerySlides[activeMediaIndex].type === 'image' ? (isLightboxZoomed ? 'zoom-out' : 'url("/cursor-zoom-in.svg") 20 20, zoom-in') : 'default',
                transform: isLightboxZoomed ? 'scale(1.75)' : 'scale(1)',
                transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                maxWidth: '90vw',
                maxHeight: '85vh',
                position: 'relative',
              }}
              onClick={() => {
                if (gallerySlides[activeMediaIndex].type === 'image') {
                  setIsLightboxZoomed((z) => !z);
                }
              }}
            >
              {gallerySlides[activeMediaIndex].type === 'video' ? (
                <video
                  src={gallerySlides[activeMediaIndex].videoSrc}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                  style={{
                    width: 'auto',
                    height: '100%',
                    maxHeight: '80vh',
                    aspectRatio: '9 / 16',
                    objectFit: 'contain',
                    borderRadius: '16px',
                    overflow: 'hidden',
                  }}
                ></video>
              ) : (
                <>
                  <img
                    src={gallerySlides[activeMediaIndex].src}
                    alt={gallerySlides[activeMediaIndex].alt}
                    style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', userSelect: 'none' }}
                  />
                  {gallerySlides[activeMediaIndex].badges && !isLightboxZoomed ? (
                    gallerySlides[activeMediaIndex].badges!.map((b, bIdx) => (
                      <div key={bIdx} className={`miroooo-infographic-badge ${b.pos}`}>
                        <div className="miroooo-infographic-badge__header">
                          <span
                            className="miroooo-infographic-badge__title"
                            dangerouslySetInnerHTML={{ __html: b.title }}
                          ></span>
                        </div>
                        <span
                          className="miroooo-infographic-badge__sub"
                          dangerouslySetInnerHTML={{ __html: b.sub }}
                        ></span>
                      </div>
                    ))
                  ) : gallerySlides[activeMediaIndex].badge && !isLightboxZoomed ? (
                    <div className={`miroooo-infographic-badge ${gallerySlides[activeMediaIndex].badge?.pos}`}>
                      <div className="miroooo-infographic-badge__header">
                        <span
                          className="miroooo-infographic-badge__title"
                          dangerouslySetInnerHTML={{ __html: gallerySlides[activeMediaIndex].badge?.title || '' }}
                        ></span>
                      </div>
                      <span
                        className="miroooo-infographic-badge__sub"
                        dangerouslySetInnerHTML={{ __html: gallerySlides[activeMediaIndex].badge?.sub || '' }}
                      ></span>
                    </div>
                  ) : null}
                  {gallerySlides[activeMediaIndex].isModesBadge && !isLightboxZoomed && (
                    <div
                      className={`miroooo-infographic-badge ${
                        isMirooooX1Route
                          ? 'miroooo-infographic-badge--bottom-left miroooo-infographic-badge--white'
                          : 'miroooo-infographic-badge--top-left'
                      }`}
                    >
                      <div className="miroooo-infographic-badge__header">
                        <span className="miroooo-infographic-badge__title">
                          {isX2 || isMirooooX1Route ? (
                            <>3 Tailored<br />Clean Modes</>
                          ) : (
                            <>3 Cleaning<br />Modes</>
                          )}
                        </span>
                      </div>
                      <div className="miroooo-infographic-modes">
                        <div className="miroooo-infographic-mode-item">
                          <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--purple" aria-hidden="true"></span>
                          <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Standard' : 'Clean'}</span>
                        </div>
                        <div className="miroooo-infographic-mode-item">
                          <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--blue" aria-hidden="true"></span>
                          <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Whitening' : 'Soft'}</span>
                        </div>
                        <div className="miroooo-infographic-mode-item">
                          <span className="miroooo-infographic-mode-ring miroooo-infographic-mode-ring--green" aria-hidden="true"></span>
                          <span className="miroooo-infographic-mode-text">{isX2 || isMirooooX1Route ? 'Deep Clean' : 'White'}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            className="miroooo-gallery-lightbox__arrow miroooo-gallery-lightbox__next"
            id="MirooooGalleryLightboxNext"
            aria-label="Next product media"
            onClick={() => {
              setActiveMediaIndex((prev) => (prev + 1) % totalSlides);
              setIsLightboxZoomed(false);
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          <div className="miroooo-gallery-lightbox__counter" id="MirooooGalleryLightboxCounter" aria-live="polite">
            <span id="MirooooGalleryLightboxCurrent">{activeMediaIndex + 1}</span> / <span id="MirooooGalleryLightboxTotal">{totalSlides}</span>
          </div>
        </div>
      )}
    </div>
  );
}
