import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Image } from 'expo-image';
import { User } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import {
  DEFAULT_AVATAR_FRAME,
  getAvatarFrame,
  type AvatarFrameId,
} from '../../utils/avatarFrames';

interface FramedAvatarProps {
  size?: number;
  strokeWidth?: number;
  frameId?: AvatarFrameId | null;
  avatarUrl?: string | null;
  initial?: string;
  isGuest?: boolean;
  isActive?: boolean;
  isDark?: boolean;
}

export default function FramedAvatar({
  size = 40,
  strokeWidth = 2.5,
  frameId = DEFAULT_AVATAR_FRAME,
  avatarUrl,
  initial = 'U',
  isGuest = false,
  isActive = false,
  isDark,
}: FramedAvatarProps) {
  const { isDark: themeIsDark } = useTheme();
  const activeDark = isDark ?? themeIsDark;

  const [gradId] = useState(
    () => `frame_grad_${Math.random().toString(36).slice(2, 10)}`
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const frame = getAvatarFrame(frameId);
  const colors = isGuest
    ? activeDark
      ? ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.12)']
      : ['#D6D3D1', '#A8A29E']
    : frame.colors;

  const gradientStops = useMemo(() => {
    if (colors.length <= 1) {
      const single = colors[0] || '#EA580C';
      return [
        { offset: '0%', color: single },
        { offset: '100%', color: single },
      ];
    }
    return colors.map((color, idx) => ({
      offset: `${Math.round((idx / (colors.length - 1)) * 100)}%`,
      color,
    }));
  }, [colors]);

  const shouldSpin = !isGuest && frame.isAnimated && colors.length > 1;

  const rotation = useSharedValue(0);

  useEffect(() => {
    if (shouldSpin) {
      rotation.value = 0;
      rotation.value = withRepeat(
        withTiming(360, { duration: 4800, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      cancelAnimation(rotation);
      rotation.value = 0;
    }
  }, [shouldSpin, rotation]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  // Bentuk cincin annulus murni via fill (tanpa stroke) agar bebas miter spike di Android Skia
  const ringPath = useMemo(() => {
    const c = size / 2;
    const outerR = size / 2;
    const innerR = Math.max(1, size / 2 - strokeWidth);

    return [
      `M ${c - outerR} ${c}`,
      `A ${outerR} ${outerR} 0 1 0 ${c + outerR} ${c}`,
      `A ${outerR} ${outerR} 0 1 0 ${c - outerR} ${c}`,
      'Z',
      `M ${c - innerR} ${c}`,
      `A ${innerR} ${innerR} 0 1 1 ${c + innerR} ${c}`,
      `A ${innerR} ${innerR} 0 1 1 ${c - innerR} ${c}`,
      'Z',
    ].join(' ');
  }, [size, strokeWidth]);

  const gap = size >= 72 ? 3 : 1.5;
  const innerSize = Math.max(16, size - (strokeWidth + gap) * 2);
  const fontSize = Math.round(innerSize * 0.42);

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      {/* Ring SVG Gradasi / Solid (Berputar jika mode Gerak) */}
      <Animated.View style={[StyleSheet.absoluteFill, spinStyle]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {gradientStops.map((stop, idx) => (
                <Stop
                  key={idx}
                  offset={stop.offset}
                  stopColor={stop.color}
                />
              ))}
            </LinearGradient>
          </Defs>

          <Path
            d={ringPath}
            fill={`url(#${gradId})`}
            fillRule="evenodd"
          />
        </Svg>
      </Animated.View>

      {/* Lingkaran Foto Profil / Inisial */}
      <View
        style={[
          styles.innerCircle,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: activeDark
              ? isGuest
                ? '#141110'
                : 'rgba(242, 101, 0, 0.16)'
              : isGuest
                ? '#FFFFFF'
                : '#FFEDD5',
          },
        ]}
      >
        {!isGuest && avatarUrl && !imgError ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.avatarImg}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={0}
            onError={() => setImgError(true)}
          />
        ) : isGuest ? (
          <User
            size={Math.round(innerSize * 0.5)}
            color={
              isActive
                ? '#F26500'
                : activeDark
                  ? '#A8A29E'
                  : '#57534E'
            }
            strokeWidth={2.2}
          />
        ) : (
          <Text
            style={[
              styles.initialText,
              {
                fontSize,
                color: activeDark ? '#FB923C' : '#C2410C',
              },
            ]}
          >
            {(initial || 'U').charAt(0).toUpperCase()}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerCircle: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  initialText: {
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});
