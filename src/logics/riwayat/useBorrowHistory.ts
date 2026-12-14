import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { DataStrukCamHub } from '../katalog/useBookingModal';

export interface CameraSummary {
  nama_barang: string;
  kode_inventaris: string;
}

export interface BorrowHistoryItem {
  id: string;
  camera_id: string;
  tanggal_pinjam: string;
  jam_mulai: string;
  jam_selesai: string;
  alasan_pinjam: string | null;
  status_request: string;
  catatan_admin: string | null;
  camera: CameraSummary | null;
}

export interface ProfileSnapshot {
  nama_lengkap?: string | null;
  nis?: string | null;
  kelas?: string | null;
  foto_url?: string | null;
}

export function hasScheduleEnded(
  tanggalPinjam: string,
  jamSelesai: string
): boolean {
  const endDateTime = new Date(
    `${tanggalPinjam}T${jamSelesai.slice(0, 5)}:00`
  );
  return Date.now() >= endDateTime.getTime();
}

export function useBorrowHistory(userId: string | null) {
  const [borrowHistory, setBorrowHistory] = useState<BorrowHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filterActiveHistory = useCallback(
    (items: BorrowHistoryItem[]): BorrowHistoryItem[] => {
      return items.filter((item) => {
        if (item.status_request === 'Returned') return false;

        if (
          item.status_request === 'Pending' ||
          item.status_request === 'Rejected'
        ) {
          return !hasScheduleEnded(item.tanggal_pinjam, item.jam_selesai);
        }

        return true;
      });
    },
    []
  );

  const fetchHistory = useCallback(
    async (silent = false) => {
      if (!userId) {
        setBorrowHistory([]);
        return;
      }

      if (!silent) setIsLoadingHistory(true);
      try {
        const { data, error } = await supabase
          .from('borrow_requests')
          .select(
            `
            id,
            camera_id,
            tanggal_pinjam,
            jam_mulai,
            jam_selesai,
            alasan_pinjam,
            status_request,
            catatan_admin,
            cameras (
              nama_barang,
              kode_inventaris
            )
          `
          )
          .eq('user_id', userId)
          .neq('status_request', 'Returned')
          .order('created_at', { ascending: false });

        if (error) throw error;

        const rows = (data ?? []) as Array<{
          id: string;
          camera_id: string;
          tanggal_pinjam: string;
          jam_mulai: string;
          jam_selesai: string;
          alasan_pinjam: string | null;
          status_request: string;
          catatan_admin: string | null;
          cameras: CameraSummary | CameraSummary[] | null;
        }>;

        const formattedData: BorrowHistoryItem[] = rows.map((item) => ({
          id: item.id,
          camera_id: item.camera_id,
          tanggal_pinjam: item.tanggal_pinjam,
          jam_mulai: item.jam_mulai,
          jam_selesai: item.jam_selesai,
          alasan_pinjam: item.alasan_pinjam,
          status_request: item.status_request,
          catatan_admin: item.catatan_admin,
          camera: Array.isArray(item.cameras)
            ? (item.cameras[0] ?? null)
            : item.cameras,
        }));

        setBorrowHistory(filterActiveHistory(formattedData));
      } catch (err) {
        console.error('Gagal mengambil riwayat:', err);
      } finally {
        if (!silent) setIsLoadingHistory(false);
        setIsRefreshing(false);
      }
    },
    [userId, filterActiveHistory]
  );

  const refreshHistory = useCallback(() => {
    setIsRefreshing(true);
    fetchHistory(true);
  }, [fetchHistory]);

  useEffect(() => {
    if (!userId) {
      setBorrowHistory([]);
      return;
    }

    fetchHistory();

    const channel = supabase
      .channel(`mobile_history_${userId}_${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'borrow_requests',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          fetchHistory(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchHistory]);

  // Cek ulang tiap 30 detik agar item expired hilang & status terlambat update otomatis
  useEffect(() => {
    if (!userId) return;
    const timer = setInterval(() => {
      setBorrowHistory((prev) => filterActiveHistory(prev));
    }, 30_000);

    return () => clearInterval(timer);
  }, [userId, filterActiveHistory]);

  const buildStrukPayload = useCallback(
    (
      item: BorrowHistoryItem,
      profile?: ProfileSnapshot | null,
      fallbackAvatar?: string | null
    ): DataStrukCamHub => ({
      id: item.id,
      kodeBooking: item.id.slice(0, 8).toUpperCase(),
      nama_lengkap: profile?.nama_lengkap,
      nis: profile?.nis,
      kelas: profile?.kelas,
      foto_url: profile?.foto_url || fallbackAvatar || null,
      nama_barang: item.camera?.nama_barang || 'Peralatan Lab',
      kode_inventaris: item.camera?.kode_inventaris || '-',
      tanggal_pinjam: item.tanggal_pinjam,
      jam_mulai: item.jam_mulai,
      jam_selesai: item.jam_selesai,
      alasan_pinjam: item.alasan_pinjam,
    }),
    []
  );

  return {
    borrowHistory,
    isLoadingHistory,
    isRefreshing,
    refreshHistory,
    buildStrukPayload,
  };
}
