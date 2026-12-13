import { useCallback, useState } from 'react';
import { NativeModules, TurboModuleRegistry } from 'react-native';
import { supabase } from '../../lib/supabase';
import { CustomSwal, Toast } from '../../lib/CustomSwal';
import { getAuthErrorMessage } from './auth.config';

const webClientId =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ??
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
  '';

let isGoogleConfigured = false;

function getNativeGoogleSignin() {
  try {
    const hasNativeModule = Boolean(
      TurboModuleRegistry.get('RNGoogleSignin') || NativeModules.RNGoogleSignin
    );
    if (!hasNativeModule) return null;

    const mod = require('@react-native-google-signin/google-signin');
    return mod.GoogleSignin;
  } catch {
    return null;
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function extractEmailFromGoogleJwt(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { email?: string };
    return payload.email ? payload.email.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

interface UseGoogleIdAuthParams {
  mode?: 'login' | 'register';
  onSuccess?: () => void;
  errorTitle?: string;
}

export function useGoogleIdAuth({
  mode = 'login',
  onSuccess,
  errorTitle = 'Gagal Masuk dengan Google',
}: UseGoogleIdAuthParams) {
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = useCallback(async () => {
    if (googleLoading) return;

    if (!webClientId) {
      CustomSwal.fire({
        icon: 'warning',
        title: 'Konfigurasi Google Belum Lengkap',
        text: 'Tambahkan EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID pada .env terlebih dahulu.',
      });
      return;
    }

    const GoogleSignin = getNativeGoogleSignin();
    if (!GoogleSignin) {
      CustomSwal.fire({
        icon: 'info',
        title: 'Mode Pratinjau Expo Go',
        text: 'Login Google Native aktif penuh setelah APK Dev Client di-build. Untuk pengujian di Expo Go saat ini, silakan gunakan jalur Email & Kata Sandi.',
      });
      return;
    }

    setGoogleLoading(true);
    try {
      if (!isGoogleConfigured) {
        GoogleSignin.configure({
          webClientId,
          offlineAccess: false,
        });
        isGoogleConfigured = true;
      }

      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      // Bersihkan sesi akun Google lokal sebelumnya agar pemilih akun selalu responsif
      try {
        await GoogleSignin.signOut();
      } catch {
        // Abaikan jika belum ada sesi Google lokal
      }

      const signInResponse = await withTimeout(
        GoogleSignin.signIn(),
        25000,
        'Waktu memilih akun Google habis (timeout).'
      );

      if (signInResponse?.type === 'cancelled') {
        setGoogleLoading(false);
        return;
      }

      const idToken: string | null =
        signInResponse?.data?.idToken ?? signInResponse?.idToken ?? null;

      if (!idToken) {
        throw new Error('Token kredensial Google tidak ditemukan.');
      }

      // 1. Cek apakah email ini sebenarnya terdaftar lewat jalur Email Manual
      const googleEmail = extractEmailFromGoogleJwt(idToken);
      if (googleEmail) {
        const { data: providerStatus } = await supabase.rpc('check_auth_provider', {
          p_email: googleEmail,
        });

        if (providerStatus === 'email') {
          CustomSwal.fire({
            icon: 'error',
            title: 'Akun Tidak Ditemukan',
            text:
              mode === 'register'
                ? 'Email ini sudah terdaftar menggunakan kata sandi manual. Silakan masuk lewat form Email.'
                : 'Akun tidak ditemukan pada jalur Google. Akun ini terdaftar menggunakan email & kata sandi manual.',
          });
          return;
        }
      }

      // 2. Tukar ID Token Google dengan sesi Supabase
      const { data, error } = await withTimeout(
        supabase.auth.signInWithIdToken({
          provider: 'google',
          token: idToken,
        }),
        20000,
        'Koneksi ke server autentikasi timeout. Periksa jaringan internetmu.'
      );

      if (error) throw error;

      // 3. Pengaman cadangan jika identitas email terdeteksi
      const hasEmailProvider = data.user?.identities?.some(
        (id) => id.provider === 'email'
      );
      if (hasEmailProvider) {
        await supabase.auth.signOut();
        CustomSwal.fire({
          icon: 'error',
          title: 'Akun Tidak Ditemukan',
          text: 'Akun tidak ditemukan pada jalur Google. Silakan masuk menggunakan email & kata sandi manual.',
        });
        return;
      }

      onSuccess?.();
      Toast.fire({
        icon: 'success',
        title: 'Berhasil masuk ke CamHub!',
      });
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';

      if (code === 'SIGN_IN_CANCELLED' || code === '12501') {
        return;
      }

      CustomSwal.fire({
        icon: 'error',
        title: errorTitle,
        text: getAuthErrorMessage(err, 'Gagal menghubungkan akun Google.'),
      });
    } finally {
      setGoogleLoading(false);
    }
  }, [googleLoading, mode, onSuccess, errorTitle]);

  return {
    googleLoading,
    handleGoogleSignIn,
  };
}
