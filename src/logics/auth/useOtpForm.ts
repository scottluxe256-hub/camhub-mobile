import { useEffect, useRef, useState } from 'react';
import type {
  NativeSyntheticEvent,
  TextInput,
  TextInputKeyPressEventData,
} from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';
import * as Haptics from 'expo-haptics';
import { createEphemeralSupabaseClient, supabase } from '../../lib/supabase';
import { CustomSwal, Toast } from '../../lib/CustomSwal';
import { getAuthErrorMessage, type AuthView } from './auth.config';

interface UseOtpFormParams {
  email: string;
  onSwitchView: (view: AuthView) => void;
  onVerified: (client: SupabaseClient) => void;
}

export function useOtpForm({
  email,
  onSwitchView,
  onVerified,
}: UseOtpFormParams) {
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [isSendingInitial, setIsSendingInitial] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const hasSentInitialRef = useRef(false);

  // Kirim OTP otomatis begitu masuk ke tampilan OTP
  useEffect(() => {
    if (!email) {
      onSwitchView('login');
      return;
    }
    if (hasSentInitialRef.current) return;
    hasSentInitialRef.current = true;

    const sendInitialOtp = async () => {
      setIsSendingInitial(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;

        setCooldown(60);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Toast.fire({
          icon: 'success',
          title: 'Kode OTP 6 digit terkirim ke email!',
        });
      } catch (err) {
        const rawMsg = getAuthErrorMessage(
          err,
          'Gagal mengirim kode OTP ke email.'
        );
        const lower = rawMsg.toLowerCase();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        CustomSwal.fire({
          icon: 'error',
          title: 'Gagal Mengirim OTP',
          text:
            lower.includes('rate limit') || lower.includes('too many')
              ? 'Terlalu banyak permintaan. Tunggu 60 detik lalu tekan kirim ulang.'
              : lower.includes('sending recovery email')
                ? 'Server email Supabase gagal mengirim OTP (kuota email 2x/jam tercapai atau SMTP bermasalah). Coba lagi beberapa saat lagi.'
                : rawMsg,
        });
        setCooldown(0);
      } finally {
        setIsSendingInitial(false);
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 120);
      }
    };

    sendInitialOtp();
  }, [email, onSwitchView]);

  useEffect(() => {
    if (isSendingInitial || cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isSendingInitial, cooldown]);

  // Menangani input 1 digit maupun paste / autofill 6 digit sekaligus
  const handleOtpChange = (index: number, value: string) => {
    const digitsOnly = value.replace(/\D/g, '');

    if (digitsOnly.length > 1) {
      const sliced = digitsOnly.slice(0, 6);
      const next = ['', '', '', '', '', ''];
      sliced.split('').forEach((char, idx) => {
        next[idx] = char;
      });
      setOtp(next);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const focusIndex = Math.min(sliced.length, 5);
      inputRefs.current[focusIndex]?.focus();
      return;
    }

    const digit = digitsOnly.slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (
    index: number,
    e: NativeSyntheticEvent<TextInputKeyPressEventData>
  ) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const next = [...otp];
      next[index - 1] = '';
      setOtp(next);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || isResending || isSendingInitial || !email) return;

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;

      setOtp(['', '', '', '', '', '']);
      setCooldown(60);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      inputRefs.current[0]?.focus();
      Toast.fire({
        icon: 'success',
        title: 'Kode OTP baru telah dikirim!',
      });
    } catch (err) {
      const rawMsg = getAuthErrorMessage(err, 'Gagal mengirim ulang kode OTP');
      const lower = rawMsg.toLowerCase();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Toast.fire({
        icon: 'error',
        title: lower.includes('sending recovery email')
          ? 'Kuota email Supabase tercapai atau SMTP bermasalah.'
          : rawMsg,
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');

    if (!email) {
      onSwitchView('login');
      return;
    }

    if (otpCode.length !== 6) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Toast.fire({
        icon: 'warning',
        title: 'Masukkan 6 digit kode OTP terlebih dahulu',
      });
      return;
    }

    setIsVerifying(true);
    try {
      // Client terisolasi di RAM agar sesi utama tidak otomatis masuk sebelum sandi baru disimpan
      const ephemeralClient = createEphemeralSupabaseClient();

      const { data, error } = await ephemeralClient.auth.verifyOtp({
        email,
        token: otpCode,
        type: 'recovery',
      });
      if (error) throw error;
      if (!data.session) throw new Error('Sesi pemulihan tidak ditemukan.');

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.fire({
        icon: 'success',
        title: 'OTP valid! Silakan buat sandi baru.',
      });
      onVerified(ephemeralClient);
    } catch (err) {
      const rawMsg = getAuthErrorMessage(
        err,
        'Terjadi kesalahan saat memverifikasi kode.'
      );
      const lower = rawMsg.toLowerCase();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      CustomSwal.fire({
        icon: 'error',
        title: 'Kode OTP Tidak Valid',
        text:
          lower.includes('expired') ||
          lower.includes('invalid') ||
          lower.includes('token')
            ? 'Kode OTP salah atau sudah kedaluwarsa. Periksa kembali atau kirim ulang kode.'
            : rawMsg,
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return {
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
  };
}
