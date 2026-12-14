import React from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Send } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  FEEDBACK_CATEGORIES,
  useFeedbackForm,
} from '../../logics/feedback/useFeedbackForm';

const feedbackBgAvif = require('../../../assets/images/sessions3.avif');

interface FeedbackSectionProps {
  onOpenAuth: () => void;
}

export default function FeedbackSection({ onOpenAuth }: FeedbackSectionProps) {
  const { user } = useAuth();
  const { isDark } = useTheme();

  const {
    feedbackCategory,
    setFeedbackCategory,
    feedbackText,
    setFeedbackText,
    isSubmitting,
    handleSubmitFeedback,
  } = useFeedbackForm(user?.id ?? null, onOpenAuth);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.screenCenterWrap}
      >
        {/* JUDUL DI LUAR (TEPAT DI ATAS CARD BESAR) */}
        <View style={styles.outsideHeader}>
          <View>
            <Text
              style={[
                styles.eyebrow,
                { color: isDark ? '#FB923C' : '#EA580C' },
              ]}
            >
              ASPIRASI & USULAN LAB
            </Text>
            <Text
              style={[
                styles.heading,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            >
              Kotak Saran & Request
            </Text>
          </View>
        </View>

        {/* CARD BESAR DI TENGAH DENGAN BACKGROUND SESSIONS3.AVIF */}
        <View
          style={[
            styles.bigCard,
            isDark ? styles.bigCardDark : styles.bigCardLight,
          ]}
        >
          {/* Layer 1: Foto Dasar sessions3.avif */}
          <Image
            source={feedbackBgAvif}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="center"
            cachePolicy="memory-disk"
            transition={0}
          />

          {/* Layer 2: Efek Paparan & Gamma (Screen Blend Pass) untuk Mengangkat Detail Bayangan */}
          <Image
            source={feedbackBgAvif}
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: isDark ? 0.65 : 0.85,
                mixBlendMode: 'screen',
              },
            ]}
            contentFit="cover"
            contentPosition="center"
            cachePolicy="memory-disk"
            transition={0}
          />

          {/* Layer 3: Lift Cahaya Studio Halus */}
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 248, 240, 0.08)'
                  : 'rgba(255, 250, 245, 0.14)',
              },
            ]}
          />

          {/* Layer 4: Gradasi Tipis hanya di Area Teks agar Kontras Tetap Tajam */}
          <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient
                id="feedbackGammaScrim"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <Stop
                  offset="0%"
                  stopColor="#080707"
                  stopOpacity={isDark ? '0.52' : '0.42'}
                />
                <Stop
                  offset="45%"
                  stopColor="#0C0A09"
                  stopOpacity={isDark ? '0.18' : '0.10'}
                />
                <Stop
                  offset="100%"
                  stopColor="#080707"
                  stopOpacity={isDark ? '0.48' : '0.36'}
                />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#feedbackGammaScrim)"
            />
          </Svg>

          {/* Konten Form */}
          <View style={styles.cardInner}>
            <Text style={styles.cardTitle}>
              Ada Gear Impian yang Belum Masuk Lab?
            </Text>
            <Text style={styles.cardDesc}>
              Butuh lensa khusus buat tugas akhir, aksesoris audio, atau punya
              evaluasi sistem lab? Beri tahu tim operator di sini.
            </Text>

            {/* 3 Kategori Chips */}
            <View style={styles.chipRow}>
              {FEEDBACK_CATEGORIES.map((cat) => {
                const isSelected = feedbackCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setFeedbackCategory(cat.id);
                    }}
                    style={({ pressed }) => [
                      styles.chipBtn,
                      isSelected ? styles.chipActive : styles.chipInactive,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        isSelected
                          ? styles.chipTextActive
                          : styles.chipTextInactive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Input Aspirasi */}
            <TextInput
              multiline
              numberOfLines={4}
              value={feedbackText}
              onChangeText={setFeedbackText}
              placeholder="Contoh: Butuh penambahan lensa fix 85mm f/1.8 atau mic clip-on wireless cadangan untuk dokumentasi ujian..."
              placeholderTextColor="#E7E5E4"
              textAlignVertical="top"
              style={[
                styles.textArea,
                isDark ? styles.textAreaDark : styles.textAreaLight,
              ]}
            />

            {/* Footer & Tombol Kirim */}
            <View style={styles.footerRow}>
              <Text style={styles.helperText}>
                Masukanmu ditinjau langsung oleh Admin & Operator Studio.
              </Text>

              <Pressable
                onPress={handleSubmitFeedback}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.submitBtn,
                  isSubmitting && { opacity: 0.7 },
                  pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
                ]}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Send size={14} color="#FFFFFF" strokeWidth={2.3} />
                    <Text style={styles.submitBtnText}>Kirim Aspirasi</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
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
  bigCard: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  bigCardDark: {
    backgroundColor: '#1C1917',
    borderColor: 'rgba(255, 255, 255, 0.20)',
  },
  bigCardLight: {
    backgroundColor: '#292524',
    borderColor: 'rgba(28, 25, 23, 0.20)',
  },
  cardInner: {
    padding: 18,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.65)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  cardDesc: {
    fontSize: 11.5,
    fontWeight: '500',
    color: '#F5F5F4',
    lineHeight: 17,
    marginTop: -4,
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: '#EA580C',
    borderColor: '#F97316',
  },
  chipInactive: {
    backgroundColor: 'rgba(12, 10, 9, 0.36)',
    borderColor: 'rgba(255, 255, 255, 0.32)',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '800',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  chipTextInactive: {
    color: '#FFFFFF',
  },
  textArea: {
    minHeight: 102,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 12.5,
    fontWeight: '500',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  textAreaDark: {
    backgroundColor: 'rgba(12, 10, 9, 0.38)',
  },
  textAreaLight: {
    backgroundColor: 'rgba(12, 10, 9, 0.28)',
  },
  footerRow: {
    gap: 10,
    marginTop: 2,
  },
  helperText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#F5F5F4',
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  submitBtn: {
    width: '100%',
    height: 44,
    borderRadius: 999,
    backgroundColor: '#EA580C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
