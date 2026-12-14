import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import type { AuthView } from '../../logics/auth/auth.config';
import { useLoginForm } from '../../logics/auth/useLoginForm';
import { useGoogleIdAuth } from '../../logics/auth/useGoogleIdAuth';
import { useTheme } from '../../context/ThemeContext';
import GoogleColorIcon from './GoogleColorIcon';

const logoWebp = require('../../../assets/images/logo.webp');

interface LoginFormProps {
  onSwitchView: (view: AuthView) => void;
  onGoToOtp: (email: string) => void;
}

export default function LoginForm({ onSwitchView, onGoToOtp }: LoginFormProps) {
  const { isDark } = useTheme();
  const {
    showPassword,
    setShowPassword,
    email,
    handleEmailChange,
    password,
    setPassword,
    loading,
    errorMsg,
    emailCallbackError,
    shakeEmail,
    emailInputRef,
    isEmailReady,
    handleLogin,
    handleForgotPassword,
  } = useLoginForm({ onGoToOtp });

  const { googleLoading, handleGoogleSignIn } = useGoogleIdAuth({
    mode: 'login',
    errorTitle: 'Gagal Masuk dengan Google',
  });

  const isBusy = loading || googleLoading;

  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (shakeEmail <= 0) return;
    shakeX.value = withSequence(
      withTiming(-7, { duration: 55 }),
      withTiming(7, { duration: 55 }),
      withTiming(-5, { duration: 55 }),
      withTiming(5, { duration: 55 }),
      withTiming(0, { duration: 55 })
    );
  }, [shakeEmail]);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.logoBox,
          isDark ? styles.logoBoxDark : styles.logoBoxLight,
        ]}
      >
        <Image
          source={logoWebp}
          style={styles.logoImg}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
        />
      </View>

      <Text
        style={[
          styles.title,
          { color: isDark ? '#F5F5F4' : '#1C1917' },
        ]}
      >
        Masuk Akun
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: isDark ? '#A8A29E' : '#78716C' },
        ]}
      >
        Gunakan email yang terdaftar.
      </Text>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      ) : null}

      {/* INPUT EMAIL */}
      <View style={styles.fieldGroup}>
        <Text
          style={[
            styles.label,
            { color: isDark ? '#A8A29E' : '#78716C' },
          ]}
        >
          EMAIL
        </Text>
        <Animated.View
          style={[
            styles.inputWrapper,
            isDark ? styles.inputWrapperDark : styles.inputWrapperLight,
            emailCallbackError ? styles.inputWrapperError : null,
            shakeStyle,
          ]}
        >
          <Mail
            size={16}
            color={emailCallbackError ? '#F87171' : '#A8A29E'}
            style={styles.leftIcon}
          />
          <TextInput
            ref={emailInputRef}
            value={email}
            onChangeText={handleEmailChange}
            editable={!isBusy}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="nama@gmail.com"
            placeholderTextColor={isDark ? '#78716C' : '#A8A29E'}
            style={[
              styles.input,
              { color: isDark ? '#F5F5F4' : '#1C1917' },
            ]}
          />
        </Animated.View>
        {emailCallbackError ? (
          <Text style={styles.callbackErrorText}>{emailCallbackError}</Text>
        ) : null}
      </View>

      {/* INPUT KATA SANDI */}
      <View style={styles.fieldGroup}>
        <Text
          style={[
            styles.label,
            { color: isDark ? '#A8A29E' : '#78716C' },
          ]}
        >
          KATA SANDI
        </Text>
        <View
          style={[
            styles.inputWrapper,
            isDark ? styles.inputWrapperDark : styles.inputWrapperLight,
          ]}
        >
          <Lock size={16} color="#A8A29E" style={styles.leftIcon} />
          <TextInput
            value={password}
            onChangeText={setPassword}
            editable={!isBusy}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            placeholder="Masukkan kata sandi"
            placeholderTextColor={isDark ? '#78716C' : '#A8A29E'}
            style={[
              styles.input,
              { paddingRight: 42, color: isDark ? '#F5F5F4' : '#1C1917' },
            ]}
          />
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            hitSlop={10}
            style={styles.eyeBtn}
          >
            {showPassword ? (
              <EyeOff size={16} color="#A8A29E" />
            ) : (
              <Eye size={16} color="#A8A29E" />
            )}
          </Pressable>
        </View>

        <View style={styles.forgotRow}>
          <Pressable onPress={handleForgotPassword} disabled={isBusy} hitSlop={8}>
            <Text
              style={[
                styles.forgotText,
                isEmailReady ? styles.forgotTextActive : styles.forgotTextMuted,
              ]}
            >
              Lupa sandi?
            </Text>
          </Pressable>
        </View>
      </View>

      {/* TOMBOL MASUK SEKARANG */}
      <Pressable
        onPress={handleLogin}
        disabled={isBusy}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: isDark ? '#F26500' : '#EA580C' },
          isBusy && styles.disabledBtn,
          pressed && !isBusy && styles.btnPressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <View style={styles.btnContent}>
            <Text style={styles.primaryBtnText}>Masuk Sekarang</Text>
            <ArrowRight size={15} color="#FFFFFF" strokeWidth={2.5} />
          </View>
        )}
      </Pressable>

      {/* PEMISAH ATAU */}
      <View style={styles.dividerRow}>
        <View
          style={[
            styles.dividerLine,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.12)'
                : '#E7E5E4',
            },
          ]}
        />
        <Text
          style={[
            styles.dividerLabel,
            { color: isDark ? '#78716C' : '#A8A29E' },
          ]}
        >
          ATAU
        </Text>
        <View
          style={[
            styles.dividerLine,
            {
              backgroundColor: isDark
                ? 'rgba(255, 255, 255, 0.12)'
                : '#E7E5E4',
            },
          ]}
        />
      </View>

      {/* TOMBOL GOOGLE */}
      <Pressable
        onPress={handleGoogleSignIn}
        disabled={isBusy}
        style={({ pressed }) => [
          styles.googleBtn,
          isDark ? styles.googleBtnDark : styles.googleBtnLight,
          isBusy && styles.disabledBtn,
          pressed && !isBusy && styles.btnPressed,
        ]}
      >
        {googleLoading ? (
          <ActivityIndicator size="small" color="#FB923C" />
        ) : (
          <GoogleColorIcon size={17} />
        )}
        <Text
          style={[
            styles.googleBtnText,
            { color: isDark ? '#E7E5E4' : '#292524' },
          ]}
        >
          {googleLoading ? 'Menghubungkan Google...' : 'Masuk dengan Google'}
        </Text>
      </Pressable>

      {/* FOOTER SWITCH KE REGISTER */}
      <View style={styles.footerRow}>
        <Text
          style={[
            styles.footerText,
            { color: isDark ? '#A8A29E' : '#78716C' },
          ]}
        >
          Belum punya akun?{' '}
        </Text>
        <Pressable onPress={() => onSwitchView('register')} disabled={isBusy} hitSlop={8}>
          <Text style={styles.footerLink}>Daftar di sini</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 4,
  },
  logoBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignSelf: 'center',
    marginBottom: 14,
  },
  logoBoxDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderColor: 'rgba(242, 101, 0, 0.30)',
  },
  logoBoxLight: {
    backgroundColor: 'rgba(234, 88, 12, 0.10)',
    borderColor: 'rgba(234, 88, 12, 0.22)',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.30)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    height: 48,
    paddingHorizontal: 14,
  },
  inputWrapperDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  inputWrapperLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  inputWrapperError: {
    borderColor: 'rgba(239, 68, 68, 0.55)',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    height: '100%',
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    padding: 4,
  },
  callbackErrorText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 5,
    marginLeft: 4,
  },
  forgotRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  forgotText: {
    fontSize: 11,
    fontWeight: '700',
  },
  forgotTextActive: {
    color: '#F26500',
  },
  forgotTextMuted: {
    color: '#78716C',
  },
  primaryBtn: {
    marginTop: 6,
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 999,
    height: 46,
  },
  googleBtnDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  googleBtnLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  googleBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    paddingBottom: 6,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '500',
  },
  footerLink: {
    color: '#F26500',
    fontSize: 12,
    fontWeight: '800',
  },
  disabledBtn: {
    opacity: 0.65,
  },
  btnPressed: {
    transform: [{ scale: 0.97 }],
  },
});
