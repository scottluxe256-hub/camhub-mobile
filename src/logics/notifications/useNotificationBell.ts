import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import type { Database } from '../../types/database';

type BorrowRequestRow = Database['public']['Tables']['borrow_requests']['Row'];
type CameraNameObj = Pick<Database['public']['Tables']['cameras']['Row'], 'nama_barang'>;

type ReminderQueryRow = Pick<
  BorrowRequestRow,
  | 'id'
  | 'tanggal_pinjam'
  | 'jam_mulai'
  | 'jam_selesai'
  | 'notif_10m_sent'
  | 'notif_expired_sent'
  | 'notif_final_warning_sent'
  | 'created_at'
> & {
  cameras: CameraNameObj | CameraNameObj[] | null;
};

export interface TimeReminderItem {
  key: string;
  title: string;
  message: string;
  timeLabel: string;
  severity: 'soon' | 'expired' | 'overdue';
}

const BULAN_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function formatShortDateId(tanggalPinjam: string): string {
  const parts = tanggalPinjam.split('-');
  if (parts.length !== 3) return tanggalPinjam;
  const day = parts[2].padStart(2, '0');
  const monthIdx = Number(parts[1]) - 1;
  const monthName = BULAN_ID[monthIdx] ?? parts[1];
  return `${day} ${monthName}`;
}

interface UseNotificationBellParams {
  userId: string | null;
  userEmail: string | null;
  onRequireAuth?: () => void;
  onBeforeOpen?: () => void;
  onNotificationClick?: () => void;
}

export function useNotificationBell({
  userId,
  userEmail,
  onRequireAuth,
  onBeforeOpen,
  onNotificationClick,
}: UseNotificationBellParams) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<TimeReminderItem[]>([]);
  const [readKeys, setReadKeys] = useState<Set<string>>(new Set());
  const [loadingNotif, setLoadingNotif] = useState(false);

  const storageKey = userId ? `camhub_read_notifs_${userId}` : null;

  const fetchTimeReminders = useCallback(async (uid: string) => {
    setLoadingNotif(true);
    try {
      const { data, error } = await supabase
        .from('borrow_requests')
        .select(`
          id,
          tanggal_pinjam,
          jam_mulai,
          jam_selesai,
          notif_10m_sent,
          notif_expired_sent,
          notif_final_warning_sent,
          created_at,
          cameras (
            nama_barang
          )
        `)
        .eq('user_id', uid)
        .eq('status_request', 'Approved')
        .order('created_at', { ascending: false });

      if (error || !data) return;

      const mapped: TimeReminderItem[] = [];
      const rows = data as unknown as ReminderQueryRow[];

      rows.forEach((row) => {
        const camObj = Array.isArray(row.cameras) ? row.cameras[0] : row.cameras;
        const camName = camObj?.nama_barang || 'Unit Lab';
        const dateShort = formatShortDateId(row.tanggal_pinjam);
        const startFormatted = row.jam_mulai.slice(0, 5);
        const endFormatted = row.jam_selesai.slice(0, 5);
        const timeRange = `${startFormatted}–${endFormatted} WIB`;

        if (row.notif_final_warning_sent) {
          mapped.push({
            key: `${row.id}:final_warning`,
            title: 'Peringatan Keterlambatan (+10 Menit)',
            message: `Batas toleransi ${camName} telah lewat. Segera kembalikan ke lab untuk menghindari denda.`,
            timeLabel: `${dateShort} • ${timeRange}`,
            severity: 'overdue',
          });
        }

        if (row.notif_expired_sent) {
          mapped.push({
            key: `${row.id}:expired`,
            title: 'Waktu Peminjaman Habis',
            message: `Durasi pinjam ${camName} berakhir pukul ${endFormatted} WIB. Harap segera dikembalikan ke lab.`,
            timeLabel: `${dateShort} • ${timeRange}`,
            severity: 'expired',
          });
        }

        if (row.notif_10m_sent) {
          mapped.push({
            key: `${row.id}:10m`,
            title: 'Sisa Waktu 10 Menit',
            message: `Peminjaman ${camName} akan berakhir pada ${endFormatted} WIB. Bersiap kembali ke studio lab.`,
            timeLabel: `${dateShort} • ${timeRange}`,
            severity: 'soon',
          });
        }
      });

      setNotifications(mapped);
    } finally {
      setLoadingNotif(false);
    }
  }, []);

  useEffect(() => {
    if (!userId || !storageKey) {
      setReadKeys(new Set());
      setNotifications([]);
      setIsNotifOpen(false);
      return;
    }

    let isMounted = true;

    AsyncStorage.getItem(storageKey)
      .then((saved) => {
        if (!isMounted) return;
        if (saved) {
          const parsed = JSON.parse(saved) as string[];
          setReadKeys(new Set(parsed));
        } else {
          setReadKeys(new Set());
        }
      })
      .catch(() => {
        if (isMounted) setReadKeys(new Set());
      });

    fetchTimeReminders(userId);

    const channel = supabase
      .channel(`notif_bell_${userId}_${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'borrow_requests',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          fetchTimeReminders(userId);
        }
      )
      .subscribe();

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        fetchTimeReminders(userId);
      }
    });

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
      appStateSub.remove();
    };
  }, [userId, storageKey, fetchTimeReminders]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readKeys.has(n.key)).length,
    [notifications, readKeys]
  );

  const persistReadKeys = useCallback(
    async (updatedSet: Set<string>) => {
      setReadKeys(updatedSet);
      if (!storageKey) return;
      try {
        await AsyncStorage.setItem(
          storageKey,
          JSON.stringify(Array.from(updatedSet))
        );
      } catch {
        // Abaikan jika penyimpanan penuh
      }
    },
    [storageKey]
  );

  const handleMarkAllAsRead = useCallback(() => {
    if (unreadCount === 0) return;
    Haptics.selectionAsync().catch(() => {});
    const nextSet = new Set(readKeys);
    notifications.forEach((n) => nextSet.add(n.key));
    persistReadKeys(nextSet);
  }, [unreadCount, readKeys, notifications, persistReadKeys]);

  const handleItemClick = useCallback(
    (item: TimeReminderItem) => {
      Haptics.selectionAsync().catch(() => {});
      if (!readKeys.has(item.key)) {
        const nextSet = new Set(readKeys);
        nextSet.add(item.key);
        persistReadKeys(nextSet);
      }
      setIsNotifOpen(false);
      onNotificationClick?.();
    },
    [readKeys, persistReadKeys, onNotificationClick]
  );

  const handleBellClick = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!userEmail || !userId) {
      onRequireAuth?.();
      return;
    }
    onBeforeOpen?.();
    setIsNotifOpen((prev) => {
      const next = !prev;
      if (next) fetchTimeReminders(userId);
      return next;
    });
  }, [userEmail, userId, onRequireAuth, onBeforeOpen, fetchTimeReminders]);

  const closeDropdown = useCallback(() => {
    setIsNotifOpen(false);
  }, []);

  return {
    isNotifOpen,
    notifications,
    readKeys,
    unreadCount,
    loadingNotif,
    handleBellClick,
    handleMarkAllAsRead,
    handleItemClick,
    closeDropdown,
  };
}
