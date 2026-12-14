import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import { CustomSwal, Toast } from '../../lib/CustomSwal';

interface UseProfileActionsParams {
  userId: string | null;
  userEmail: string | null;
  currentName: string;
  oldPublicId?: string | null;
  onRefreshProfile?: () => Promise<void>;
  onSignOut: () => Promise<void> | void;
}

function uploadImageToCloudinary(
  cloudName: string,
  uploadPreset: string,
  fileUri: string,
  mimeType: string,
  fileName: string
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      type: mimeType,
      name: fileName,
    } as unknown as Blob);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', 'camhub_profiles');

    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
    );

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          resolve({
            secure_url: res.secure_url,
            public_id: res.public_id,
          });
        } else {
          reject(
            new Error(
              res?.error?.message || `Gagal upload foto (HTTP ${xhr.status})`
            )
          );
        }
      } catch {
        reject(new Error('Respons server Cloudinary tidak valid.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Koneksi terputus saat mengunggah foto.'));
    };

    xhr.send(formData);
  });
}

export function useProfileActions({
  userId,
  userEmail,
  currentName,
  oldPublicId,
  onRefreshProfile,
  onSignOut,
}: UseProfileActionsParams) {
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSendingResetOtp, setIsSendingResetOtp] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const handlePickAndUploadAvatar = async () => {
    if (!userId || isUploadingPhoto) return;

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Toast.fire({
        icon: 'warning',
        title: 'Izinkan akses galeri untuk mengganti foto profil.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.88,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setIsUploadingPhoto(true);

    try {
      const cloudName = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        throw new Error('Konfigurasi Cloudinary belum ditemukan di .env');
      }

      const uploadJson = await uploadImageToCloudinary(
        cloudName,
        uploadPreset,
        asset.uri,
        asset.mimeType || 'image/jpeg',
        `avatar_${userId}_${Date.now()}.jpg`
      );

      const { error: updateErr } = await supabase
        .from('profiles')
        .update({
          foto_url: uploadJson.secure_url,
          foto_public_id: uploadJson.public_id,
        })
        .eq('id', userId);

      if (updateErr) throw updateErr;

      // Hapus foto lama di server jika endpoint web tersedia
      const webApiUrl = process.env.EXPO_PUBLIC_WEB_API_URL;
      if (oldPublicId && webApiUrl) {
        fetch(`${webApiUrl.replace(/\/$/, '')}/api/delete-image`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ public_id: oldPublicId }),
        }).catch(() => {});
      }

      await onRefreshProfile?.();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      Toast.fire({
        icon: 'success',
        title: 'Foto profil diperbarui!',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Gagal mengganti foto profil.';
      CustomSwal.fire({
        icon: 'error',
        title: 'Gagal Ganti Foto',
        text: message,
      });
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSaveName = async (draftName: string): Promise<boolean> => {
    const trimmed = draftName.trim();
    if (!trimmed || trimmed === currentName || !userId) return false;

    setIsSavingName(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ nama_lengkap: trimmed })
        .eq('id', userId);

      if (error) throw error;

      await onRefreshProfile?.();
      Toast.fire({
        icon: 'success',
        title: 'Nama berhasil diubah!',
      });
      return true;
    } catch {
      Toast.fire({
        icon: 'error',
        title: 'Gagal mengubah nama',
      });
      return false;
    } finally {
      setIsSavingName(false);
    }
  };

  const handleSendPasswordResetOtp = async (): Promise<boolean> => {
    if (!userEmail || isSendingResetOtp) return false;

    setIsSendingResetOtp(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(userEmail);
      if (error) throw error;

      Toast.fire({
        icon: 'success',
        title: 'Kode OTP 6 digit terkirim ke email!',
      });
      return true;
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : '';
      const lower = raw.toLowerCase();
      CustomSwal.fire({
        icon: 'error',
        title: 'Gagal Mengirim OTP',
        text: lower.includes('rate limit')
          ? 'Terlalu banyak permintaan. Tunggu 60 detik lalu coba lagi.'
          : raw || 'Gagal mengirim kode OTP ke email.',
      });
      return false;
    } finally {
      setIsSendingResetOtp(false);
    }
  };

  const handleConfirmLogout = () => {
    CustomSwal.fire({
      title: 'Keluar dari CamHub?',
      text: 'Anda harus masuk kembali untuk meminjam alat.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (result.isConfirmed) {
        await onSignOut();
        Toast.fire({
          icon: 'success',
          title: 'Berhasil keluar',
        });
      }
    });
  };

  const handleConfirmDeleteAccount = () => {
    if (!userId || isDeletingAccount) return;

    CustomSwal.fire({
      title: 'Hapus Akun Permanen?',
      text: 'Seluruh data profil dan riwayat peminjaman akan dihapus permanen dan tidak bisa dikembalikan.',
      icon: 'error',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus Akun',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      setIsDeletingAccount(true);
      try {
        const { error: rpcErr } = await supabase.rpc('delete_own_account');
        if (rpcErr) {
          await supabase.from('profiles').delete().eq('id', userId);
        }

        const webApiUrl = process.env.EXPO_PUBLIC_WEB_API_URL;
        if (oldPublicId && webApiUrl) {
          fetch(`${webApiUrl.replace(/\/$/, '')}/api/delete-image`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ public_id: oldPublicId }),
          }).catch(() => {});
        }

        await onSignOut();
        Toast.fire({
          icon: 'success',
          title: 'Akun berhasil dihapus',
        });
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Gagal menghapus akun.';
        CustomSwal.fire({
          icon: 'error',
          title: 'Gagal Hapus Akun',
          text: msg,
        });
      } finally {
        setIsDeletingAccount(false);
      }
    });
  };

  return {
    isUploadingPhoto,
    isSavingName,
    isSendingResetOtp,
    isDeletingAccount,
    handlePickAndUploadAvatar,
    handleSaveName,
    handleSendPasswordResetOtp,
    handleConfirmLogout,
    handleConfirmDeleteAccount,
  };
}
