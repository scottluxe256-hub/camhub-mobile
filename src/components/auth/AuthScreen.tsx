import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import {
  AUTH_MODAL_CONTENT,
  type AuthView,
} from '../../logics/auth/auth.config';
import { Toast } from '../../lib/CustomSwal';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const bannerAvif = require('../../../assets/images/sessions2.avif');

export default function AuthScreen() {
  const [view, setView] = useState<AuthView>('login');
  const [recoveryEmail, setRecoveryEmail] = useState('');

  // Animasi masuk kartu utama
  const cardScale = useSharedValue(0.95);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(18);

  // Animasi transisi saat ganti view (login <-> register)
  const formOpacity = useSharedValue(1);
  const formTranslateX = useSharedValue(0);
  const bannerTextOpacity = useSharedValue(1);
  const bannerTextY = useSharedValue(0);

  useEffect(() => {
    cardScale.value = withSpring(1, { damping: 20, stiffness: 220 });
    cardOpacity.value = withTiming(1, { duration: 350 });
    cardTranslateY.value = withSpring(0, { damping: 20, stiffness: 220 });
  }, []);

  const switchViewAnimated = (nextView: AuthView) => {
    if (nextView === view) return;
    const direction = nextView === 'register' ? 14 : -14;

    formOpacity.value = 0;
    formTranslateX.value = direction;
    bannerTextOpacity.value = 0;
    bannerTextY.value = 6;

    setView(nextView);

    formOpacity.value = withTiming(1, { duration: 260 });
    formTranslateX.value = withSpring(0, { damping: 22, stiffness: 240 });
    bannerTextOpacity.value = withTiming(1, { duration: 280 });
    bannerTextY.value = withTiming(0, { duration: 280 });
  };

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { scale: cardScale.value },
      { translateY: cardTranslateY.value },
    ],
  }));

  const formAnimStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateX: formTranslateX.value }],
  }));

  const bannerTextAnimStyle = useAnimatedStyle(() => ({
    opacity: bannerTextOpacity.value,
    transform: [{ translateY: bannerTextY.value }],
  }));

  return (
    <View style={styles.root}>
      {/* LATAR BELAKANG PENDAR PUTIH LEMBUT DI BELAKANG KARTU */}
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient
            id="whiteAmbientGlow"
            cx="50%"
            cy="46%"
            rx="68%"
            ry="52%"
            fx="50%"
            fy="46%"
          >
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <Stop offset="45%" stopColor="#E7E5E4" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#080707" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#whiteAmbientGlow)" />
      </Svg>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* SATU KARTU UTAMA (BANNER + FORM MENYATU) */}
          <Animated.View style={[styles.mainCard, cardAnimStyle]}>
            {/* SISI BANNER ATAS */}
            <View style={styles.bannerBox}>
              <Image
                source={bannerAvif}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                contentPosition={{ top: '50%', left: '74%' }}
              />

              {/* Gradasi gelap di atas foto agar teks kontras */}
              <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                <Defs>
                  <LinearGradient id="bannerShade" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#000000" stopOpacity="0.38" />
                    <Stop offset="55%" stopColor="#000000" stopOpacity="0.52" />
                    <Stop offset="100%" stopColor="#0C0A09" stopOpacity="0.88" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#bannerShade)" />
              </Svg>

              <Animated.View style={[styles.bannerTextWrap, bannerTextAnimStyle]}>
                <Text style={styles.bannerTitle}>
                  {AUTH_MODAL_CONTENT[view].title}
                </Text>
                <Text style={styles.bannerDesc}>
                  {AUTH_MODAL_CONTENT[view].desc}
                </Text>
              </Animated.View>
            </View>

            {/* SISI FORMULIR BAWAH */}
            <Animated.View style={[styles.formArea, formAnimStyle]}>
              {view === 'login' && (
                <LoginForm
                  onSwitchView={switchViewAnimated}
                  onGoToOtp={(targetEmail) => {
                    setRecoveryEmail(targetEmail);
                    Toast.fire({
                      icon: 'info',
                      title: `Email ${targetEmail} siap lanjut ke tahap OTP!`,
                    });
                  }}
                />
              )}

              {view === 'register' && (
                <RegisterForm onSwitchView={switchViewAnimated} />
              )}
            </Animated.View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080707',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 46,
    paddingBottom: 28,
  },
  mainCard: {
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
    backgroundColor: '#0C0A09',
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.75,
    shadowRadius: 28,
    elevation: 18,
  },
  bannerBox: {
    height: 188,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 26,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  bannerTextWrap: {
    maxWidth: 270,
    alignItems: 'center',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 27,
  },
  bannerDesc: {
    color: '#E7E5E4',
    fontSize: 11.5,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 6,
  },
  formArea: {
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
  },
});
