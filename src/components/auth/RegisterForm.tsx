import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import type { AuthView } from '../../logics/auth/auth.config';
import { useRegisterForm } from '../../logics/auth/useRegisterForm';
import { useGoogleIdAuth } from '../../logics/auth/useGoogleIdAuth';
import GoogleColorIcon from './GoogleColorIcon';

const logoWebp = require('../../../assets/images/logo.webp');

interface RegisterFormProps {
  onSwitchView: (view: AuthView) => void;
}

export default function RegisterForm({ onSwitchView }: RegisterFormProps) {
  const {
    email,
    password,
    showPassword,
    setShowPassword,
    loading,
    errorMsg,
    handleEmailChange,
    handlePasswordChange,
    handleRegister,
  } = useRegisterForm({});

  const { googleLoading, handleGoogleSignIn } = useGoogleIdAuth({
    mode: 'register',
    errorTitle: 'Gagal Daftar dengan Google',
  });

  const isBusy = loading || googleLoading;

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Image source={logoWebp} style={styles.logoImg} contentFit="contain" />
      </View>

      <Text style={styles.title}>Pendaftaran</Text>
      <Text style={styles.subtitle}>Gunakan email untuk membuat akun baru.</Text>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      ) : null}

      {/* INPUT EMAIL */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>EMAIL</Text>
        <View style={styles.inputWrapper}>
          <Mail size={16} color="#A8A29E" style={styles.leftIcon} />
          <TextInput
            value={email}
            onChangeText={handleEmailChange}
            editable={!isBusy}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="nama@gmail.com"
            placeholderTextColor="#78716C"
            style={styles.input}
          />
        </View>
      </View>

      {/* INPUT KATA SANDI */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>BUAT KATA SANDI</Text>
        <View style={styles.inputWrapper}>
          <Lock size={16} color="#A8A29E" style={styles.leftIcon} />
          <TextInput
            value={password}
            onChangeText={handlePasswordChange}
            editable={!isBusy}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            placeholder="Minimal 6 karakter"
            placeholderTextColor="#78716C"
            style={[styles.input, { paddingRight: 42 }]}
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
      </View>

      {/* TOMBOL DAFTAR */}
      <Pressable
        onPress={handleRegister}
        disabled={isBusy}
        style={({ pressed }) => [
          styles.primaryBtn,
          isBusy && styles.disabledBtn,
          pressed && !isBusy && styles.btnPressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryBtnText}>Buat Akun Sekarang</Text>
        )}
      </Pressable>

      {/* PEMISAH ATAU */}
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerLabel}>ATAU</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* TOMBOL DAFTAR GOOGLE */}
      <Pressable
        onPress={handleGoogleSignIn}
        disabled={isBusy}
        style={({ pressed }) => [
          styles.googleBtn,
          isBusy && styles.disabledBtn,
          pressed && !isBusy && styles.btnPressed,
        ]}
      >
        {googleLoading ? (
          <ActivityIndicator size="small" color="#FB923C" />
        ) : (
          <GoogleColorIcon size={17} />
        )}
        <Text style={styles.googleBtnText}>
          {googleLoading ? 'Menghubungkan Google...' : 'Daftar dengan Google'}
        </Text>
      </Pressable>

      {/* FOOTER SWITCH KE LOGIN */}
      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Sudah punya akun? </Text>
        <Pressable onPress={() => onSwitchView('login')} disabled={isBusy} hitSlop={8}>
          <Text style={styles.footerLink}>Masuk di sini</Text>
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
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(242, 101, 0, 0.30)',
    padding: 10,
    alignSelf: 'center',
    marginBottom: 14,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: '#F5F5F4',
    fontSize: 25,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: '#A8A29E',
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
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    color: '#A8A29E',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141110',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    height: 48,
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#F5F5F4',
    fontSize: 13,
    fontWeight: '500',
    height: '100%',
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    padding: 4,
  },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: '#F26500',
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F26500',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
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
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  dividerLabel: {
    color: '#78716C',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#141110',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 999,
    height: 46,
  },
  googleBtnText: {
    color: '#E7E5E4',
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
    color: '#A8A29E',
    fontSize: 12,
    fontWeight: '500',
  },
  footerLink: {
    color: '#FB923C',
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
