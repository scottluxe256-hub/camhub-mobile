import { useRef, useState } from 'react';
import type { TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import { Toast } from '../../lib/CustomSwal';
import { getAuthErrorMessage, isValidEmail } from './auth.config';

interface UseLoginFormParams {
  onSuccess?: () => void;
  onGoToOtp: (email: string) => void;
}

export function useLoginForm({ onSuccess, onGoToOtp }: UseLoginFormParams) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [emailCallbackError, setEmailCallbackError] = useState('');
  const [shakeEmail, setShakeEmail] = useState(0);

  const emailInputRef = useRef<TextInput>(null);

  const trimmedEmail = email.trim().toLowerCase();
  const isEmailReady = isValidEmail(trimmedEmail);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailCallbackError) setEmailCallbackError('');
    if (errorMsg) setErrorMsg('');
  };

  const triggerEmailShake = (message: string) => {
    setEmailCallbackError(message);
    setShakeEmail((prev) => prev + 1);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    emailInputRef.current?.focus();
  };

  const handleLogin = async () => {
    if (loading) return;

    if (!trimmedEmail || !password) {
      setErrorMsg('Harap masukkan email dan kata sandi terlebih dahulu.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setEmailCallbackError('');

    try {
      // 1. Cek jalur registrasi awal email ini
      const { data: providerStatus } = await supabase.rpc('check_auth_provider', {
        p_email: trimmedEmail,
      });

      if (providerStatus === 'google' || providerStatus === 'none') {
        setErrorMsg('Akun tidak ditemukan.');
        setLoading(false);
        return;
      }

      // 2. Verifikasi kata sandi
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMsg(getAuthErrorMessage(error, 'Kata sandi yang kamu masukkan salah.'));
        setLoading(false);
        return;
      }

      setLoading(false);
      onSuccess?.();
      Toast.fire({
        icon: 'success',
        title: 'Berhasil masuk ke CamHub!',
      });
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err, 'Gagal terhubung ke server.'));
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (loading) return;

    if (!isEmailReady) {
      triggerEmailShake(
        !trimmedEmail
          ? 'Isi alamat email di atas terlebih dahulu sebelum reset sandi!'
          : 'Format email di atas belum valid!'
      );
      return;
    }

    const { data: providerStatus } = await supabase.rpc('check_auth_provider', {
      p_email: trimmedEmail,
    });

    if (providerStatus === 'google' || providerStatus === 'none') {
      triggerEmailShake('Akun tidak ditemukan.');
      return;
    }

    setEmailCallbackError('');
    onGoToOtp(trimmedEmail);
  };

  return {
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
  };
}
