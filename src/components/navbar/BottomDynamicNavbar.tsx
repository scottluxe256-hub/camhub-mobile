import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  History,
  Home,
  MessageSquarePlus,
  User,
} from 'lucide-react-native';
import {
  BOTTOM_NAV_ITEMS,
  type BottomNavTab,
} from '../../logics/navbar/useBottomNav';
import { useTheme } from '../../context/ThemeContext';

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

interface BottomDynamicNavbarProps {
  activeTab: BottomNavTab;
  onSelectTab: (tab: BottomNavTab) => void;
}

interface TabMeasurement {
  x: number;
  width: number;
}

export default function BottomDynamicNavbar({
  activeTab,
  onSelectTab,
}: BottomDynamicNavbarProps) {
  const { isDark } = useTheme();

  const [shellSize, setShellSize] = useState({ width: 0, height: 0 });
  const [measurements, setMeasurements] = useState<
    Partial<Record<BottomNavTab, TabMeasurement>>
  >({});
  const hasInitializedPill = useRef(false);

  // Sudut rotasi 0 -> 2π (6.5 detik) untuk border gradien 2px berongga
  const ringAngle = useSharedValue(0);

  // Posisi & lebar active pill yang bergeser elastis
  const pillX = useSharedValue(0);
  const pillWidth = useSharedValue(0);
  const pillOpacity = useSharedValue(0);

  useEffect(() => {
    ringAngle.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration: 6500,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, [ringAngle]);

  useEffect(() => {
    const activeLayout = measurements[activeTab];
    if (!activeLayout) return;

    if (!hasInitializedPill.current) {
      hasInitializedPill.current = true;
      pillX.value = activeLayout.x;
      pillWidth.value = activeLayout.width;
      pillOpacity.value = 1;
      return;
    }

    pillX.value = withSpring(activeLayout.x, {
      damping: 20,
      stiffness: 250,
      mass: 0.8,
    });
    pillWidth.value = withSpring(activeLayout.width, {
      damping: 20,
      stiffness: 250,
      mass: 0.8,
    });
  }, [activeTab, measurements, pillX, pillWidth, pillOpacity]);

  const animatedGradientProps = useAnimatedProps(() => {
    const rad = ringAngle.value;
    const x1 = 0.5 - 0.5 * Math.cos(rad);
    const y1 = 0.5 - 0.5 * Math.sin(rad);
    const x2 = 0.5 + 0.5 * Math.cos(rad);
    const y2 = 0.5 + 0.5 * Math.sin(rad);
    return {
      x1: `${(x1 * 100).toFixed(1)}%`,
      y1: `${(y1 * 100).toFixed(1)}%`,
      x2: `${(x2 * 100).toFixed(1)}%`,
      y2: `${(y2 * 100).toFixed(1)}%`,
    };
  });

  const activePillStyle = useAnimatedStyle(() => ({
    opacity: pillOpacity.value,
    width: pillWidth.value,
    transform: [{ translateX: pillX.value }],
  }));

  const handleShellLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (
      Math.abs(shellSize.width - width) > 0.5 ||
      Math.abs(shellSize.height - height) > 0.5
    ) {
      setShellSize({ width, height });
    }
  };

  const handleTabLayout = (tab: BottomNavTab, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setMeasurements((prev) => {
      const existing = prev[tab];
      if (
        existing &&
        Math.abs(existing.x - x) < 0.5 &&
        Math.abs(existing.width - width) < 0.5
      ) {
        return prev;
      }
      return { ...prev, [tab]: { x, width } };
    });
  };

  const renderTabIcon = (
    tab: BottomNavTab,
    isActive: boolean,
    forceWhite = false
  ) => {
    const color = forceWhite
      ? '#FFFFFF'
      : isActive
        ? isDark
          ? '#FB923C'
          : '#EA580C'
        : 'transparent';
    const strokeWidth = isActive ? 2.45 : 2.05;

    switch (tab) {
      case 'beranda':
        return <Home size={16} color={color} strokeWidth={strokeWidth} />;
      case 'riwayat':
        return <History size={16} color={color} strokeWidth={strokeWidth} />;
      case 'feedback':
        return (
          <MessageSquarePlus
            size={16}
            color={color}
            strokeWidth={strokeWidth}
          />
        );
      case 'profil':
        return <User size={16} color={color} strokeWidth={strokeWidth} />;
    }
  };

  return (
    <>
      {/* 1. SHELL KAPSUL FROSTED MATTE RINGAN (60FPS) + BORDER RING 2PX */}
      <View style={styles.floatingWrapper} pointerEvents="box-none">
        <View onLayout={handleShellLayout} style={styles.islandOuterShell}>
          <View
            style={[
              styles.islandInnerMatte,
              isDark ? styles.islandInnerDark : styles.islandInnerLight,
            ]}
          >
            {/* BARIS TAB INTERAKTIF + PILL AKTIF */}
            <View style={styles.navRow}>
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.activePill,
                  isDark ? styles.activePillDark : styles.activePillLight,
                  activePillStyle,
                ]}
              />

              {BOTTOM_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onLayout={(e) => handleTabLayout(item.id, e)}
                    onPress={() => onSelectTab(item.id)}
                    hitSlop={4}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={item.label}
                    style={({ pressed }) => [
                      styles.tabItem,
                      pressed && styles.tabPressed,
                    ]}
                  >
                    <View style={{ opacity: isActive ? 1 : 0 }}>
                      {renderTabIcon(item.id, isActive, false)}
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tabLabel,
                        {
                          color: isActive
                            ? isDark
                              ? '#FB923C'
                              : '#EA580C'
                            : 'transparent',
                          fontWeight: isActive ? '800' : '600',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* BORDER RING 2PX BERONGGA */}
          {shellSize.width > 0 && shellSize.height > 0 && (
            <Svg
              pointerEvents="none"
              width={shellSize.width}
              height={shellSize.height}
              style={StyleSheet.absoluteFill}
            >
              <Defs>
                <AnimatedLinearGradient
                  id="camhubBottomIslandRing"
                  animatedProps={animatedGradientProps}
                >
                  <Stop offset="0%" stopColor="#EA580C" />
                  <Stop offset="20%" stopColor="#F97316" />
                  <Stop offset="38%" stopColor="#FFFFFF" />
                  <Stop offset="52%" stopColor="#FED7AA" />
                  <Stop offset="70%" stopColor="#EA580C" />
                  <Stop offset="88%" stopColor="#FFF7ED" />
                  <Stop offset="100%" stopColor="#EA580C" />
                </AnimatedLinearGradient>
              </Defs>
              <Rect
                x={1}
                y={1}
                width={shellSize.width - 2}
                height={shellSize.height - 2}
                rx={(shellSize.height - 2) / 2}
                ry={(shellSize.height - 2) / 2}
                stroke="url(#camhubBottomIslandRing)"
                strokeWidth={2}
                fill="none"
              />
            </Svg>
          )}
        </View>
      </View>

      {/* 2. LAYER TEKS & IKON ADAPTIF 1-BIT (MIX-BLEND-DIFFERENCE) */}
      <View
        pointerEvents="none"
        style={[styles.floatingWrapper, styles.differenceLayer]}
      >
        <View style={styles.differenceOuterShell}>
          <View style={styles.differenceInnerWrap}>
            <View style={styles.navRow}>
              {BOTTOM_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <View
                    key={item.id}
                    style={[styles.tabItem, { opacity: isActive ? 0 : 1 }]}
                  >
                    {renderTabIcon(item.id, false, true)}
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tabLabel,
                        {
                          color: '#FFFFFF',
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  floatingWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 20,
    zIndex: 40,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  differenceLayer: {
    zIndex: 41,
    mixBlendMode: 'difference',
  },
  islandOuterShell: {
    borderRadius: 999,
    padding: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  differenceOuterShell: {
    borderRadius: 999,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  islandInnerMatte: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 6,
    overflow: 'hidden',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  differenceInnerWrap: {
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  islandInnerDark: {
    backgroundColor: 'rgba(14, 12, 11, 0.74)',
    borderTopColor: 'rgba(255, 255, 255, 0.22)',
    borderBottomColor: 'rgba(0, 0, 0, 0.50)',
  },
  islandInnerLight: {
    backgroundColor: 'rgba(248, 247, 245, 0.78)',
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderBottomColor: 'rgba(28, 25, 23, 0.14)',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2.5,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: 999,
    borderWidth: 1,
  },
  activePillDark: {
    backgroundColor: '#161311',
    borderColor: 'rgba(249, 115, 22, 0.42)',
  },
  activePillLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(234, 88, 12, 0.36)',
  },
  tabItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8.5,
    borderRadius: 999,
    zIndex: 1,
  },
  tabLabel: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.1,
  },
  tabPressed: {
    opacity: 0.82,
  },
});
