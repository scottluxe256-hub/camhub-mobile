import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface AturanDendaModalProps {
  visible: boolean;
  onClose: () => void;
}

const ATURAN_DENDA_POINTS = [
  {
    num: '1',
    title: 'Keterlambatan Harian',
    desc: 'Telat mengembalikan alat dari batas slot waktu akan dicatat. Jika terulang hingga 3 kali, akun akan dibekukan (suspend) selama 1 minggu.',
  },
  {
    num: '2',
    title: 'Kerusakan Ringan / Berat',
    desc: 'Peminjam wajib melapor. Biaya perbaikan akan dibebankan kepada peminjam setelah dievaluasi oleh teknisi sekolah.',
  },
  {
    num: '3',
    title: 'Kehilangan Komponen',
    desc: 'Menghilangkan alat atau aksesoris (seperti baterai, tutup lensa, memori) wajib diganti dengan barang berspesifikasi sama persis.',
  },
];

export default function AturanDendaModal({
  visible,
  onClose,
}: AturanDendaModalProps) {
  const { isDark } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View
          style={[
            styles.modalCard,
            isDark ? styles.cardDark : styles.cardLight,
          ]}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <View style={styles.badgeIcon}>
                <ShieldAlert size={18} color="#F26500" />
              </View>
              <View>
                <Text style={styles.eyebrow}>SOP LABORATORIUM</Text>
                <Text
                  style={[
                    styles.title,
                    { color: isDark ? '#F5F5F4' : '#1C1917' },
                  ]}
                >
                  Aturan Denda & Sanksi
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={[
                styles.closeBtn,
                isDark ? styles.closeBtnDark : styles.closeBtnLight,
              ]}
            >
              <X size={16} color={isDark ? '#A8A29E' : '#57534E'} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.bodyContent}
          >
            <Text
              style={[
                styles.introText,
                { color: isDark ? '#A8A29E' : '#57534E' },
              ]}
            >
              Setiap pelanggaran waktu pengembalian dan kerusakan alat akan
              dikenakan sanksi sesuai SOP Laboratorium Multimedia:
            </Text>

            {ATURAN_DENDA_POINTS.map((item) => (
              <View
                key={item.num}
                style={[
                  styles.ruleCard,
                  isDark ? styles.ruleCardDark : styles.ruleCardLight,
                ]}
              >
                <View style={styles.numBadge}>
                  <Text style={styles.numText}>{item.num}</Text>
                </View>
                <View style={styles.ruleBody}>
                  <Text
                    style={[
                      styles.ruleTitle,
                      { color: isDark ? '#F5F5F4' : '#1C1917' },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.ruleDesc,
                      { color: isDark ? '#A8A29E' : '#57534E' },
                    ]}
                  >
                    {item.desc}
                  </Text>
                </View>
              </View>
            ))}

            <View
              style={[
                styles.footerNote,
                isDark ? styles.footerNoteDark : styles.footerNoteLight,
              ]}
            >
              <AlertTriangle size={14} color="#F26500" />
              <Text
                style={[
                  styles.footerNoteText,
                  { color: isDark ? '#FDBA74' : '#9A3412' },
                ]}
              >
                Harap disiplin dan jaga barang bersama demi kelancaran tugas
                semua siswa!
              </Text>
            </View>
          </ScrollView>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.confirmBtn,
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <Text style={styles.confirmBtnText}>Saya Mengerti</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    borderRadius: 28,
    borderWidth: 1,
    padding: 18,
    maxHeight: '80%',
    gap: 14,
  },
  cardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(242, 101, 0, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(242, 101, 0, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#F26500',
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnDark: {
    backgroundColor: '#161311',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  closeBtnLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  bodyContent: {
    gap: 10,
  },
  introText: {
    fontSize: 12,
    lineHeight: 17.5,
    fontWeight: '500',
  },
  ruleCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  ruleCardDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.09)',
  },
  ruleCardLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  numBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  numText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  ruleBody: {
    flex: 1,
    gap: 3,
  },
  ruleTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  ruleDesc: {
    fontSize: 11.5,
    lineHeight: 16.5,
    fontWeight: '500',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  footerNoteDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.10)',
    borderColor: 'rgba(242, 101, 0, 0.25)',
  },
  footerNoteLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  footerNoteText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15.5,
  },
  confirmBtn: {
    height: 44,
    borderRadius: 999,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
