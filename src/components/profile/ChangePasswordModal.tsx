import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Check, Lock, RotateCw, ShieldCheck, X } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { CustomSwal, Toast } from '../../lib/CustomSwal';

const logoWebp = require('../../../assets/images/logo.webp');

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  isDark?: boolean;
}

export default function ChangePasswordModal({
  isOpen,
  onClose,
  email,
  isDark = true,
}: ChangePasswordModalProps) {
  const [step, setStep] = useState<'otp' | 'reset'>('otp');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const confirmRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep('otp');
    setOtp(['', '', '', '', '', '']);
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setCooldown(60);

    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || step !== 'otp' || cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step, cooldown]);

  const handleOtpChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      const next = ['', '', '', '', '', ''];
      digits
        .slice(0, 6)
        .split('')
        .forEach((char, i) => {
          next[i] = char;
        });
      setOtp(next);
      inputRefs.current[Math.min(digits.length, 5)]?.focus();
      return;
    }

    const next = [...otp];
    next[index] = digits;
    setOtp(next);
    if (digits && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isResending || !email) return;

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;

      setOtp(['', '', '', '', '', '']);
      setCooldown(60);
      inputRefs.current[0]?.focus();
      Toast.fire({
        icon: 'success',
        title: 'Kode OTP baru telah dikirim!',
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Gagal mengirim ulang kode OTP';
      Toast.fire({
        icon: 'error',
        title: msg,
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Toast.fire({
        icon: 'warning',
        title: 'Masukkan 6 digit kode OTP terlebih dahulu',
      });
      return;
    }

    setIsVerifying(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: 'recovery',
      });
      if (error) throw error;

      Toast.fire({
        icon: 'success',
        title: 'OTP valid! Silakan buat sandi baru.',
      });
      setStep('reset');
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : '';
      const lower = raw.toLowerCase();
      CustomSwal.fire({
        icon: 'error',
        title: 'Kode OTP Tidak Valid',
        text:
          lower.includes('expired') ||
          lower.includes('invalid') ||
          lower.includes('token')
            ? 'Kode OTP salah atau sudah kedaluwarsa. Periksa kembali atau kirim ulang kode.'
            : raw || 'Terjadi kesalahan saat memverifikasi kode.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSavePassword = async () => {
    if (newPassword.length < 6) {
      Toast.fire({
        icon: 'warning',
        title: 'Kata sandi baru minimal 6 karakter',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Toast.fire({
        icon: 'error',
        title: 'Konfirmasi kata sandi tidak cocok',
      });
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;

      Toast.fire({
        icon: 'success',
        title: 'Kata sandi berhasil diperbarui!',
      });
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat memperbarui sandi.';
      CustomSwal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan Sandi',
        text: msg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isVerifying && !isSaving) onClose();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (!isVerifying && !isSaving) onClose();
          }}
        />

        <View
          style={[
            styles.card,
            isDark ? styles.cardDark : styles.cardLight,
          ]}
        >
          {/* HEADER */}
          <View
            style={[
              styles.header,
              isDark ? styles.headerDark : styles.headerLight,
            ]}
          >
            <Text
              style={[
                styles.headerTitle,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            >
              {step === 'otp' ? 'Verifikasi ' : 'Reset '}
              <Text style={{ color: isDark ? '#FB923C' : '#EA580C' }}>
                {step === 'otp' ? 'Kode OTP' : 'Kata Sandi'}
              </Text>
            </Text>

            <Pressable
              onPress={onClose}
              disabled={isVerifying || isSaving}
              hitSlop={8}
              style={[
                styles.closeBtn,
                isDark ? styles.closeBtnDark : styles.closeBtnLight,
              ]}
            >
              <X size={15} color={isDark ? '#D6D3D1' : '#57534E'} />
            </Pressable>
          </View>

          <View style={styles.body}>
            <View
              style={[
                styles.logoBadge,
                isDark ? styles.logoBadgeDark : styles.logoBadgeLight,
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

            {step === 'otp' ? (
              <>
                <Text
                  style={[
                    styles.title,
                    { color: isDark ? '#F5F5F4' : '#1C1917' },
                  ]}
                >
                  Masukkan OTP
                </Text>
                <Text
                  style={[
                    styles.subtitle,
                    { color: isDark ? '#A8A29E' : '#78716C' },
                  ]}
                >
                  Kode 6 digit otomatis dikirim ke{' '}
                  <Text
                    style={{
                      fontWeight: '700',
                      color: isDark ? '#F5F5F4' : '#1C1917',
                    }}
                  >
                    {email}
                  </Text>
                </Text>

                <View style={styles.otpGrid}>
                  {otp.map((digit, idx) => (
                    <TextInput
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      value={digit}
                      editable={!isVerifying}
                      keyboardType="number-pad"
                      maxLength={idx === 0 ? 6 : 1}
                      selectTextOnFocus
                      onChangeText={(val) => handleOtpChange(idx, val)}
                      onKeyPress={({ nativeEvent }) =>
                        handleOtpKeyPress(idx, nativeEvent.key)
                      }
                      style={[
                        styles.otpInput,
                        isDark ? styles.inputDark : styles.inputLight,
                      ]}
                    />
                  ))}
                </View>

                <Pressable
                  onPress={handleResendOtp}
                  disabled={cooldown > 0 || isResending}
                  style={styles.resendBtn}
                >
                  {isResending ? (
                    <ActivityIndicator size="small" color="#F26500" />
                  ) : (
                    <RotateCw
                      size={13}
                      color={
                        cooldown > 0
                          ? '#78716C'
                          : isDark
                            ? '#FB923C'
                            : '#EA580C'
                      }
                    />
                  )}
                  <Text
                    style={[
                      styles.resendText,
                      {
                        color:
                          cooldown > 0
                            ? '#78716C'
                            : isDark
                              ? '#FB923C'
                              : '#EA580C',
                      },
                    ]}
                  >
                    {cooldown > 0
                      ? `Kirim ulang kode dalam ${cooldown}d`
                      : 'Tidak menerima email? Kirim ulang'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleVerifyOtp}
                  disabled={isVerifying || otp.join('').length !== 6}
                  style={({ pressed }) => [
                    styles.submitBtn,
                    (isVerifying || otp.join('').length !== 6) && {
                      opacity: 0.6,
                    },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  {isVerifying ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <ShieldCheck size={15} color="#FFFFFF" />
                      <Text style={styles.submitText}>Verifikasi Kode OTP</Text>
                    </>
                  )}
                </Pressable>
              </>
            ) : (
              <>
                <Text
                  style={[
                    styles.title,
                    { color: isDark ? '#F5F5F4' : '#1C1917' },
                  ]}
                >
                  Buat Sandi Baru
                </Text>
                <Text
                  style={[
                    styles.subtitle,
                    { color: isDark ? '#A8A29E' : '#78716C' },
                  ]}
                >
                  Masukkan kata sandi baru untuk akun Anda.
                </Text>

                <View style={styles.formFields}>
                  <View>
                    <Text style={styles.fieldLabel}>KATA SANDI BARU</Text>
                    <View style={styles.inputRow}>
                      <Lock size={15} color="#A8A29E" style={styles.fieldIcon} />
                      <TextInput
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry={!showPassword}
                        editable={!isSaving}
                        placeholder="Minimal 6 karakter"
                        placeholderTextColor="#78716C"
                        returnKeyType="next"
                        onSubmitEditing={() => confirmRef.current?.focus()}
                        style={[
                          styles.textField,
                          isDark ? styles.inputDark : styles.inputLight,
                        ]}
                      />
                    </View>
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>ULANGI SANDI BARU</Text>
                    <View style={styles.inputRow}>
                      <Lock size={15} color="#A8A29E" style={styles.fieldIcon} />
                      <TextInput
                        ref={confirmRef}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showPassword}
                        editable={!isSaving}
                        placeholder="Ketik ulang sandi"
                        placeholderTextColor="#78716C"
                        returnKeyType="done"
                        onSubmitEditing={handleSavePassword}
                        style={[
                          styles.textField,
                          isDark ? styles.inputDark : styles.inputLight,
                        ]}
                      />
                    </View>
                  </View>

                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.checkRow}
                  >
                    <View
                      style={[
                        styles.checkBox,
                        showPassword && styles.checkBoxActive,
                      ]}
                    >
                      {showPassword && (
                        <Check size={11} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.checkLabel,
                        { color: isDark ? '#D6D3D1' : '#57534E' },
                      ]}
                    >
                      Tampilkan sandi
                    </Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleSavePassword}
                  disabled={isSaving}
                  style={({ pressed }) => [
                    styles.submitBtn,
                    isSaving && { opacity: 0.6 },
                    pressed && { transform: [{ scale: 0.97 }] },
                  ]}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Check size={15} color="#FFFFFF" />
                      <Text style={styles.submitText}>Simpan Kata Sandi</Text>
                    </>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 356,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardDark: {
    backgroundColor: '#12100F',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  headerDark: {
    backgroundColor: '#181513',
    borderBottomColor: 'rgba(255, 255, 255, 0.10)',
  },
  headerLight: {
    backgroundColor: '#FAFAF9',
    borderBottomColor: '#F5F5F4',
  },
  headerTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  closeBtnLight: {
    backgroundColor: '#E7E5E4',
  },
  body: {
    padding: 20,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    padding: 8,
    alignSelf: 'center',
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderColor: 'rgba(242, 101, 0, 0.30)',
  },
  logoBadgeLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 11.5,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 18,
  },
  otpGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 7,
  },
  otpInput: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
  },
  inputDark: {
    backgroundColor: '#1A1614',
    borderColor: 'rgba(255, 255, 255, 0.15)',
    color: '#F5F5F4',
  },
  inputLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
    color: '#1C1917',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    marginBottom: 18,
  },
  resendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  formFields: {
    gap: 12,
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#A8A29E',
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  fieldIcon: {
    position: 'absolute',
    left: 13,
    zIndex: 1,
  },
  textField: {
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    paddingLeft: 38,
    paddingRight: 14,
    fontSize: 12.5,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  checkBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#78716C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: '#EA580C',
    borderColor: '#EA580C',
  },
  checkLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  submitBtn: {
    height: 44,
    borderRadius: 999,
    backgroundColor: '#EA580C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
});
