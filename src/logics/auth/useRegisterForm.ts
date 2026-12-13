import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { CustomSwal } from '../../lib/CustomSwal';
import { getAuthErrorMessage, isValidEmail } from './auth.config';

interface UseRegisterFormParams {
  onSuccess?: () => void;
}

export function useRegisterForm({ onSuccess }: UseRegisterFormParams) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (errorMsg) setErrorMsg('');
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errorMsg) setErrorMsg('');
  };

  const handleRegister = async () => {
    if (loading) return;

    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) {
      setErrorMsg('Format alamat email tidak valid.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const { data: providerStatus } = await supabase.rpc('check_auth_provider', {
        p_email: cleanEmail,
      });

      if (providerStatus === 'google') {
        setErrorMsg(
          'Email ini sudah terdaftar melalui Google. Silakan masuk lewat tombol Google.'
        );
        setLoading(false);
        return;
      }

      if (providerStatus === 'email') {
        setErrorMsg('Email ini sudah terdaftar. Silakan langsung masuk.');
        setLoading(false);
        return;
      }

      const { error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });

      if (authError) throw authError;

      setLoading(false);
      onSuccess?.();

      CustomSwal.fire({
        icon: 'success',
        title: 'Pendaftaran Berhasil!',
        text: 'Akun CamHub kamu sudah aktif dan siap digunakan.',
        timer: 2500,
        showConfirmButton: false,
      });
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err, 'Terjadi kesalahan saat mendaftar.'));
      setLoading(false);
    }
  };

  return {
    email,
    password,
    showPassword,
    setShowPassword,
    loading,
    errorMsg,
    handleEmailChange,
    handlePasswordChange,
    handleRegister,
  };
}
