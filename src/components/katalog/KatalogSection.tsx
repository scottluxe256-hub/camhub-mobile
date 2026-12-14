import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertCircle,
  Aperture,
  Camera,
  Clock,
  Hammer,
  Mic,
  Package,
  RotateCcw,
  Timer,
  Zap,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import {
  CATEGORY_TILES,
  getCameraCategoryKey,
  matchesCameraFilter,
  type CameraItem,
  type CategoryTileKey,
  type KatalogCategoryKey,
} from '../../logics/katalog/katalog.config';
import { useKatalogData } from '../../logics/katalog/useKatalogData';

const fallbackLogo = require('../../../assets/images/logo.webp');

const CATEGORY_COLORS: Record<
  CategoryTileKey,
  { dark: string; light: string }
> = {
  Kamera: { dark: '#F26500', light: '#EA580C' },
  Lensa: { dark: '#38BDF8', light: '#0284C7' },
  Aksesoris: { dark: '#34D399', light: '#059669' },
  'Paket Bundling': { dark: '#A78BFA', light: '#7C3AED' },
};

// 11 lapisan kilau lebih terang (puncak ~38%) dengan feather halus tanpa garis solid
const FEATHER_BANDS = [
  { width: 148, darkAlpha: 0.026, lightAlpha: 0.05 },
  { width: 134, darkAlpha: 0.03, lightAlpha: 0.065 },
  { width: 120, darkAlpha: 0.034, lightAlpha: 0.08 },
  { width: 106, darkAlpha: 0.038, lightAlpha: 0.095 },
  { width: 92, darkAlpha: 0.042, lightAlpha: 0.11 },
  { width: 78, darkAlpha: 0.046, lightAlpha: 0.125 },
  { width: 64, darkAlpha: 0.05, lightAlpha: 0.14 },
  { width: 52, darkAlpha: 0.052, lightAlpha: 0.15 },
  { width: 40, darkAlpha: 0.052, lightAlpha: 0.15 },
  { width: 28, darkAlpha: 0.048, lightAlpha: 0.135 },
  { width: 18, darkAlpha: 0.042, lightAlpha: 0.12 },
] as const;

interface KatalogSectionProps {
  searchQuery: string;
  onResetSearch: () => void;
  onSelectCamera: (camera: CameraItem) => void;
}

