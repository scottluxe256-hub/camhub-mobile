import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ArrowRight } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import {
  useHeroCarousel,
  type HeroSlideItem,
} from '../../logics/home/useHeroCarousel';

interface HeroBannerCarouselProps {
  onSlideAction: (slide: HeroSlideItem) => void;
}

export default function HeroBannerCarousel({
  onSlideAction,
}: HeroBannerCarouselProps) {
  const { isDark } = useTheme();
  const {
    slides,
    activeIndex,
    bannerWidth,
    flatListRef,
    goToSlide,
    handleLayout,
    handleMomentumScrollEnd,
  } = useHeroCarousel();

  return (
    <View onLayout={handleLayout} style={styles.wrapper}>
      <View
        style={[
          styles.carouselFrame,
          isDark ? styles.frameDark : styles.frameLight,
        ]}
      >
        <FlatList
          ref={flatListRef}
          data={slides}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={bannerWidth}
          snapToAlignment="start"
          disableIntervalMomentum
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={(_, index) => ({
            length: bannerWidth,
            offset: bannerWidth * index,
            index,
          })}
          renderItem={({ item }) => (
            <View style={[styles.slideItem, { width: bannerWidth }]}>
              <Image
                source={item.image}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={0}
              />

              {/* Scrim Gradasi Gelap Kiri ke Kanan agar Teks Kontras */}
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%">
                  <Defs>
                    <LinearGradient
                      id={`heroScrim_${item.id}`}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <Stop offset="0%" stopColor="#080707" stopOpacity="0.90" />
                      <Stop offset="55%" stopColor="#080707" stopOpacity="0.52" />
                      <Stop offset="100%" stopColor="#080707" stopOpacity="0.14" />
                    </LinearGradient>
                  </Defs>
                  <Rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    fill={`url(#heroScrim_${item.id})`}
                  />
                </Svg>
              </View>

              {/* Konten Banner */}
              <View style={styles.slideContent}>
                <Text style={styles.eyebrow}>{item.eyebrow}</Text>
                <Text numberOfLines={2} style={styles.title}>
                  {item.title}
                </Text>

                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    onSlideAction(item);
                  }}
                  style={({ pressed }) => [
                    styles.ctaBtn,
                    pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
                  ]}
                >
                  <Text style={styles.ctaText}>{item.ctaLabel}</Text>
                  <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.6} />
                </Pressable>
              </View>
            </View>
          )}
        />
      </View>

      {/* Indikator Titik Pagination */}
      <View style={styles.dotsRow}>
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <Pressable
              key={slide.id}
              onPress={() => goToSlide(idx)}
              hitSlop={6}
              style={[
                styles.dot,
                isActive
                  ? styles.dotActive
                  : isDark
                    ? styles.dotInactiveDark
                    : styles.dotInactiveLight,
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 9,
  },
  carouselFrame: {
    width: '100%',
    height: 158,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  frameDark: {
    backgroundColor: '#120F0E',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  frameLight: {
    backgroundColor: '#1C1917',
    borderColor: '#E7E5E4',
  },
  slideItem: {
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
  slideContent: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    maxWidth: '82%',
    alignItems: 'flex-start',
  },
  eyebrow: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FB923C',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 22,
    marginTop: 4,
    letterSpacing: -0.2,
  },
  ctaBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F26500',
    paddingHorizontal: 14,
    paddingVertical: 7.5,
    borderRadius: 999,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    height: 5,
    borderRadius: 999,
  },
  dotActive: {
    width: 18,
    backgroundColor: '#F26500',
  },
  dotInactiveDark: {
    width: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dotInactiveLight: {
    width: 5,
    backgroundColor: 'rgba(28, 25, 23, 0.22)',
  },
});
