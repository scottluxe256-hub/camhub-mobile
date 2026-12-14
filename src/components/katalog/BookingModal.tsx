import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coffee,
  FileText,
  Lock,
  Package,
  X,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import type { CameraItem } from '../../logics/katalog/katalog.config';
import {
  formatDateLabel,
  formatLocalDateISO,
} from '../../logics/katalog/bookingSlots';
import {
  REASON_PRESETS,
  useBookingModal,
} from '../../logics/katalog/useBookingModal';
import StrukModal from '../profile/StrukModal';
import TimeDropdown from './TimeDropdown';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  camera: CameraItem | null;
}

export default function BookingModal({
  isOpen,
  onClose,
  camera,
}: BookingModalProps) {
  const { isDark } = useTheme();

  const {
    studioSettings,
    selectedDateStr,
    startHour,
    startMin,
    setStartMin,
    endHour,
    endMin,
    setEndMin,
    reason,
    setReason,
    isLoadingSlots,
    isSubmitting,
    strukData,
    setStrukData,
    totalStock,
    activePartialCount,
    availableDays,
    timeline,
    startTime,
    endTime,
    startHourOptions,
    startMinOptions,
    endHourOptions,
    endMinOptions,
    validationError,
    isFormValid,
    handleSelectDate,
    handleStartHourChange,
    handleEndHourChange,
    handleBooking,
  } = useBookingModal({ isOpen, onClose, camera });

  if (!isOpen || !camera) return null;

  if (strukData) {
    return (
      <StrukModal
        visible={Boolean(strukData)}
        data={strukData}
        onClose={() => {
          setStrukData(null);
          onClose();
        }}
      />
    );
  }

  const bundleItems = Array.isArray(camera.isi_paket)
    ? camera.isi_paket.filter(Boolean)
    : [];

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View
          style={[
            styles.modalCard,
            isDark ? styles.modalCardDark : styles.modalCardLight,
          ]}
        >
          {/* HEADER */}
          <View
            style={[
              styles.header,
              isDark ? styles.headerDark : styles.headerLight,
            ]}
          >
            <View style={styles.headerInfo}>
              <View style={styles.headerMetaRow}>
                <Text
                  style={[
                    styles.eyebrow,
                    { color: isDark ? '#FB923C' : '#EA580C' },
                  ]}
                >
                  RESERVASI UNIT LAB
                </Text>
                {totalStock > 1 && (
                  <View
                    style={[
                      styles.stockBadge,
                      isDark ? styles.stockBadgeDark : styles.stockBadgeLight,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stockBadgeText,
                        { color: isDark ? '#FDBA74' : '#C2410C' },
                      ]}
                    >
                      {totalStock} Unit Tersedia
                    </Text>
                  </View>
                )}
              </View>

              <Text
                numberOfLines={2}
                style={[
                  styles.title,
                  { color: isDark ? '#F5F5F4' : '#1C1917' },
                ]}
              >
                {camera.nama_barang}
              </Text>

              {bundleItems.length > 0 && (
                <View style={styles.bundleRow}>
                  <View style={styles.bundleLabelWrap}>
                    <Package
                      size={12}
                      color={isDark ? '#FB923C' : '#EA580C'}
                    />
                    <Text style={styles.bundleLabel}>Isi:</Text>
                  </View>
                  {bundleItems.map((item, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.bundleChip,
                        isDark
                          ? styles.bundleChipDark
                          : styles.bundleChipLight,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bundleChipText,
                          { color: isDark ? '#D6D3D1' : '#57534E' },
                        ]}
                      >
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={[
                styles.closeBtn,
                isDark ? styles.closeBtnDark : styles.closeBtnLight,
              ]}
            >
              <X size={16} color={isDark ? '#D6D3D1' : '#57534E'} />
            </Pressable>
          </View>

          {/* KONTEN SCROLLABLE */}
          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* 1. GRID 5 KOTAK TANGGAL */}
            <View style={styles.sectionBlock}>
              <View style={styles.sectionTitleRow}>
                <CalendarDays
                  size={18}
                  color={isDark ? '#FB923C' : '#EA580C'}
                />
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: isDark ? '#F5F5F4' : '#1C1917' },
                  ]}
                >
                  1. Pilih Tanggal
                </Text>
              </View>

              <View style={styles.dateGrid}>
                {availableDays.map((date) => {
                  const iso = formatLocalDateISO(date);
                  const isSelected = selectedDateStr === iso;
                  return (
                    <Pressable
                      key={iso}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        handleSelectDate(iso);
                      }}
                      style={({ pressed }) => [
                        styles.dateTile,
                        isSelected
                          ? {
                              backgroundColor: isDark ? '#F26500' : '#EA580C',
                              borderColor: isDark ? '#F26500' : '#EA580C',
                            }
                          : isDark
                            ? styles.dateTileDark
                            : styles.dateTileLight,
                        pressed && { transform: [{ scale: 0.95 }] },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dateDayName,
                          {
                            color: isSelected
                              ? '#FFEDD5'
                              : '#A8A29E',
                          },
                        ]}
                      >
                        {date.toLocaleDateString('id-ID', {
                          weekday: 'short',
                        })}
                      </Text>
                      <Text
                        style={[
                          styles.dateNum,
                          {
                            color: isSelected
                              ? '#FFFFFF'
                              : isDark
                                ? '#E7E5E4'
                                : '#44403C',
                          },
                        ]}
                      >
                        {date.getDate()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.hoursNote}>
                *Operasional Lab: {studioSettings.jam_buka.slice(0, 5)} –{' '}
                {studioSettings.jam_tutup.slice(0, 5)} WIB (Istirahat Admin:{' '}
                {studioSettings.istirahat_mulai.slice(0, 5)} –{' '}
                {studioSettings.istirahat_selesai.slice(0, 5)} WIB)
              </Text>
            </View>

            {/* 2, 3, 4 MUNCUL SETELAH PILIH TANGGAL */}
            {selectedDateStr ? (
              <View style={styles.expandedFlow}>
                {/* 2. TIMELINE ANTRIAN */}
                <View style={styles.sectionBlock}>
                  <View style={styles.timelineHeader}>
                    <View style={styles.sectionTitleRow}>
                      <Clock
                        size={18}
                        color={isDark ? '#FB923C' : '#EA580C'}
                      />
                      <Text
                        style={[
                          styles.sectionTitle,
                          { color: isDark ? '#F5F5F4' : '#1C1917' },
                        ]}
                      >
                        2. Jadwal{' '}
                        {formatDateLabel(
                          new Date(`${selectedDateStr}T00:00:00`)
                        )}
                      </Text>
                    </View>

                    <View style={styles.timelineMeta}>
                      {totalStock > 1 && activePartialCount > 0 && (
                        <Text
                          style={[
                            styles.capacityNote,
                            { color: isDark ? '#34D399' : '#059669' },
                          ]}
                        >
                          {totalStock} Unit
                        </Text>
                      )}
                      {isLoadingSlots && (
                        <ActivityIndicator size="small" color="#F26500" />
                      )}
                    </View>
                  </View>

                  <View
                    style={[
                      styles.timelineBox,
                      isDark ? styles.timelineBoxDark : styles.timelineBoxLight,
                    ]}
                  >
                    {timeline.map((slot, idx) => {
                      if (slot.type === 'free') {
                        return (
                          <View
                            key={idx}
                            style={[
                              styles.slotRow,
                              isDark ? styles.slotFreeDark : styles.slotFreeLight,
                            ]}
                          >
                            <Text
                              style={[
                                styles.slotTime,
                                { color: isDark ? '#6EE7B7' : '#047857' },
                              ]}
                            >
                              {slot.start} - {slot.end}
                            </Text>
                            <View style={styles.slotStatus}>
                              <CheckCircle2
                                size={13}
                                color={isDark ? '#6EE7B7' : '#047857'}
                              />
                              <Text
                                style={[
                                  styles.slotStatusText,
                                  { color: isDark ? '#6EE7B7' : '#047857' },
                                ]}
                              >
                                TERSEDIA
                              </Text>
                            </View>
                          </View>
                        );
                      }

                      if (slot.type === 'break') {
                        return (
                          <View
                            key={idx}
                            style={[
                              styles.slotRow,
                              isDark
                                ? styles.slotBreakDark
                                : styles.slotBreakLight,
                            ]}
                          >
                            <Text
                              style={[
                                styles.slotTime,
                                { color: isDark ? '#FCD34D' : '#B45309' },
                              ]}
                            >
                              {slot.start} - {slot.end}
                            </Text>
                            <View style={styles.slotStatus}>
                              <Coffee
                                size={13}
                                color={isDark ? '#FCD34D' : '#B45309'}
                              />
                              <Text
                                style={[
                                  styles.slotStatusText,
                                  { color: isDark ? '#FCD34D' : '#B45309' },
                                ]}
                              >
                                ISTIRAHAT LAB
                              </Text>
                            </View>
                          </View>
                        );
                      }

                      return (
                        <View
                          key={idx}
                          style={[
                            styles.slotRow,
                            isDark
                              ? styles.slotBookedDark
                              : styles.slotBookedLight,
                          ]}
                        >
                          <Text
                            style={[
                              styles.slotTime,
                              { color: isDark ? '#A8A29E' : '#78716C' },
                            ]}
                          >
                            {slot.start} - {slot.end}
                          </Text>
                          <View style={styles.slotStatus}>
                            <Lock
                              size={13}
                              color={isDark ? '#A8A29E' : '#78716C'}
                            />
                            <Text
                              style={[
                                styles.slotStatusText,
                                { color: isDark ? '#A8A29E' : '#78716C' },
                              ]}
                            >
                              PENUH
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>

                {/* 3. PILIH JAM MULAI & SELESAI */}
                <View style={styles.sectionBlock}>
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: isDark ? '#F5F5F4' : '#1C1917' },
                    ]}
                  >
                    3. Tentukan Jam Peminjaman
                  </Text>

                  <View style={styles.timeGrid}>
                    <View style={styles.timeCol}>
                      <Text
                        style={[
                          styles.fieldLabel,
                          { color: isDark ? '#A8A29E' : '#78716C' },
                        ]}
                      >
                        Jam Mulai
                      </Text>
                      <View style={styles.timePairRow}>
                        <TimeDropdown
                          value={startHour}
                          placeholder="HH"
                          title="Jam Mulai"
                          options={startHourOptions}
                          onChange={handleStartHourChange}
                        />
                        <Text style={styles.colonText}>:</Text>
                        <TimeDropdown
                          value={startMin}
                          placeholder="MM"
                          title="Menit Mulai"
                          options={startMinOptions}
                          disabled={!startHour}
                          onChange={setStartMin}
                        />
                      </View>
                    </View>

                    <View style={styles.timeCol}>
                      <Text
                        style={[
                          styles.fieldLabel,
                          { color: isDark ? '#A8A29E' : '#78716C' },
                        ]}
                      >
                        Jam Selesai
                      </Text>
                      <View style={styles.timePairRow}>
                        <TimeDropdown
                          value={endHour}
                          placeholder="HH"
                          title="Jam Selesai"
                          options={endHourOptions}
                          onChange={handleEndHourChange}
                        />
                        <Text style={styles.colonText}>:</Text>
                        <TimeDropdown
                          value={endMin}
                          placeholder="MM"
                          title="Menit Selesai"
                          options={endMinOptions}
                          disabled={!endHour}
                          onChange={setEndMin}
                        />
                      </View>
                    </View>
                  </View>

                  {validationError && (
                    <View
                      style={[
                        styles.errorBox,
                        isDark ? styles.errorBoxDark : styles.errorBoxLight,
                      ]}
                    >
                      <AlertCircle
                        size={15}
                        color={isDark ? '#FCA5A5' : '#DC2626'}
                      />
                      <Text
                        style={[
                          styles.errorText,
                          { color: isDark ? '#FCA5A5' : '#DC2626' },
                        ]}
                      >
                        {validationError}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 4. KEPERLUAN PEMINJAMAN */}
                <View style={styles.sectionBlock}>
                  <View style={styles.sectionTitleRow}>
                    <FileText
                      size={18}
                      color={isDark ? '#FB923C' : '#EA580C'}
                    />
                    <Text
                      style={[
                        styles.sectionTitle,
                        { color: isDark ? '#F5F5F4' : '#1C1917' },
                      ]}
                    >
                      4. Keperluan Peminjaman
                    </Text>
                  </View>

                  <View style={styles.presetRow}>
                    {REASON_PRESETS.map((preset) => {
                      const active = reason === preset;
                      return (
                        <Pressable
                          key={preset}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setReason(preset);
                          }}
                          style={[
                            styles.presetChip,
                            active
                              ? {
                                  backgroundColor: isDark
                                    ? '#F26500'
                                    : '#EA580C',
                                  borderColor: isDark ? '#F26500' : '#EA580C',
                                }
                              : isDark
                                ? styles.presetChipDark
                                : styles.presetChipLight,
                          ]}
                        >
                          <Text
                            style={[
                              styles.presetChipText,
                              {
                                color: active
                                  ? '#FFFFFF'
                                  : isDark
                                    ? '#D6D3D1'
                                    : '#57534E',
                              },
                            ]}
                          >
                            {preset}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <TextInput
                    value={reason}
                    onChangeText={setReason}
                    maxLength={45}
                    placeholder="Pilih tombol di atas atau tulis keperluan..."
                    placeholderTextColor={isDark ? '#78716C' : '#A8A29E'}
                    style={[
                      styles.reasonInput,
                      isDark ? styles.reasonInputDark : styles.reasonInputLight,
                      { color: isDark ? '#F5F5F4' : '#1C1917' },
                    ]}
                  />
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* FOOTER */}
          <View
            style={[
              styles.footer,
              isDark ? styles.footerDark : styles.footerLight,
            ]}
          >
            <Pressable
              onPress={handleBooking}
              disabled={!isFormValid || isSubmitting}
              style={({ pressed }) => [
                styles.submitBtn,
                !isFormValid
                  ? isDark
                    ? styles.submitDisabledDark
                    : styles.submitDisabledLight
                  : { backgroundColor: isDark ? '#F26500' : '#EA580C' },
                pressed &&
                  isFormValid && { transform: [{ scale: 0.97 }], opacity: 0.9 },
              ]}
            >
              {isSubmitting ? (
                <>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitTextActive}>
                    Memvalidasi Jadwal...
                  </Text>
                </>
              ) : isFormValid ? (
                <Text style={styles.submitTextActive}>
                  Booking Jadwal ({startTime} - {endTime})
                </Text>
              ) : (
                <Text
                  style={[
                    styles.submitTextDisabled,
                    { color: isDark ? '#78716C' : '#A8A29E' },
                  ]}
                >
                  Lengkapi Tanggal, Jam & Keperluan
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.76)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '92%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  modalCardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  modalCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerDark: {
    backgroundColor: '#120F0E',
    borderBottomColor: 'rgba(255, 255, 255, 0.10)',
  },
  headerLight: {
    backgroundColor: '#FAFAF9',
    borderBottomColor: '#F5F5F4',
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  headerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  stockBadgeDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.16)',
  },
  stockBadgeLight: {
    backgroundColor: '#FFEDD5',
  },
  stockBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 18.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  bundleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  bundleLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bundleLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#A8A29E',
  },
  bundleChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
    borderWidth: 1,
  },
  bundleChipDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  bundleChipLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  bundleChipText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  closeBtnLight: {
    backgroundColor: '#E7E5E4',
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 20,
  },
  expandedFlow: {
    gap: 20,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  dateGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateTile: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTileDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  dateTileLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  dateDayName: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  dateNum: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
  },
  hoursNote: {
    fontSize: 11,
    color: '#A8A29E',
    lineHeight: 16,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  capacityNote: {
    fontSize: 11,
    fontWeight: '800',
  },
  timelineBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
    gap: 7,
  },
  timelineBoxDark: {
    backgroundColor: '#120F0E',
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  timelineBoxLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#F5F5F4',
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  slotFreeDark: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  slotFreeLight: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  slotBreakDark: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.28)',
  },
  slotBreakLight: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  slotBookedDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  slotBookedLight: {
    backgroundColor: '#F5F5F4',
    borderColor: '#E7E5E4',
  },
  slotTime: {
    fontSize: 12,
    fontWeight: '800',
  },
  slotStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  slotStatusText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timeGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  timeCol: {
    flex: 1,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  timePairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colonText: {
    color: '#78716C',
    fontWeight: '800',
    fontSize: 15,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  errorBoxDark: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorBoxLight: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
    lineHeight: 16,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetChipDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  presetChipLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  presetChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  reasonInput: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 13,
    fontWeight: '600',
  },
  reasonInputDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  reasonInputLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
  },
  footerDark: {
    backgroundColor: '#120F0E',
    borderTopColor: 'rgba(255, 255, 255, 0.10)',
  },
  footerLight: {
    backgroundColor: '#FFFFFF',
    borderTopColor: '#F5F5F4',
  },
  submitBtn: {
    height: 48,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitDisabledDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  submitDisabledLight: {
    backgroundColor: '#F5F5F4',
  },
  submitTextActive: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  submitTextDisabled: {
    fontSize: 13,
    fontWeight: '700',
  },
});
