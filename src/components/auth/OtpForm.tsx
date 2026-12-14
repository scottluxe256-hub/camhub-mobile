import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ArrowLeft, RotateCw, Send, ShieldCheck } from 'lucide-react-native';
import type { AuthView } from '../../logics/auth/auth.config';
import { useOtpForm } from '../../logics/auth/useOtpForm';
import { useTheme } from '../../context/ThemeContext';

const logoWebp = require('../../../assets/images/logo.webp');

interface OtpFormProps {
  email: string;
  onSwitchView: (view: AuthView) => void;
  onVerified: (client: SupabaseClient) => void;
  isDark?: boolean;
}

export default function OtpForm({
  email,
  onSwitchView,
  onVerified,
  isDark,
}: OtpFormProps) {
  const { isDark: themeIsDark } = useTheme();
  const activeDark = isDark ?? themeIsDark;

  const {
    otp,
    isSendingInitial,
    isVerifying,
    isResending,
    cooldown,
    inputRefs,
    handleOtpChange,
    handleOtpKeyPress,
    handleResendOtp,
    handleVerifyOtp,
  } = useOtpForm({ email, onSwitchView, onVerified });

  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Animasi pulse halus pada ikon Send saat mengirim OTP awal
  const pulseOpacity = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isSendingInitial) {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.45, { duration: 700 }),
          withTiming(1, { duration: 700 })
        ),
        -1,
        true
      );
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(0.94, { duration: 700 }),
          withTiming(1.04, { duration: 700 })
        ),
        -1,
        true
      );
    } else {
      pulseOpacity.value = 1;
      pulseScale.value = 1;
    }
  }, [isSendingInitial, pulseOpacity, pulseScale]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: pulseScale.value }],
  }));

  const isOtpComplete = otp.join('').length === 6;
  const isSubmitDisabled = isVerifying || !isOtpComplete;

  return (
    <View style={styles.container}>
      {/* Tombol Kembali Ubah Email */}
      <Pressable
        onPress={() => onSwitchView('login')}
        disabled={isVerifying || isSendingInitial}
        hitSlop={10}
        style={({ pressed }) => [
          styles.backBtn,
          pressed && styles.pressedOpacity,
          (isVerifying || isSendingInitial) && styles.disabledOpacity,
        ]}
      >
        <ArrowLeft size={14} color={activeDark ? '#a8a29e' : '#78716c'} />
        <Text
          style={[
            styles.backBtnText,
            { color: activeDark ? '#a8a29e' : '#78716c' },
          ]}
        >
          UBAH EMAIL
        </Text>
      </Pressable>

      {/* Logo Badge */}
      <View
        style={[
          styles.logoBadge,
          activeDark ? styles.logoBadgeDark : styles.logoBadgeLight,
        ]}
      >
        <Image
          source={logoWebp}
          style={styles.logoImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
        />
      </View>

      {/* Judul */}
      <Text
        style={[
          styles.title,
          { color: activeDark ? '#f5f5f4' : '#1c1917' },
        ]}
      >
        Masukkan OTP
      </Text>

      {isSendingInitial ? (
        <View
          style={[
            styles.sendingBox,
            activeDark ? styles.sendingBoxDark : styles.sendingBoxLight,
          ]}
        >
          <Animated.View
            style={[
              styles.sendIconCircle,
              pulseStyle,
              {
                backgroundColor: activeDark
                  ? 'rgba(249, 115, 22, 0.20)'
                  : '#ffedd5',
              },
            ]}
          >
            <Send size={20} color={activeDark ? '#fb923c' : '#ea580c'} />
          </Animated.View>

          <Text
            style={[
              styles.sendingTitle,
              { color: activeDark ? '#f5f5f4' : '#292524' },
            ]}
          >
            Mengirim Kode OTP 6 Digit...
          </Text>
          <Text
            style={[
              styles.sendingSub,
              { color: activeDark ? '#a8a29e' : '#78716c' },
            ]}
          >
            Sedang mengirim ke{' '}
            <Text
              style={[
                styles.sendingEmail,
                { color: activeDark ? '#e7e5e4' : '#44403c' },
              ]}
            >
              {email}
            </Text>
          </Text>
        </View>
      ) : (
        <>
          <Text
            style={[
              styles.subtitle,
              { color: activeDark ? '#a8a29e' : '#78716c' },
            ]}
          >
            Kode 6 digit telah dikirim ke{' '}
            <Text
              style={[
                styles.subtitleEmail,
                { color: activeDark ? '#f5f5f4' : '#292524' },
              ]}
            >
              {email}
            </Text>
          </Text>

          {/* 6 Kotak Digit OTP */}
          <View style={styles.otpSection}>
            <View style={styles.otpGrid}>
              {otp.map((digit, idx) => {
                const isFocused = focusedIndex === idx;
                return (
                  <TextInput
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    value={digit}
                    editable={!isVerifying}
                    keyboardType="number-pad"
                    textContentType={idx === 0 ? 'oneTimeCode' : 'none'}
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={idx === 0 ? 6 : 1}
                    selectTextOnFocus
                    onFocus={() => setFocusedIndex(idx)}
                    onBlur={() => setFocusedIndex(null)}
                    onChangeText={(val) => handleOtpChange(idx, val)}
                    onKeyPress={(e) => handleOtpKeyPress(idx, e)}
                    returnKeyType={idx === 5 ? 'done' : 'next'}
                    onSubmitEditing={() => {
                      if (idx === 5 && isOtpComplete) {
                        handleVerifyOtp();
                      }
                    }}
                    style={[
                      styles.otpInput,
                      activeDark ? styles.otpInputDark : styles.otpInputLight,
                      isFocused &&
                        (activeDark
                          ? styles.otpInputFocusedDark
                          : styles.otpInputFocusedLight),
                      isVerifying && styles.disabledOpacity,
                    ]}
                  />
                );
              })}
            </View>

            {/* Tombol Kirim Ulang */}
            <View style={styles.resendWrapper}>
              <Pressable
                onPress={handleResendOtp}
                disabled={cooldown > 0 || isResending}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.resendBtn,
                  pressed && cooldown <= 0 && styles.pressedOpacity,
                ]}
              >
                {isResending ? (
                  <ActivityIndicator
                    size="small"
                    color={activeDark ? '#fb923c' : '#ea580c'}
                  />
                ) : (
                  <RotateCw
                    size={14}
                    color={
                      cooldown > 0
                        ? activeDark
                          ? '#78716c'
                          : '#a8a29e'
                        : activeDark
                          ? '#fb923c'
                          : '#ea580c'
                    }
                  />
                )}
                <Text
                  style={[
                    styles.resendText,
                    {
                      color:
                        cooldown > 0
                          ? activeDark
                            ? '#78716c'
                            : '#a8a29e'
                          : activeDark
                            ? '#fb923c'
                            : '#ea580c',
                    },
                  ]}
                >
                  {cooldown > 0
                    ? `Kirim ulang kode dalam ${cooldown}d`
                    : 'Tidak menerima email? Kirim ulang'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Tombol Verifikasi */}
          <Pressable
            onPress={handleVerifyOtp}
            disabled={isSubmitDisabled}
            style={({ pressed }) => [
              styles.submitBtn,
              { backgroundColor: activeDark ? '#f26500' : '#ea580c' },
              isSubmitDisabled && styles.disabledOpacity,
              !isSubmitDisabled && pressed && styles.btnPressed,
            ]}
          >
            {isVerifying ? (
              <>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.submitBtnText}>Memeriksa Kode...</Text>
              </>
            ) : (
              <>
                <ShieldCheck size={16} color="#ffffff" />
                <Text style={styles.submitBtnText}>Verifikasi Kode OTP</Text>
              </>
            )}
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingTop: 22,
  },
  backBtn: {
    position: 'absolute',
    top: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 5,
  },
  backBtnText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  logoBadge: {
    alignSelf: 'center',
    marginBottom: 16,
    height: 56,
    width: 56,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeDark: {
    borderColor: 'rgba(249, 115, 22, 0.30)',
    backgroundColor: 'rgba(249, 115, 22, 0.12)',
  },
  logoBadgeLight: {
    borderColor: 'rgba(234, 88, 12, 0.22)',
    backgroundColor: 'rgba(234, 88, 12, 0.10)',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sendingBox: {
    marginVertical: 32,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendingBoxDark: {
    borderColor: 'rgba(249, 115, 22, 0.25)',
    backgroundColor: 'rgba(249, 115, 22, 0.10)',
  },
  sendingBoxLight: {
    borderColor: '#ffedd5',
    backgroundColor: '#fff7ed',
  },
  sendIconCircle: {
    marginBottom: 12,
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendingTitle: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  sendingSub: {
    marginTop: 4,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  sendingEmail: {
    fontWeight: '600',
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  subtitleEmail: {
    fontWeight: '700',
  },
  otpSection: {
    marginBottom: 20,
  },
  otpGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpInput: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
  },
  otpInputDark: {
    borderColor: 'rgba(255, 255, 255, 0.15)',
    backgroundColor: '#141110',
    color: '#f5f5f4',
  },
  otpInputLight: {
    borderColor: '#e7e5e4',
    backgroundColor: '#fafaf9',
    color: '#1c1917',
  },
  otpInputFocusedDark: {
    borderColor: '#f97316',
    backgroundColor: '#181413',
  },
  otpInputFocusedLight: {
    borderColor: '#ea580c',
    backgroundColor: '#ffffff',
  },
  resendWrapper: {
    marginTop: 12,
    alignItems: 'center',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  resendText: {
    fontSize: 12,
    fontWeight: '700',
  },
  submitBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 9999,
    paddingVertical: 14,
  },
  submitBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  btnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  pressedOpacity: {
    opacity: 0.75,
  },
  disabledOpacity: {
    opacity: 0.6,
  },
});