export default function KatalogSection({
  searchQuery,
  onResetSearch,
  onSelectCamera,
}: KatalogSectionProps) {
  const { isDark } = useTheme();
  const { cameras, queuedCameraIds, loading } = useKatalogData();

  const [activeCategory, setActiveCategory] =
    useState<KatalogCategoryKey>('Semua Alat');
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});

  // Mulai dari luar pojok kiri atas (-355) sampai keluar bersih di kanan bawah (310)
  const sweepX = useSharedValue(-355);

  useEffect(() => {
    sweepX.value = withRepeat(
      withSequence(
        withTiming(310, {
          duration: 1650,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(310, { duration: 1800 }),
        withTiming(-355, { duration: 0 })
      ),
      -1,
      false
    );
  }, []);

  const sweepAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sweepX.value }, { rotate: '45deg' }],
  }));

  const filteredCameras = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return cameras.filter((item) => {
      if (!matchesCameraFilter(item, activeCategory)) return false;
      if (!query) return true;

      const nama = (item.nama_barang || '').toLowerCase();
      const tipe = (item.tipe || '').toLowerCase();
      return nama.includes(query) || tipe.includes(query);
    });
  }, [cameras, activeCategory, searchQuery]);

  const handleToggleCategory = (key: CategoryTileKey) => {
    Haptics.selectionAsync().catch(() => {});
    setActiveCategory((prev) => (prev === key ? 'Semua Alat' : key));
  };

  const renderCategoryIcon = (
    key: CategoryTileKey,
    color: string,
    size = 30,
    strokeWidth = 2.1
  ) => {
    if (key === 'Kamera') {
      return <Camera size={size} color={color} strokeWidth={strokeWidth} />;
    }
    if (key === 'Lensa') {
      return <Aperture size={size} color={color} strokeWidth={strokeWidth} />;
    }
    if (key === 'Aksesoris') {
      return <Mic size={size} color={color} strokeWidth={strokeWidth} />;
    }
    return <Package size={size} color={color} strokeWidth={strokeWidth} />;
  };

  const renderCard = (item: CameraItem) => {
    const isMaintenance = item.status === 'Maintenance';
    const hasQueueToday = queuedCameraIds.has(item.id);
    const hasRemoteImg = Boolean(item.image_url) && !failedImages[item.id];
    const itemCategory = getCameraCategoryKey(item);
    const catColor = isDark
      ? CATEGORY_COLORS[itemCategory].dark
      : CATEGORY_COLORS[itemCategory].light;

    return (
      <View
        key={item.id}
        style={[
          styles.gridCard,
          isDark ? styles.gridCardDark : styles.gridCardLight,
        ]}
      >
        {/* Kilau cahaya 45° lebar, terang, dan ber-feather halus */}
        <Animated.View
          pointerEvents="none"
          style={[styles.sweepContainer, sweepAnimStyle]}
        >
          {FEATHER_BANDS.map((band, idx) => (
            <View
              key={band.width}
              style={[
                styles.sweepLayer,
                {
                  width: band.width,
                  backgroundColor: isDark
                    ? `rgba(255, 255, 255, ${band.darkAlpha})`
                    : idx < 2
                      ? `rgba(251, 146, 60, ${band.lightAlpha})`
                      : `rgba(255, 255, 255, ${band.lightAlpha})`,
                },
              ]}
            />
          ))}
        </Animated.View>

        {/* Baris Atas: Ikon Jenis Alat Warna Kategori + Jumlah Unit */}
        <View style={styles.cardTopRow}>
          {isMaintenance ? (
            <Hammer
              size={16}
              color={isDark ? '#FBBF24' : '#D97706'}
              strokeWidth={2.2}
            />
          ) : hasQueueToday ? (
            <Timer
              size={16}
              color={isDark ? '#38BDF8' : '#0284C7'}
              strokeWidth={2.2}
            />
          ) : (
            renderCategoryIcon(itemCategory, catColor, 16, 2.2)
          )}

          <Text
            style={[
              styles.stockText,
              { color: isDark ? '#A8A29E' : '#57534E' },
            ]}
          >
            {Math.max(1, item.stok ?? 1)} Unit
          </Text>
        </View>

        <View style={styles.imageBox}>
          <Image
            source={hasRemoteImg ? { uri: item.image_url! } : fallbackLogo}
            style={[
              styles.productImg,
              !hasRemoteImg && { opacity: 0.65, width: 54, height: 54 },
            ]}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={150}
            onError={() => {
              if (!failedImages[item.id]) {
                setFailedImages((prev) => ({ ...prev, [item.id]: true }));
              }
            }}
          />
        </View>

        <View style={styles.infoBlock}>
          <Text numberOfLines={1} style={styles.categoryTag}>
            {item.tipe || 'PERALATAN LAB'}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.productTitle,
              { color: isDark ? '#F5F5F4' : '#1C1917' },
            ]}
          >
            {item.nama_barang}
          </Text>
        </View>

        <View style={styles.actionWrap}>
          {isMaintenance ? (
            <View
              style={[
                styles.actionBtn,
                isDark ? styles.btnMaintDark : styles.btnMaintLight,
              ]}
            >
              <AlertCircle
                size={13}
                color={isDark ? '#FBBF24' : '#D97706'}
                strokeWidth={2.3}
              />
              <Text
                style={[
                  styles.actionBtnText,
                  { color: isDark ? '#FBBF24' : '#D97706' },
                ]}
              >
                Perbaikan
              </Text>
            </View>
          ) : hasQueueToday ? (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                  () => {}
                );
                onSelectCamera(item);
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                isDark ? styles.btnQueueDark : styles.btnQueueLight,
                pressed && styles.btnPressed,
              ]}
            >
              <Clock
                size={13}
                color={isDark ? '#FF9E3D' : '#EA580C'}
                strokeWidth={2.3}
              />
              <Text
                style={[
                  styles.actionBtnText,
                  { color: isDark ? '#FF9E3D' : '#EA580C' },
                ]}
              >
                Lihat Antrian
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                  () => {}
                );
                onSelectCamera(item);
              }}
              style={({ pressed }) => [
                styles.actionBtn,
                { backgroundColor: isDark ? '#F26500' : '#EA580C' },
                pressed && styles.btnPressed,
              ]}
            >
              <Zap size={13} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]}>
                Pinjam
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  const hasActiveFilter =
    activeCategory !== 'Semua Alat' || searchQuery.trim().length > 0;

  return (
    <View style={styles.sectionWrapper}>
      {/* 4 KATEGORI ICON BESAR WARNA-WARNI TANPA KAPSUL */}
      <View style={styles.categoryRow}>
        {CATEGORY_TILES.map((tile) => {
          const isSelected = activeCategory === tile.key;
          const isDimmed =
            activeCategory !== 'Semua Alat' && activeCategory !== tile.key;
          const catColor = isDark
            ? CATEGORY_COLORS[tile.key].dark
            : CATEGORY_COLORS[tile.key].light;

          return (
            <Pressable
              key={tile.key}
              onPress={() => handleToggleCategory(tile.key)}
              style={({ pressed }) => [
                styles.categoryItem,
                isDimmed && { opacity: 0.45 },
                pressed && { transform: [{ scale: 0.92 }] },
              ]}
            >
              <View
                style={[
                  styles.categoryIconWrap,
                  isSelected && { transform: [{ scale: 1.1 }] },
                ]}
              >
                {renderCategoryIcon(tile.key, catColor, 30, 2.1)}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.categoryLabel,
                  {
                    color: isSelected
                      ? catColor
                      : isDark
                        ? '#D6D3D1'
                        : '#44403C',
                    fontWeight: isSelected ? '800' : '600',
                  },
                ]}
              >
                {tile.label}
              </Text>
              {isSelected && (
                <View
                  style={[
                    styles.categoryUnderline,
                    { backgroundColor: catColor },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* HEADER SEKSI KATALOG */}
      <View style={styles.sectionHeader}>
        <Text
          style={[
            styles.sectionTitle,
            { color: isDark ? '#F5F5F4' : '#1C1917' },
          ]}
        >
          {activeCategory === 'Semua Alat'
            ? 'Inventaris Studio'
            : activeCategory}
        </Text>

        {hasActiveFilter ? (
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setActiveCategory('Semua Alat');
              onResetSearch();
            }}
            hitSlop={8}
            style={styles.resetLink}
          >
            <RotateCcw size={12} color="#F26500" />
            <Text style={styles.resetLinkText}>Tampilkan Semua</Text>
          </Pressable>
        ) : (
          <View style={styles.plainStatusRow}>
            <Zap
              size={12}
              color={isDark ? '#34D399' : '#059669'}
              strokeWidth={2.5}
            />
            <Text
              style={[
                styles.plainStatusText,
                { color: isDark ? '#D6D3D1' : '#57534E' },
              ]}
            >
              Siap Pinjam
            </Text>
          </View>
        )}
      </View>

      {/* GRID 2 KOLOM */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color="#F26500" />
          <Text
            style={[
              styles.loadingText,
              { color: isDark ? '#78716C' : '#A8A29E' },
            ]}
          >
            Memuat inventaris studio...
          </Text>
        </View>
      ) : filteredCameras.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            isDark ? styles.gridCardDark : styles.gridCardLight,
          ]}
        >
          <Text
            style={[
              styles.emptyTitle,
              { color: isDark ? '#E7E5E4' : '#292524' },
            ]}
          >
            Alat tidak ditemukan
          </Text>
          <Text
            style={[
              styles.emptyDesc,
              { color: isDark ? '#78716C' : '#A8A29E' },
            ]}
          >
            Coba kata kunci lain atau tampilkan semua kategori inventaris.
          </Text>
          {hasActiveFilter && (
            <Pressable
              onPress={() => {
                setActiveCategory('Semua Alat');
                onResetSearch();
              }}
              style={styles.emptyResetBtn}
            >
              <Text style={styles.emptyResetText}>Reset Filter</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.gridContainer}>
          {filteredCameras.map((item) => renderCard(item))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionWrapper: {
    gap: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  categoryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  categoryIconWrap: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: {
    fontSize: 12,
  },
  categoryUnderline: {
    width: 16,
    height: 2.5,
    borderRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  resetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resetLinkText: {
    color: '#F26500',
    fontSize: 12,
    fontWeight: '700',
  },
  plainStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  plainStatusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  gridCard: {
    width: '48.3%',
    borderRadius: 24,
    borderWidth: 1,
    padding: 13,
    overflow: 'hidden',
    justifyContent: 'space-between',
    position: 'relative',
  },
  gridCardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(251, 146, 60, 0.34)',
  },
  gridCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  sweepContainer: {
    position: 'absolute',
    top: -120,
    left: '50%',
    marginLeft: -74,
    width: 148,
    height: 480,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  sweepLayer: {
    position: 'absolute',
    height: '100%',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  stockText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  imageBox: {
    height: 86,
    width: '100%',
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  productImg: {
    width: '86%',
    height: '100%',
  },
  infoBlock: {
    marginTop: 8,
    alignItems: 'center',
    zIndex: 2,
  },
  categoryTag: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: '#A8A29E',
    textTransform: 'uppercase',
  },
  productTitle: {
    marginTop: 3,
    fontSize: 13.5,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  actionWrap: {
    marginTop: 12,
    zIndex: 2,
  },
  actionBtn: {
    width: '100%',
    height: 36,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  btnMaintDark: {
    backgroundColor: 'rgba(245, 158, 11, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  btnMaintLight: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  btnQueueDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(242, 101, 0, 0.35)',
  },
  btnQueueLight: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  actionBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  btnPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  loadingBox: {
    paddingVertical: 44,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyBox: {
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  emptyDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
  },
  emptyResetBtn: {
    marginTop: 8,
    backgroundColor: '#F26500',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  emptyResetText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
});
