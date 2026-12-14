import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  type FlatList,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

export type HeroSlideActionType = 'katalog' | 'riwayat' | 'denda';

export interface HeroSlideItem {
  id: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  actionType: HeroSlideActionType;
  image: ImageSourcePropType;
}

const INITIAL_BANNER_WIDTH = Math.max(
  240,
  Dimensions.get('window').width - 40
);

export const HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'katalog-utama',
    eyebrow: 'INVENTARIS LENGKAP',
    title: 'Kamera, Lensa & Audio Profesional',
    ctaLabel: 'Lihat Katalog',
    actionType: 'katalog',
    image: require('../../../assets/images/hero.avif'),
  },
  {
    id: 'aturan-denda',
    eyebrow: 'SOP & KEDISIPLINAN',
    title: 'Pinjam Nyaman, Karya Maksimal.',
    ctaLabel: 'Aturan Denda',
    actionType: 'denda',
    image: require('../../../assets/images/sessions2.avif'),
  },
  {
    id: 'pantau-sesi',
    eyebrow: 'REALTIME TRACKING',
    title: 'Pantau Jadwal & Struk Barcode Kamu',
    ctaLabel: 'Cek Riwayat',
    actionType: 'riwayat',
    image: require('../../../assets/images/footer.avif'),
  },
];

export function getTimeGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi,';
  if (hour >= 11 && hour < 15) return 'Selamat siang,';
  if (hour >= 15 && hour < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

export function useHeroCarousel(
  slides: HeroSlideItem[] = HERO_SLIDES,
  autoPlayIntervalMs = 4000
) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [bannerWidth, setBannerWidthState] = useState(INITIAL_BANNER_WIDTH);

  const flatListRef = useRef<FlatList<HeroSlideItem> | null>(null);
  const itemWidthRef = useRef(INITIAL_BANNER_WIDTH);
  const currentIndexRef = useRef(0);

  const setBannerWidth = useCallback((width: number) => {
    if (width > 0 && Math.abs(itemWidthRef.current - width) > 0.5) {
      itemWidthRef.current = width;
      setBannerWidthState(width);
    }
  }, []);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      setBannerWidth(e.nativeEvent.layout.width);
    },
    [setBannerWidth]
  );

  const scrollToIndexSafe = useCallback((index: number) => {
    const width =
      itemWidthRef.current > 0 ? itemWidthRef.current : INITIAL_BANNER_WIDTH;
    const node = flatListRef.current as unknown as {
      scrollToOffset?: (params: { offset: number; animated?: boolean }) => void;
      scrollTo?: (params: { x: number; y?: number; animated?: boolean }) => void;
    } | null;

    if (!node) return;

    if (typeof node.scrollToOffset === 'function') {
      node.scrollToOffset({ offset: index * width, animated: true });
    } else if (typeof node.scrollTo === 'function') {
      node.scrollTo({ x: index * width, y: 0, animated: true });
    }
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      if (slides.length === 0) return;
      const safeIndex = ((index % slides.length) + slides.length) % slides.length;
      currentIndexRef.current = safeIndex;
      setActiveIndex(safeIndex);
      scrollToIndexSafe(safeIndex);
    },
    [slides.length, scrollToIndexSafe]
  );

  const handleMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, layoutMeasurement } = e.nativeEvent;
      if (layoutMeasurement.width <= 0) return;
      setBannerWidth(layoutMeasurement.width);
      const nextIndex = Math.round(contentOffset.x / layoutMeasurement.width);
      if (nextIndex >= 0 && nextIndex < slides.length) {
        currentIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    },
    [slides.length, setBannerWidth]
  );

  useEffect(() => {
    if (slides.length <= 1 || autoPlayIntervalMs <= 0) return;

    const timer = setInterval(() => {
      const next = (currentIndexRef.current + 1) % slides.length;
      currentIndexRef.current = next;
      setActiveIndex(next);
      scrollToIndexSafe(next);
    }, autoPlayIntervalMs);

    return () => clearInterval(timer);
  }, [slides.length, autoPlayIntervalMs, scrollToIndexSafe]);

  return {
    slides,
    activeIndex,
    bannerWidth,
    flatListRef,
    goToSlide,
    handleLayout,
    handleMomentumScrollEnd,
  };
}
