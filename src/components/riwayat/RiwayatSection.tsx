import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  History,
  LogIn,
  XCircle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import type { DataStrukCamHub } from '../../logics/katalog/useBookingModal';
import {
  hasScheduleEnded,
  useBorrowHistory,
} from '../../logics/riwayat/useBorrowHistory';
import StrukModal from '../profile/StrukModal';

interface RiwayatSectionProps {
  onOpenAuth: () => void;
  onGoToBeranda: () => void;
}

export default function RiwayatSection({
  onOpenAuth,
  onGoToBeranda,
}: RiwayatSectionProps) {
  const { user, profile } = useAuth();
  const { isDark } = useTheme();
  const { height: screenHeight } = useWindowDimensions();
  const [activeStruk, setActiveStruk] = useState<DataStrukCamHub | null>(null);

  const {
    borrowHistory,
    isLoadingHistory,
    isRefreshing,
    refreshHistory,
    buildStrukPayload,
  } = useBorrowHistory(user?.id ?? null);

  const fallbackAvatar =
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined) ||
    null;

  // Tinggi maksimal area scroll internal agar pas menampilkan 5 item riwayat
  const internalListMaxHeight = Math.min(448, Math.round(screenHeight * 0.54));

  return (
    <>
      <View style={styles.screenCenterWrap}>
        {/* JUDUL RIWAYAT DI LUAR (TEPAT DI ATAS CARD BESAR) */}
        <View style={styles.outsideHeader}>
          <View>
            <Text
              style={[
                styles.eyebrow,
                { color: isDark ? '#FB923C' : '#EA580C' },
              ]}
            >
              SESI PEMINJAMAN AKTIF
            </Text>
            <Text
              style={[
                styles.heading,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            >
              Riwayat Peminjaman
            </Text>
          </View>

          {user && (
            <Text
              style={[
                styles.countText,
                { color: isDark ? '#34D399' : '#059669' },
              ]}
            >
              {borrowHistory.length} Aktif
            </Text>
          )}
        </View>

        {/* CARD BESAR DI TENGAH LAYAR */}
        <View
          style={[
            styles.bigCard,
            isDark ? styles.bigCardDark : styles.bigCardLight,
          ]}
        >
          {!user ? (
            <View style={styles.stateBox}>
              <View
                style={[
                  styles.iconCircle,
                  isDark ? styles.iconCircleDark : styles.iconCircleLight,
                ]}
              >
                <History size={24} color="#F26500" />
              </View>
              <Text
                style={[
                  styles.emptyTitle,
                  { color: isDark ? '#F5F5F4' : '#1C1917' },
                ]}
              >
                Belum Masuk Akun
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  { color: isDark ? '#A8A29E' : '#57534E' },
                ]}
              >
                Masuk ke akun siswa terlebih dahulu untuk memantau status
                peminjaman dan membuka struk barcode kamu.
              </Text>
              <Pressable
                onPress={onOpenAuth}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: isDark ? '#F26500' : '#EA580C' },
                  pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
                ]}
              >
                <LogIn size={15} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Masuk / Daftar</Text>
              </Pressable>
            </View>
          ) : isLoadingHistory ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="small" color="#F26500" />
              <Text style={styles.loadingText}>Memuat riwayat aktif...</Text>
            </View>
          ) : borrowHistory.length === 0 ? (
            <View style={styles.stateBox}>
              <View
                style={[
                  styles.iconCircle,
                  isDark ? styles.iconCircleDark : styles.iconCircleLight,
                ]}
              >
                <History size={24} color="#F26500" />
              </View>
              <Text
                style={[
                  styles.emptyTitle,
                  { color: isDark ? '#F5F5F4' : '#1C1917' },
                ]}
              >
                Tidak Ada Sesi Aktif
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  { color: isDark ? '#A8A29E' : '#57534E' },
                ]}
              >
                Belum ada peminjaman yang sedang berjalan atau menunggu ACC
                Admin. Pilih peralatan di Beranda untuk mulai meminjam.
              </Text>
              <Pressable
                onPress={onGoToBeranda}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  { backgroundColor: isDark ? '#F26500' : '#EA580C' },
                  pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
                ]}
              >
                <Text style={styles.primaryBtnText}>Lihat Katalog Alat</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* SCROLL INTERNAL (MAKSIMAL 5 ITEM TERLIHAT, SISANYA SCROLL) */}
              <ScrollView
                style={{ maxHeight: internalListMaxHeight }}
                contentContainerStyle={styles.internalListContent}
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
                refreshControl={
                  <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={refreshHistory}
                    tintColor="#F26500"
                    colors={['#F26500']}
                  />
                }
              >
                {borrowHistory.map((item) => {
                  const isPending = item.status_request === 'Pending';
                  const isApproved = item.status_request === 'Approved';
                  const isRejected = item.status_request === 'Rejected';
                  const isOverdue =
                    isApproved &&
                    hasScheduleEnded(item.tanggal_pinjam, item.jam_selesai);

                  const dateLabel = new Date(
                    `${item.tanggal_pinjam}T00:00:00`
                  ).toLocaleDateString('id-ID', {
                    weekday: 'short',
                    day: '2-digit',
                    month: 'short',
                  });

                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRowCard,
                        isDark
                          ? isRejected
                            ? styles.itemRejectedDark
                            : isOverdue
                              ? styles.itemOverdueDark
                              : styles.itemRowDark
                          : isRejected
                            ? styles.itemRejectedLight
                            : isOverdue
                              ? styles.itemOverdueLight
                              : styles.itemRowLight,
                      ]}
                    >
                      <View style={styles.itemMainRow}>
                        {/* Kiri: Nama Barang & Jadwal */}
                        <View style={styles.itemInfoCol}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.itemTitle,
                              { color: isDark ? '#F5F5F4' : '#1C1917' },
                            ]}
                          >
                            {item.camera?.nama_barang || 'Item Tidak Diketahui'}
                          </Text>
                          <Text numberOfLines={1} style={styles.itemDate}>
                            {dateLabel} • {item.jam_mulai.slice(0, 5)} -{' '}
                            {item.jam_selesai.slice(0, 5)} WIB
                          </Text>
                        </View>

                        {/* Kanan: Badge Status + Tombol Struk Seimbang & Transparan */}
                        <View style={styles.itemActionsCol}>
                          <View
                            style={[
                              styles.statusPill,
                              isDark
                                ? styles.pillBorderDark
                                : styles.pillBorderLight,
                            ]}
                          >
                            {isPending ? (
                              <Clock
                                size={10}
                                color={isDark ? '#FCD34D' : '#B45309'}
                              />
                            ) : isOverdue ? (
                              <AlertTriangle
                                size={10}
                                color={isDark ? '#FCA5A5' : '#B91C1C'}
                              />
                            ) : isApproved ? (
                              <CheckCircle2
                                size={10}
                                color={isDark ? '#7DD3FC' : '#1D4ED8'}
                              />
                            ) : (
                              <XCircle
                                size={10}
                                color={isDark ? '#FCA5A5' : '#B91C1C'}
                              />
                            )}
                            <Text
                              style={[
                                styles.statusText,
                                {
                                  color: isPending
                                    ? isDark
                                      ? '#FCD34D'
                                      : '#B45309'
                                    : isOverdue || isRejected
                                      ? isDark
                                        ? '#FCA5A5'
                                        : '#B91C1C'
                                      : isDark
                                        ? '#7DD3FC'
                                        : '#1D4ED8',
                                },
                              ]}
                            >
                              {isOverdue
                                ? 'TERLAMBAT'
                                : isRejected
                                  ? 'DITOLAK'
                                  : item.status_request.toUpperCase()}
                            </Text>
                          </View>

                          {!isRejected && (
                            <Pressable
                              onPress={() => {
                                Haptics.selectionAsync().catch(() => {});
                                setActiveStruk(
                                  buildStrukPayload(
                                    item,
                                    profile,
                                    fallbackAvatar
                                  )
                                );
                              }}
                              hitSlop={4}
                              style={({ pressed }) => [
                                styles.miniStrukBtn,
                                isDark
                                  ? styles.pillBorderDark
                                  : styles.pillBorderLight,
                                pressed && {
                                  transform: [{ scale: 0.96 }],
                                  opacity: 0.8,
                                },
                              ]}
                            >
                              <FileText
                                size={10.5}
                                color={isDark ? '#FB923C' : '#EA580C'}
                              />
                              <Text
                                style={[
                                  styles.miniStrukText,
                                  { color: isDark ? '#F5F5F4' : '#1C1917' },
                                ]}
                              >
                                Struk
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      </View>

                      {/* Catatan Admin jika ditolak / ada catatan */}
                      {(item.catatan_admin || isRejected) && (
                        <View
                          style={[
                            styles.adminNoteBox,
                            isDark
                              ? styles.adminNoteDark
                              : styles.adminNoteLight,
                          ]}
                        >
                          <AlertCircle
                            size={12}
                            color={isDark ? '#FCA5A5' : '#DC2626'}
                          />
                          <Text
                            numberOfLines={2}
                            style={[
                              styles.adminNoteText,
                              { color: isDark ? '#FCA5A5' : '#DC2626' },
                            ]}
                          >
                            {item.catatan_admin ||
                              'Pengajuan ditolak oleh Admin Lab.'}
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </ScrollView>

              {borrowHistory.length > 5 && (
                <View
                  style={[
                    styles.scrollHintBar,
                    isDark ? styles.scrollHintDark : styles.scrollHintLight,
                  ]}
                >
                  <Text style={styles.scrollHintText}>
                    Menampilkan 5 dari {borrowHistory.length} • Geser ke bawah
                    untuk lainnya
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>

      <StrukModal
        visible={Boolean(activeStruk)}
        data={activeStruk}
        onClose={() => setActiveStruk(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screenCenterWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 92,
  },
  outsideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  heading: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginTop: 2,
  },
  countText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  bigCard: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  bigCardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  bigCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  stateBox: {
    paddingHorizontal: 22,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 12,
    color: '#A8A29E',
    fontWeight: '600',
    marginTop: 8,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconCircleDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderColor: 'rgba(242, 101, 0, 0.30)',
  },
  iconCircleLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
    maxWidth: 280,
  },
  primaryBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 22,
    paddingVertical: 11.5,
    borderRadius: 999,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  internalListContent: {
    padding: 12,
    gap: 8,
  },
  itemRowCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 8,
  },
  itemRowDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  itemRowLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  itemRejectedDark: {
    backgroundColor: 'rgba(127, 29, 29, 0.18)',
    borderColor: 'rgba(239, 68, 68, 0.30)',
  },
  itemRejectedLight: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  itemOverdueDark: {
    backgroundColor: 'rgba(154, 52, 18, 0.20)',
    borderColor: 'rgba(249, 115, 22, 0.38)',
  },
  itemOverdueLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
  },
  itemMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemInfoCol: {
    flex: 1,
    gap: 3,
  },
  itemTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  itemDate: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#A8A29E',
  },
  itemActionsCol: {
    alignItems: 'stretch',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  miniStrukBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  pillBorderDark: {
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  pillBorderLight: {
    borderColor: 'rgba(28, 25, 23, 0.20)',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  miniStrukText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  adminNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  adminNoteDark: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.24)',
  },
  adminNoteLight: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  adminNoteText: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '600',
  },
  scrollHintBar: {
    paddingVertical: 7,
    alignItems: 'center',
    borderTopWidth: 1,
  },
  scrollHintDark: {
    backgroundColor: '#120F0E',
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  scrollHintLight: {
    backgroundColor: '#FAFAF9',
    borderTopColor: '#F5F5F4',
  },
  scrollHintText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#A8A29E',
  },
});
