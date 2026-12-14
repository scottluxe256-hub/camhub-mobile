import { useState } from 'react';
import { Keyboard } from 'react-native';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import { CustomSwal, Toast } from '../../lib/CustomSwal';

export type FeedbackCategory = 'request' | 'fasilitas' | 'layanan';

export interface FeedbackCategoryOption {
  id: FeedbackCategory;
  label: string;
}

export const FEEDBACK_CATEGORIES: FeedbackCategoryOption[] = [
  { id: 'request', label: 'Usulan Alat Baru' },
  { id: 'fasilitas', label: 'Lapor Kerusakan Fisik' },
  { id: 'layanan', label: 'Saran Pelayanan Lab' },
];

export function useFeedbackForm(
  userId: string | null,
  onRequireAuth: () => void
) {
  const [feedbackCategory, setFeedbackCategory] =
    useState<FeedbackCategory>('request');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitFeedback = async () => {
    Keyboard.dismiss();

    if (!userId) {
      onRequireAuth();
      return;
    }

    const trimmed = feedbackText.trim();
    if (!trimmed) {
      Toast.fire({
        icon: 'warning',
        title: 'Tulis aspirasi atau saranmu terlebih dahulu.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const finalMessage = `[Kategori: ${feedbackCategory.toUpperCase()}] - ${trimmed}`;

      const { error } = await supabase.from('feedbacks').insert({
        user_id: userId,
        pesan: finalMessage,
      });

      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );

      setFeedbackText('');

      CustomSwal.fire({
        icon: 'success',
        title: 'Aspirasi Terkirim! 🎉',
        text: 'Keren! Ide dan masukanmu sudah masuk ke sistem dan siap dievaluasi operator lab.',
        confirmButtonText: 'Mantap',
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mengirim aspirasi.';
      CustomSwal.fire({
        icon: 'error',
        title: 'Gagal Mengirim',
        text: message,
        confirmButtonText: 'Coba Lagi',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    feedbackCategory,
    setFeedbackCategory,
    feedbackText,
    setFeedbackText,
    isSubmitting,
    handleSubmitFeedback,
  };
}
