import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  NativeModules,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { Camera, CheckCircle2, Download, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { CustomSwal, Toast } from '../../lib/CustomSwal';
import { encodeCode128B } from '../../logics/katalog/code128';
import type { DataStrukCamHub } from '../../logics/katalog/useBookingModal';

const templateStrukAvif = require('../../../assets/images/template-struk.avif');

const hasNativeViewShot = Boolean(NativeModules.RNViewShot);

let ViewShotComponent: React.ComponentType<any> | null = null;
if (hasNativeViewShot) {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const viewShotMod = require('react-native-view-shot');
    ViewShotComponent = viewShotMod?.default ?? viewShotMod ?? null;
  } catch {
    ViewShotComponent = null;
  }
}

interface StrukModalProps {
  visible: boolean;
  data: DataStrukCamHub | null;
  onClose: () => void;
}

export default function StrukModal({
  visible,
  data,
  onClose,
}: StrukModalProps) {
  const { isDark } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const viewShotRef = useRef<{ capture?: () => Promise<string> } | null>(null);

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cleanScreenshotMode, setCleanScreenshotMode] = useState(false);

  // Rasio asli template-struk.avif = 1440 x 2880 (1 : 2)
  const W = Math.min(340, Math.max(250, screenWidth - 68));
  const H = W * 2;

  const barcodeModules = useMemo(
    () => (data ? encodeCode128B(data.kodeBooking) : []),
    [data]
  );

  const totalBarcodeUnits = useMemo(
    () => barcodeModules.reduce((acc, m) => acc + m.units, 0),
    [barcodeModules]
  );

  if (!visible || !data) return null;

  const safeNama = data.nama_lengkap?.trim() || 'Siswa CamHub';
  const safeNis = data.nis?.trim() || '-';
  const safeKelas = data.kelas?.trim() || '-';
  const safeAlasan = data.alasan_pinjam?.trim() || '-';

  const dateObj = new Date(`${data.tanggal_pinjam}T00:00:00`);
  const namaHari = dateObj.toLocaleDateString('id-ID', { weekday: 'long' });
  const tanggalFormatted = dateObj.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const durasiFormatted = `${data.jam_mulai.slice(0, 5)} - ${data.jam_selesai.slice(0, 5)} WIB`;
  const unitFormatted = `${data.nama_barang} (${data.kode_inventaris})`;

  // Koordinat presisi sesuai template 1440x2880
  const centerX = W * 0.5;
  const centerY = H * 0.274;
  const radius = W * 0.141;
  const avatarDiameter = radius * 2;

  const textX = W * 0.365;
  const maxTextWidth = W * 0.555;
  const fontSize = Math.max(10, Math.round(W * 0.037));
  const rowBoxHeight = Math.round(fontSize * 1.45);

  const rows = [
    { label: 'Name', value: safeNama, y: H * 0.396 },
    { label: 'Nis', value: safeNis, y: H * 0.456 },
    { label: 'Class', value: safeKelas, y: H * 0.517 },
    { label: 'Unit', value: unitFormatted, y: H * 0.576 },
    { label: 'Day', value: namaHari, y: H * 0.632 },
    { label: 'Date', value: tanggalFormatted, y: H * 0.693 },
    { label: 'Duration', value: durasiFormatted, y: H * 0.752 },
    { label: 'Reason', value: safeAlasan, y: H * 0.811 },
  ];

  // Ukuran modul barcode CODE128 agar pas di dalam area putih
  const maxBarcodeWidth = W * 0.68;
  const unitWidth =
    totalBarcodeUnits > 0 ? maxBarcodeWidth / totalBarcodeUnits : 1.5;
  const barcodeHeight = Math.round(H * 0.068);
  const barcodeFontSize = Math.max(10, Math.round(W * 0.035));

  const handleSaveStruk = async () => {
    if (isSaving) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    // Jika APK saat ini belum memuat native module RNViewShot, aktifkan mode bersih untuk screenshot
    if (!hasNativeViewShot || !ViewShotComponent) {
      setCleanScreenshotMode(true);
      Toast.fire({
        icon: 'info',
        title: 'Mode bersih aktif — silakan screenshot layar HP kamu.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const uri = await viewShotRef.current?.capture?.();
      if (!uri) {
        setCleanScreenshotMode(true);
        return;
      }

      // 1. Coba simpan langsung ke Galeri jika modul native expo-media-library tersedia di binary
      let savedToGallery = false;
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const MediaLibrary = require('expo-media-library');
        const permission = await MediaLibrary.requestPermissionsAsync();
        if (!permission.granted) {
          CustomSwal.fire({
            icon: 'warning',
            title: 'Izin Galeri Diperlukan',
            text: 'Izinkan akses penyimpanan foto agar struk peminjaman dapat disimpan ke galeri HP kamu.',
          });
          return;
        }
        await MediaLibrary.saveToLibraryAsync(uri);
        savedToGallery = true;
      } catch {
        savedToGallery = false;
      }

      if (savedToGallery) {
        Toast.fire({
          icon: 'success',
          title: `Struk #${data.kodeBooking} tersimpan di Galeri!`,
        });
        return;
      }

      // 2. Fallback ke Share / Simpan File Android
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const Sharing = require('expo-sharing');
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, {
            mimeType: 'image/png',
            dialogTitle: `Simpan Struk CamHub #${data.kodeBooking}`,
          });
          return;
        }
      } catch {
        // Lanjut ke mode screenshot bersih
      }

      setCleanScreenshotMode(true);
      Toast.fire({
        icon: 'info',
        title: 'Silakan screenshot layar struk ini sebagai bukti.',
      });
    } catch {
      setCleanScreenshotMode(true);
      Toast.fire({
        icon: 'info',
        title: 'Silakan screenshot layar struk ini sebagai bukti.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const strukContent = (
    <View style={[styles.strukCanvas, { width: W, height: H }]}>
      {/* 1. Latar Template AVIF 1440x2880 */}
      <Image
        source={templateStrukAvif}
        style={{ width: W, height: H }}
        contentFit="fill"
        cachePolicy="memory-disk"
        transition={0}
      />

      {/* 2. Foto Profil Bulat */}
      <View
        style={[
          styles.avatarCircle,
          {
            left: centerX - radius,
            top: centerY - radius,
            width: avatarDiameter,
            height: avatarDiameter,
            borderRadius: radius,
          },
        ]}
      >
        {data.foto_url && !avatarFailed ? (
          <Image
            source={{ uri: data.foto_url }}
            style={{
              width: avatarDiameter,
              height: avatarDiameter,
            }}
            contentFit="cover"
            cachePolicy="memory-disk"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <Text
            style={[
              styles.avatarInitial,
              { fontSize: Math.round(W * 0.095) },
            ]}
          >
            {safeNama.charAt(0).toUpperCase()}
          </Text>
        )}
      </View>

      {/* 3. 8 Baris Data di Koordinat Presisi */}
      {rows.map((row) => (
        <View
          key={row.label}
          style={[
            styles.textRowBox,
            {
              left: textX,
              top: row.y - rowBoxHeight / 2,
              width: maxTextWidth,
              height: rowBoxHeight,
            },
          ]}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
            style={[styles.rowValueText, { fontSize }]}
          >
            {row.value}
          </Text>
        </View>
      ))}

      {/* 4. Area Putih & Barcode CODE128 */}
      <View
        style={[
          styles.barcodeArea,
          {
            left: W * 0.12,
            top: H * 0.862,
            width: W * 0.76,
            height: H * 0.128,
          },
        ]}
      >
        <View style={[styles.barcodeBarsRow, { height: barcodeHeight }]}>
          {barcodeModules.map((mod, idx) => (
            <View
              key={idx}
              style={{
                width: mod.units * unitWidth,
                height: '100%',
                backgroundColor: mod.isBar ? '#1C1917' : '#FFFFFF',
              }}
            />
          ))}
        </View>
        <Text style={[styles.barcodeLabel, { fontSize: barcodeFontSize }]}>
          #{data.kodeBooking}
        </Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (cleanScreenshotMode) {
          setCleanScreenshotMode(false);
        } else {
          onClose();
        }
      }}
    >
      <Pressable
        style={styles.overlay}
        onPress={() => {
          if (cleanScreenshotMode) setCleanScreenshotMode(false);
        }}
      >
        <Pressable
          onPress={(e) => {
            if (cleanScreenshotMode) {
              setCleanScreenshotMode(false);
            } else {
              e.stopPropagation();
            }
          }}
          style={[
            styles.card,
            cleanScreenshotMode && styles.cardCleanMode,
            !cleanScreenshotMode &&
              (isDark ? styles.cardDark : styles.cardLight),
          ]}
        >
          {/* Header Modal (disembunyikan saat mode screenshot bersih) */}
          {!cleanScreenshotMode && (
            <View style={styles.header}>
              <View style={styles.headerBadge}>
                <CheckCircle2
                  size={16}
                  color={isDark ? '#34D399' : '#059669'}
                />
                <Text
                  style={[
                    styles.headerTitle,
                    { color: isDark ? '#34D399' : '#059669' },
                  ]}
                >
                  Booking Berhasil!
                </Text>
              </View>

              <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn}>
                <X size={18} color={isDark ? '#A8A29E' : '#57534E'} />
              </Pressable>
            </View>
          )}

          {/* Preview Template Struk AVIF + Overlay Data Presisi */}
          <ScrollView
            style={[
              styles.previewScroll,
              cleanScreenshotMode && { maxHeight: '96%' },
            ]}
            contentContainerStyle={styles.previewCenter}
            showsVerticalScrollIndicator={false}
          >
            {hasNativeViewShot && ViewShotComponent ? (
              <ViewShotComponent
                ref={viewShotRef}
                options={{
                  format: 'png',
                  quality: 1,
                  result: 'tmpfile',
                }}
              >
                {strukContent}
              </ViewShotComponent>
            ) : (
              strukContent
            )}
          </ScrollView>

          {/* Tombol Simpan Struk PNG / Mode Screenshot */}
          {!cleanScreenshotMode && (
            <Pressable
              onPress={handleSaveStruk}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.saveBtn,
                pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
              ]}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : hasNativeViewShot ? (
                <Download size={16} color="#FFFFFF" strokeWidth={2.4} />
              ) : (
                <Camera size={16} color="#FFFFFF" strokeWidth={2.4} />
              )}
              <Text style={styles.saveBtnText}>
                {isSaving
                  ? 'Menyimpan Struk...'
                  : hasNativeViewShot
                    ? `Simpan Struk PNG (#${data.kodeBooking})`
                    : `Tampilkan Full Struk (#${data.kodeBooking})`}
              </Text>
            </Pressable>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.84)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '92%',
    borderRadius: 28,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardCleanMode: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    padding: 0,
    alignItems: 'center',
  },
  cardDark: {
    backgroundColor: '#12100F',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  previewScroll: {
    maxHeight: 500,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  previewCenter: {
    alignItems: 'center',
  },
  strukCanvas: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  avatarCircle: {
    position: 'absolute',
    backgroundColor: '#F5F5F4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarInitial: {
    color: '#EA580C',
    fontWeight: '800',
  },
  textRowBox: {
    position: 'absolute',
    justifyContent: 'center',
  },
  rowValueText: {
    color: '#1C1917',
    fontWeight: '500',
  },
  barcodeArea: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  barcodeBarsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  barcodeLabel: {
    color: '#1C1917',
    fontWeight: '800',
    letterSpacing: 1,
  },
  saveBtn: {
    width: '100%',
    height: 44,
    borderRadius: 999,
    backgroundColor: '#EA580C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
});
