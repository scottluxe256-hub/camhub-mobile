import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import { CustomSwal } from '../../lib/CustomSwal';
import { uploadToCloudinary } from '../../lib/cloudinary';
import type { Database } from '../../types/database';
import { getAuthErrorMessage } from './auth.config';

type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];

interface UseOnboardingModalParams {
  userId: string;
  onComplete: () => void;
}

export function useOnboardingModal({
  userId,
  onComplete,
}: UseOnboardingModalParams) {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 States (Data Akademik)
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [kelas, setKelas] = useState('');

  // Step 2 States (Preview Foto Lokal)
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const handleNext = () => {
    if (!nama.trim() || !nis.trim() || !kelas.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      CustomSwal.fire({
        icon: 'warning',
        title: 'Data Belum Lengkap',
        text: 'Harap isi Nama, NIS, dan Kelas dulu ya, Bro!',
      });
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(2);
  };

  const handlePickImage = async () => {
    if (isLoading) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      CustomSwal.fire({
        icon: 'warning',
        title: 'Izin Galeri Diperlukan',
        text: 'Aktifkan izin akses galeri agar bisa memilih foto profil.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleFinalize = async (skipPhoto: boolean = false) => {
    setIsLoading(true);
    setUploadProgress(skipPhoto ? null : 0);

    try {
      let finalPhotoUrl: string | null = null;
      let publicId: string | null = null;

      if (!skipPhoto && photoUri) {
        const uploadResult = await uploadToCloudinary(
          photoUri,
          'avatar',
          (percent) => setUploadProgress(percent)
        );

        finalPhotoUrl = uploadResult.imageUrl;
        publicId = uploadResult.publicId;
      }

      const newProfile: ProfileInsert = {
        id: userId,
        nama_lengkap: nama.trim(),
        nis: nis.trim(),
        kelas: kelas.trim(),
        role: 'siswa',
        foto_url: finalPhotoUrl,
        foto_public_id: publicId,
      };

      const savePromise = supabase
        .from('profiles')
        .upsert(newProfile, { onConflict: 'id' })
        .select()
        .single();

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error('Koneksi ke database Supabase timeout (15 detik). Coba lagi.'));
        }, 15000);
      });

      const { error } = await Promise.race([savePromise, timeoutPromise]);

      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await CustomSwal.fire({
        icon: 'success',
        title: 'Profil Berhasil Dibuat!',
        text: 'Selamat datang di CamHub, akunmu sudah siap digunakan.',
        confirmButtonText: 'Mulai Jelajah',
      });

      onComplete();
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      CustomSwal.fire({
        icon: 'error',
        title: 'Gagal Menyimpan',
        text: getAuthErrorMessage(
          error,
          'Terjadi kesalahan saat menyimpan data profil.'
        ),
        confirmButtonText: 'Coba Lagi',
      });
    } finally {
      setIsLoading(false);
      setUploadProgress(null);
    }
  };

  return {
    step,
    nama,
    setNama,
    nis,
    setNis,
    kelas,
    setKelas,
    photoUri,
    uploadProgress,
    isLoading,
    handleNext,
    handlePickImage,
    handleFinalize,
  };
}
