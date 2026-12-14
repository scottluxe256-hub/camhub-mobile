import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Check, Plus, RotateCw, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { supabase } from '../../lib/supabase';
import { Toast } from '../../lib/CustomSwal';
import {
  AVATAR_FRAMES,
  emitAvatarFrameChanged,
  getAvatarFrame,
  serializeCustomFrame,
  type AvatarFrameId,
} from '../../utils/avatarFrames';
import FramedAvatar from '../common/FramedAvatar';

interface AvatarFrameModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFrame: AvatarFrameId;
  onSaved: (newFrame: AvatarFrameId) => void;
  avatarUrl?: string | null;
  avatarInitial: string;
  isDark?: boolean;
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function hsvToHex(h: number, s: number, v: number): string {
  const sNorm = s / 100;
  const vNorm = v / 100;
  const c = vNorm * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vNorm - c;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
  } else if (h >= 120 && h < 180) {
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { h: 24, s: 94, v: 92 };

  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  const s = max === 0 ? 0 : (d / max) * 100;
  const v = max * 100;

  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

export default function AvatarFrameModal({
  isOpen,
  onClose,
  currentFrame,
  onSaved,
  avatarUrl,
  avatarInitial,
  isDark = true,
}: AvatarFrameModalProps) {
  const [draftId, setDraftId] = useState<AvatarFrameId>(currentFrame);
  const [slots, setSlots] = useState<string[]>(['#EA580C', '#F59E0B', '#FDE047']);
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [isAnimated, setIsAnimated] = useState<boolean>(false);
  const [hsv, setHsv] = useState<{ h: number; s: number; v: number }>({
    h: 24,
    s: 94,
    v: 92,
  });
  const [isSaving, setIsSaving] = useState(false);

  const satSizeRef = useRef({ width: 260, height: 112 });
  const hueWidthRef = useRef(200);

  useEffect(() => {
    if (!isOpen) return;
    const parsed = getAvatarFrame(currentFrame);
    setDraftId(currentFrame);
    setSlots(parsed.colors);
    setActiveSlot(0);
    setIsAnimated(Boolean(parsed.isAnimated));
    setHsv(hexToHsv(parsed.colors[0] || '#EA580C'));
  }, [isOpen, currentFrame]);

  const selectSlot = (idx: number) => {
    setActiveSlot(idx);
    const color = slots[idx] || '#EA580C';
    setHsv(hexToHsv(color));
  };

  const applyHsvChange = (nextH: number, nextS: number, nextV: number) => {
    setHsv({ h: nextH, s: nextS, v: nextV });
    const hex = hsvToHex(nextH, nextS, nextV);
    const updatedSlots = [...slots];
    updatedSlots[activeSlot] = hex;
    setSlots(updatedSlots);
    setDraftId(serializeCustomFrame(updatedSlots, isAnimated));
  };

  const handleAddSlot = () => {
    if (slots.length >= 3) return;
    Haptics.selectionAsync().catch(() => {});
    const defaults = ['#EA580C', '#FFFFFF', '#38BDF8'];
    const nextColor = defaults[slots.length] || '#FBBF24';
    const updated = [...slots, nextColor];
    const nextIdx = updated.length - 1;
    setSlots(updated);
    setActiveSlot(nextIdx);
    setHsv(hexToHsv(nextColor));
    setDraftId(serializeCustomFrame(updated, isAnimated));
  };

  const handleRemoveSlot = (idx: number) => {
    if (slots.length <= 1) return;
    Haptics.selectionAsync().catch(() => {});
    const updated = slots.filter((_, i) => i !== idx);
    const nextActive = Math.min(activeSlot, updated.length - 1);
    const nextAnim = updated.length > 1 ? isAnimated : false;
    setSlots(updated);
    setActiveSlot(nextActive);
    setIsAnimated(nextAnim);
    setHsv(hexToHsv(updated[nextActive]));
    setDraftId(serializeCustomFrame(updated, nextAnim));
  };

  const handleToggleAnimated = (spin: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    const nextAnim = slots.length > 1 ? spin : false;
    setIsAnimated(nextAnim);
    setDraftId(serializeCustomFrame(slots, nextAnim));
  };

  const handlePickPreset = (presetId: AvatarFrameId) => {
    Haptics.selectionAsync().catch(() => {});
    const parsed = getAvatarFrame(presetId);
    setDraftId(presetId);
    setSlots(parsed.colors);
    setActiveSlot(0);
    setIsAnimated(Boolean(parsed.isAnimated));
    setHsv(hexToHsv(parsed.colors[0]));
  };

  const handleSatTouch = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const { width, height } = satSizeRef.current;
    if (width <= 0 || height <= 0) return;
    const s = Math.round(clamp((locationX / width) * 100, 0, 100));
    const v = Math.round(clamp((1 - locationY / height) * 100, 0, 100));
    applyHsvChange(hsv.h, s, v);
  };

  const handleHueTouch = (e: GestureResponderEvent) => {
    const { locationX } = e.nativeEvent;
    const width = hueWidthRef.current;
    if (width <= 0) return;
    const h = Math.round(clamp((locationX / width) * 360, 0, 360));
    applyHsvChange(h, hsv.s, hsv.v);
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (draftId === currentFrame) {
      onClose();
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { avatar_frame: draftId },
      });
      if (error) throw error;

      onSaved(draftId);
      emitAvatarFrameChanged(draftId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      Toast.fire({ icon: 'success', title: 'Bingkai profil disimpan!' });
      onClose();
    } catch {
      Toast.fire({ icon: 'error', title: 'Gagal menyimpan bingkai' });
    } finally {
      setIsSaving(false);
    }
  };

  const previewFrame = getAvatarFrame(draftId);
  const pureHueColor = hsvToHex(hsv.h, 100, 100);

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isSaving) onClose();
      }}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (!isSaving) onClose();
          }}
        />

        <View
          style={[
            styles.card,
            isDark ? styles.cardDark : styles.cardLight,
          ]}
        >
          {/* HEADER */}
          <View
            style={[
              styles.header,
              isDark ? styles.headerDark : styles.headerLight,
            ]}
          >
            <Text
              style={[
                styles.headerTitle,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            >
              Bingkai{' '}
              <Text style={{ color: isDark ? '#FB923C' : '#EA580C' }}>
                Profil
              </Text>
            </Text>

            <Pressable
              onPress={onClose}
              disabled={isSaving}
              hitSlop={8}
              style={[
                styles.closeBtn,
                isDark ? styles.closeBtnDark : styles.closeBtnLight,
              ]}
            >
              <X size={15} color={isDark ? '#D6D3D1' : '#57534E'} />
            </Pressable>
          </View>

          <View style={styles.body}>
            {/* LIVE PREVIEW AVATAR */}
            <View style={styles.previewWrap}>
              <FramedAvatar
                size={84}
                strokeWidth={3.5}
                frameId={draftId}
                avatarUrl={avatarUrl}
                initial={avatarInitial}
                isDark={isDark}
              />
              <View
                style={[
                  styles.previewLabelPill,
                  {
                    backgroundColor: isDark
                      ? 'rgba(242, 101, 0, 0.15)'
                      : '#FFF7ED',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.previewLabelText,
                    { color: isDark ? '#FB923C' : '#EA580C' },
                  ]}
                >
                  {previewFrame.label}
                </Text>
              </View>
            </View>

            {/* 5 PRESET CEPAT */}
            <View style={styles.sectionBlock}>
              <Text style={styles.sectionLabel}>PRESET CEPAT</Text>
              <View
                style={[
                  styles.presetRow,
                  isDark ? styles.boxDark : styles.boxLight,
                ]}
              >
                {AVATAR_FRAMES.map((preset) => {
                  const isPicked = draftId === preset.id;
                  const c0 = preset.colors[0];
                  const c1 = preset.colors[1] ?? c0;
                  const c2 = preset.colors[2] ?? c1;
                  return (
                    <Pressable
                      key={preset.id}
                      onPress={() => handlePickPreset(preset.id)}
                      style={[
                        styles.presetDotWrap,
                        isPicked && {
                          borderColor: isDark ? '#FB923C' : '#1C1917',
                          transform: [{ scale: 1.1 }],
                        },
                      ]}
                    >
                      <Svg width={28} height={28} viewBox="0 0 28 28">
                        <Defs>
                          <LinearGradient
                            id={`preset_${preset.id}`}
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <Stop offset="0%" stopColor={c0} />
                            <Stop offset="50%" stopColor={c1} />
                            <Stop offset="100%" stopColor={c2} />
                          </LinearGradient>
                        </Defs>
                        <Circle
                          cx={14}
                          cy={14}
                          r={13}
                          fill={`url(#preset_${preset.id})`}
                        />
                      </Svg>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* SLOT 1 - 3 WARNA + TOGGLE STATIS / GERAK */}
            <View style={styles.slotControlRow}>
              <View style={styles.slotsGroup}>
                {slots.map((hex, idx) => {
                  const isSelected = activeSlot === idx;
                  return (
                    <View key={idx} style={styles.slotItemWrap}>
                      <Pressable
                        onPress={() => selectSlot(idx)}
                        style={[
                          styles.slotCircle,
                          {
                            backgroundColor: hex,
                            borderColor: isSelected
                              ? '#F26500'
                              : isDark
                                ? '#12100F'
                                : '#FFFFFF',
                            transform: [{ scale: isSelected ? 1.08 : 1 }],
                          },
                        ]}
                      />
                      {idx > 0 && (
                        <Pressable
                          onPress={() => handleRemoveSlot(idx)}
                          hitSlop={4}
                          style={styles.removeSlotBadge}
                        >
                          <Text style={styles.removeSlotText}>×</Text>
                        </Pressable>
                      )}
                    </View>
                  );
                })}

                {slots.length < 3 && (
                  <Pressable
                    onPress={handleAddSlot}
                    style={[
                      styles.addSlotBtn,
                      isDark ? styles.addSlotDark : styles.addSlotLight,
                    ]}
                  >
                    <Plus size={14} color={isDark ? '#D6D3D1' : '#78716C'} />
                  </Pressable>
                )}
              </View>

              {slots.length > 1 ? (
                <View
                  style={[
                    styles.modePill,
                    {
                      backgroundColor: isDark
                        ? 'rgba(255,255,255,0.07)'
                        : '#F5F5F4',
                    },
                  ]}
                >
                  <Pressable
                    onPress={() => handleToggleAnimated(false)}
                    style={[
                      styles.modeOption,
                      !isAnimated &&
                        (isDark
                          ? styles.modeOptionActiveDark
                          : styles.modeOptionActiveLight),
                    ]}
                  >
                    <Text
                      style={[
                        styles.modeText,
                        {
                          color: !isAnimated
                            ? isDark
                              ? '#FFFFFF'
                              : '#1C1917'
                            : isDark
                              ? '#A8A29E'
                              : '#78716C',
                        },
                      ]}
                    >
                      Statis
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleToggleAnimated(true)}
                    style={[
                      styles.modeOption,
                      isAnimated && styles.modeOptionSpinActive,
                    ]}
                  >
                    <RotateCw
                      size={10}
                      color={
                        isAnimated
                          ? '#FFFFFF'
                          : isDark
                            ? '#A8A29E'
                            : '#78716C'
                      }
                    />
                    <Text
                      style={[
                        styles.modeText,
                        {
                          color: isAnimated
                            ? '#FFFFFF'
                            : isDark
                              ? '#A8A29E'
                              : '#78716C',
                        },
                      ]}
                    >
                      Gerak
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View
                  style={[
                    styles.singleModeTag,
                    {
                      backgroundColor: isDark
                        ? 'rgba(255,255,255,0.06)'
                        : '#F5F5F4',
                    },
                  ]}
                >
                  <Text style={styles.singleModeText}>1 Warna Statis</Text>
                </View>
              )}
            </View>

            {/* CUSTOM 2D COLOR PICKER */}
            <View
              style={[
                styles.pickerCard,
                isDark ? styles.boxDark : styles.boxLight,
              ]}
            >
              {/* Kotak Saturation & Brightness */}
              <View
                onLayout={(e) => {
                  satSizeRef.current = {
                    width: e.nativeEvent.layout.width,
                    height: e.nativeEvent.layout.height,
                  };
                }}
                onStartShouldSetResponder={() => true}
                onMoveShouldSetResponder={() => true}
                onResponderGrant={handleSatTouch}
                onResponderMove={handleSatTouch}
                style={[styles.satBox, { backgroundColor: pureHueColor }]}
              >
                <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
                  <Defs>
                    <LinearGradient id="satWhite" x1="0%" y1="0%" x2="100%" y2="0%">
                      <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                      <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                    </LinearGradient>
                    <LinearGradient id="valBlack" x1="0%" y1="0%" x2="0%" y2="100%">
                      <Stop offset="0%" stopColor="#000000" stopOpacity="0" />
                      <Stop offset="100%" stopColor="#000000" stopOpacity="1" />
                    </LinearGradient>
                  </Defs>
                  <Rect width="100%" height="100%" fill="url(#satWhite)" />
                  <Rect width="100%" height="100%" fill="url(#valBlack)" />
                </Svg>

                <View
                  pointerEvents="none"
                  style={[
                    styles.satCursor,
                    {
                      left: `${hsv.s}%`,
                      top: `${100 - hsv.v}%`,
                      backgroundColor: slots[activeSlot] || '#EA580C',
                    },
                  ]}
                />
              </View>

              {/* Slider Hue Pelangi + Badge Hex */}
              <View style={styles.hueRow}>
                <View
                  onLayout={(e) => {
                    hueWidthRef.current = e.nativeEvent.layout.width;
                  }}
                  onStartShouldSetResponder={() => true}
                  onMoveShouldSetResponder={() => true}
                  onResponderGrant={handleHueTouch}
                  onResponderMove={handleHueTouch}
                  style={styles.hueBarWrap}
                >
                  <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
                    <Defs>
                      <LinearGradient id="hueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <Stop offset="0%" stopColor="#FF0000" />
                        <Stop offset="17%" stopColor="#FFFF00" />
                        <Stop offset="33%" stopColor="#00FF00" />
                        <Stop offset="50%" stopColor="#00FFFF" />
                        <Stop offset="67%" stopColor="#0000FF" />
                        <Stop offset="83%" stopColor="#FF00FF" />
                        <Stop offset="100%" stopColor="#FF0000" />
                      </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" rx={7} fill="url(#hueGrad)" />
                  </Svg>

                  <View
                    pointerEvents="none"
                    style={[
                      styles.hueCursor,
                      { left: `${(hsv.h / 360) * 100}%` },
                    ]}
                  />
                </View>

                <View
                  style={[
                    styles.hexBadge,
                    isDark ? styles.hexDark : styles.hexLight,
                  ]}
                >
                  <Text
                    style={[
                      styles.hexText,
                      { color: isDark ? '#E7E5E4' : '#44403C' },
                    ]}
                  >
                    {slots[activeSlot] || '#EA580C'}
                  </Text>
                </View>
              </View>
            </View>

            {/* TOMBOL BATAL & SIMPAN */}
            <View style={styles.actionRow}>
              <Pressable
                onPress={onClose}
                disabled={isSaving}
                style={[
                  styles.cancelBtn,
                  isDark ? styles.cancelDark : styles.cancelLight,
                ]}
              >
                <Text
                  style={[
                    styles.cancelText,
                    { color: isDark ? '#D6D3D1' : '#57534E' },
                  ]}
                >
                  Batal
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSave}
                disabled={isSaving}
                style={({ pressed }) => [
                  styles.saveBtn,
                  pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
                  isSaving && { opacity: 0.6 },
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Check size={14} color="#FFFFFF" strokeWidth={2.6} />
                    <Text style={styles.saveText}>Simpan Bingkai</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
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
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 344,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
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
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  headerDark: {
    backgroundColor: '#181513',
    borderBottomColor: 'rgba(255, 255, 255, 0.10)',
  },
  headerLight: {
    backgroundColor: '#FAFAF9',
    borderBottomColor: '#F5F5F4',
  },
  headerTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  closeBtnLight: {
    backgroundColor: '#E7E5E4',
  },
  body: {
    padding: 18,
  },
  previewWrap: {
    alignItems: 'center',
    marginBottom: 14,
  },
  previewLabelPill: {
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  previewLabelText: {
    fontSize: 10,
    fontWeight: '800',
  },
  sectionBlock: {
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: '#A8A29E',
    marginBottom: 6,
  },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  boxDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  boxLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  presetDotWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  slotsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotItemWrap: {
    position: 'relative',
  },
  slotCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2.5,
  },
  removeSlotBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#292524',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeSlotText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 12,
  },
  addSlotBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSlotDark: {
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  addSlotLight: {
    borderColor: '#D6D3D1',
    backgroundColor: '#FAFAF9',
  },
  modePill: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 3,
  },
  modeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  modeOptionActiveDark: {
    backgroundColor: '#26211E',
  },
  modeOptionActiveLight: {
    backgroundColor: '#FFFFFF',
  },
  modeOptionSpinActive: {
    backgroundColor: '#EA580C',
  },
  modeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  singleModeTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  singleModeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#A8A29E',
  },
  pickerCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
    gap: 12,
  },
  satBox: {
    width: '100%',
    height: 112,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  satCursor: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    marginLeft: -8,
    marginTop: -8,
  },
  hueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hueBarWrap: {
    flex: 1,
    height: 14,
    borderRadius: 7,
    overflow: 'visible',
    justifyContent: 'center',
    position: 'relative',
  },
  hueCursor: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#1C1917',
    marginLeft: -8,
  },
  hexBadge: {
    width: 66,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  hexDark: {
    backgroundColor: '#1A1715',
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  hexLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  hexText: {
    fontSize: 10,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelDark: {
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cancelLight: {
    borderColor: '#E7E5E4',
  },
  cancelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1.5,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#EA580C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
