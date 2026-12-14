import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import type { SupabaseClient } from '@supabase/supabase-js';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import {
  AUTH_MODAL_CONTENT,
  type AuthView,
} from '../../logics/auth/auth.config';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import OtpForm from './OtpForm';
import ResetForm from './ResetForm';

const bannerAvif = require('../../../assets/images/sessions2.avif');

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
  initialView?: AuthView;
}

export default function AuthModal({
  visible,
  onClose,
  initialView = 'login',
}: AuthModalProps) {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [view, setView] = useState<AuthView>(initialView);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryClient, setRecoveryClient] = useState<SupabaseClient | null>(
    null
  );

  const prevUserIdRef = useRef<string | null>(user?.id ?? null);

  // Animasi backdrop & kurva elastis kartu utama
  const backdropOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.92);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(20);

  // Animasi transisi antar form (login <-> register <-> otp <-> reset)
  const formOpacity = useSharedValue(1);
  const formTranslateX = useSharedValue(0);
  const bannerTextOpacity = useSharedValue(1);
  const bannerTextY = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;

    setView(initialView);

    backdropOpacity.value = 0;
    cardScale.value = 0.92;
    cardOpacity.value = 0;
    cardTranslateY.value = 20;

    backdropOpacity.value = withTiming(1, { duration: 220 });
    cardOpacity.value = withTiming(1, { duration: 180 });
    cardScale.value = withSpring(1, {
      damping: 15,
      stiffness: 220,
      mass: 0.85,
    });
    cardTranslateY.value = withSpring(0, {
      damping: 16,
      stiffness: 220,
      mass: 0.85,
    });
  }, [
    visible,
    initialView,
    backdropOpacity,
    cardScale,
    cardOpacity,
    cardTranslateY,
  ]);

  // Otomatis tutup modal begitu user baru berhasil login
  useEffect(() => {
    const currentUserId = user?.id ?? null;
    if (visible && !prevUserIdRef.current && currentUserId) {
      onClose();
    }
    prevUserIdRef.current = currentUserId;
  }, [user?.id, visible, onClose]);

  const handleRequestClose = () => {
    setRecoveryClient(null);
    setRecoveryEmail('');
    setView('login');
    onClose();
  };

  const switchViewAnimated = (nextView: AuthView) => {
    if (nextView === view) return;
    const direction = nextView === 'login' ? -14 : 14;

    if (nextView === 'login') {
      setRecoveryClient(null);
    }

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

  const backdropAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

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

  const activeBanner = AUTH_MODAL_CONTENT[view] ?? {
    title: 'Pemulihan Akun',
    desc: 'Verifikasi kode OTP dan atur ulang kata sandi akun CamHub kamu.',
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <Animated.View
        style={[
          styles.backdrop,
          {
            backgroundColor: isDark
              ? 'rgba(8, 7, 7, 0.86)'
              : 'rgba(28, 25, 23, 0.58)',
          },
          backdropAnimStyle,
        ]}
      >
        <View style={styles.ambientGlowOuter} pointerEvents="none" />
        <View style={styles.ambientGlowInner} pointerEvents="none" />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* KARTU UTAMA POP-UP */}
            <Animated.View
              style={[
                styles.mainCard,
                isDark ? styles.mainCardDark : styles.mainCardLight,
                cardAnimStyle,
              ]}
            >
              {/* SISI BANNER ATAS */}
              <View style={styles.bannerBox}>
                <Image
                  source={bannerAvif}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  contentPosition={{ top: '50%', left: '74%' }}
                  cachePolicy="memory-disk"
                  allowDownscaling={false}
                  transition={0}
                />

                {/* Gradasi gelap native agar teks & tombol tutup tetap kontras */}
                <View style={styles.bannerShadeTop} pointerEvents="none" />
                <View style={styles.bannerShadeBottom} pointerEvents="none" />

                {/* TOMBOL TUTUP (✕) POJOK KANAN ATAS */}
                <Pressable
                  onPress={handleRequestClose}
                  hitSlop={10}
                  accessibilityLabel="Tutup modal masuk"
                  style={({ pressed }) => [
                    styles.closeBtn,
                    pressed && styles.closeBtnPressed,
                  ]}
                >
                  <X size={16} color="#F5F5F4" strokeWidth={2.4} />
                </Pressable>

                <Animated.View
                  style={[styles.bannerTextWrap, bannerTextAnimStyle]}
                >
                  <Text style={styles.bannerTitle}>{activeBanner.title}</Text>
                  <Text style={styles.bannerDesc}>{activeBanner.desc}</Text>
                </Animated.View>
              </View>

              {/* SISI FORMULIR BAWAH */}
              <Animated.View style={[styles.formArea, formAnimStyle]}>
                {view === 'login' && (
                  <LoginForm
                    onSwitchView={switchViewAnimated}
                    onGoToOtp={(targetEmail) => {
                      setRecoveryEmail(targetEmail);
                      switchViewAnimated('otp');
                    }}
                  />
                )}

                {view === 'register' && (
                  <RegisterForm onSwitchView={switchViewAnimated} />
                )}

                {view === 'otp' && (
                  <OtpForm
                    email={recoveryEmail}
                    onSwitchView={switchViewAnimated}
                    isDark={isDark}
                    onVerified={(client) => {
                      setRecoveryClient(client);
                      switchViewAnimated('reset');
                    }}
                  />
                )}

                {view === 'reset' && (
                  <ResetForm
                    email={recoveryEmail}
                    recoveryClient={recoveryClient}
                    onSwitchView={switchViewAnimated}
                    isDark={isDark}
                    onSuccess={() => {
                      setRecoveryClient(null);
                      setRecoveryEmail('');
                      setView('login');
                      onClose();
                    }}
                  />
                )}
              </Animated.View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ambientGlowOuter: {
    position: 'absolute',
    width: 440,
    height: 440,
    borderRadius: 220,
    backgroundColor: 'rgba(231, 229, 228, 0.05)',
  },
  ambientGlowInner: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  flex: {
    flex: 1,
    width: '100%',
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
    borderRadius: 40,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mainCardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  mainCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  bannerBox: {
    height: 188,
    backgroundColor: '#181413',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 26,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  bannerShadeTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.46)',
  },
  bannerShadeBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 76,
    backgroundColor: 'rgba(12, 10, 9, 0.42)',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 20,
    height: 36,
    width: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(12, 10, 9, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    transform: [{ scale: 0.92 }],
    backgroundColor: 'rgba(242, 101, 0, 0.25)',
    borderColor: 'rgba(242, 101, 0, 0.5)',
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
