import { useEffect, useRef, useState } from 'react';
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
import Animated, {
  FadeInLeft,
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import {
  Camera,
  GraduationCap,
  Hash,
  ImagePlus,
  User,
} from 'lucide-react-native';
import { useOnboardingModal } from '../../logics/auth/useOnboardingModal';
import { useTheme } from '../../context/ThemeContext';

interface OnboardingProps {
  userId: string;
  onComplete: () => void;
  isDark?: boolean;
  visible?: boolean;
}

export default function OnboardingModal({
  userId,
  onComplete,
  isDark,
  visible = true,
}: OnboardingProps) {
  const { isDark: themeIsDark } = useTheme();
  const activeDark = isDark ?? themeIsDark;

  const {
    step,
    nama,
    setNama,
    nis,
    setNis,
    kelas,
    setKelas,
    photoUri,
    uploadProgress,
    isLoading,
    handleNext,
    handlePickImage,
    handleFinalize,
  } = useOnboardingModal({ userId, onComplete });

  const [focusedField, setFocusedField] = useState<
    'nama' | 'nis' | 'kelas' | null
  >(null);

  const nisInputRef = useRef<TextInput>(null);
  const kelasInputRef = useRef<TextInput>(null);

  // Animasi progress bar 50% -> 100% & kemunculan kartu mulus 60fps
  const overlayOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(50);
  const cardScale = useSharedValue(0.93);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(20);

  useEffect(() => {
    if (!visible) return;

    overlayOpacity.value = 0;
    cardScale.value = 0.93;
    cardOpacity.value = 0;
    cardTranslateY.value = 20;

    overlayOpacity.value = withTiming(1, { duration: 220 });
    cardOpacity.value = withTiming(1, { duration: 180 });
    cardScale.value = withSpring(1, {
      damping: 16,
      stiffness: 230,
      mass: 0.85,
    });
    cardTranslateY.value = withSpring(0, {
      damping: 17,
      stiffness: 230,
      mass: 0.85,
    });
  }, [visible, overlayOpacity, cardScale, cardOpacity, cardTranslateY]);

  useEffect(() => {
    progressWidth.value = withTiming(step === 1 ? 50 : 100, { duration: 450 });
  }, [step, progressWidth]);

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const progressAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [
      { scale: cardScale.value },
      { translateY: cardTranslateY.value },
    ],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        // Wajib menyelesaikan onboarding sebelum menutup modal
      }}
    >
      <Animated.View
        style={[
          styles.overlay,
          {
            backgroundColor: activeDark
              ? 'rgba(8, 7, 7, 0.86)'
              : 'rgba(28, 25, 23, 0.62)',
          },
          overlayAnimatedStyle,
        ]}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              style={[
                styles.card,
                cardAnimatedStyle,
                activeDark ? styles.cardDark : styles.cardLight,
              ]}
            >
              {/* Top Progress Bar */}
              <View
                style={[
                  styles.progressTrack,
                  {
                    backgroundColor: activeDark
                      ? 'rgba(255, 255, 255, 0.10)'
                      : '#f5f5f4',
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.progressFill,
                    progressAnimatedStyle,
                    { backgroundColor: activeDark ? '#f26500' : '#ea580c' },
                  ]}
                />
              </View>

              {/* Card Body */}
              <View style={styles.body}>
                {step === 1 ? (
                  <Animated.View
                    key="step1"
                    entering={FadeInLeft.duration(220)}
                    exiting={FadeOutLeft.duration(160)}
                    style={styles.stepContainer}
                  >
                    <Text
                      style={[
                        styles.title,
                        { color: activeDark ? '#f5f5f4' : '#1c1917' },
                      ]}
                    >
                      Data Akademik
                    </Text>
                    <Text
                      style={[
                        styles.subtitle,
                        { color: activeDark ? '#a8a29e' : '#78716c' },
                      ]}
                    >
                      Lengkapi identitasmu sesuai absensi sekolah untuk
                      memvalidasi peminjaman.
                    </Text>

                    <View style={styles.formGroup}>
                      {/* Nama Lengkap */}
                      <View>
                        <Text
                          style={[
                            styles.label,
                            { color: activeDark ? '#a8a29e' : '#78716c' },
                          ]}
                        >
                          NAMA LENGKAP
                        </Text>
                        <View style={styles.inputWrapper}>
                          <User
                            size={16}
                            color="#a8a29e"
                            style={styles.inputIcon}
                          />
                          <TextInput
                            value={nama}
                            onChangeText={setNama}
                            onFocus={() => setFocusedField('nama')}
                            onBlur={() => setFocusedField(null)}
                            placeholder="Sesuai Absen"
                            placeholderTextColor={
                              activeDark ? '#78716c' : '#a8a29e'
                            }
                            autoCapitalize="words"
                            returnKeyType="next"
                            onSubmitEditing={() =>
                              nisInputRef.current?.focus()
                            }
                            style={[
                              styles.input,
                              activeDark ? styles.inputDark : styles.inputLight,
                              focusedField === 'nama' &&
                                (activeDark
                                  ? styles.inputFocusedDark
                                  : styles.inputFocusedLight),
                            ]}
                          />
                        </View>
                      </View>

                      {/* NIS */}
                      <View>
                        <Text
                          style={[
                            styles.label,
                            { color: activeDark ? '#a8a29e' : '#78716c' },
                          ]}
                        >
                          NIS (NOMOR INDUK)
                        </Text>
                        <View style={styles.inputWrapper}>
                          <Hash
                            size={16}
                            color="#a8a29e"
                            style={styles.inputIcon}
                          />
                          <TextInput
                            ref={nisInputRef}
                            value={nis}
                            onChangeText={setNis}
                            onFocus={() => setFocusedField('nis')}
                            onBlur={() => setFocusedField(null)}
                            placeholder="Contoh: 10293847"
                            placeholderTextColor={
                              activeDark ? '#78716c' : '#a8a29e'
                            }
                            keyboardType="number-pad"
                            returnKeyType="next"
                            onSubmitEditing={() =>
                              kelasInputRef.current?.focus()
                            }
                            style={[
                              styles.input,
                              activeDark ? styles.inputDark : styles.inputLight,
                              focusedField === 'nis' &&
                                (activeDark
                                  ? styles.inputFocusedDark
                                  : styles.inputFocusedLight),
                            ]}
                          />
                        </View>
                      </View>

                      {/* Kelas */}
                      <View>
                        <Text
                          style={[
                            styles.label,
                            { color: activeDark ? '#a8a29e' : '#78716c' },
                          ]}
                        >
                          KELAS
                        </Text>
                        <View style={styles.inputWrapper}>
                          <GraduationCap
                            size={16}
                            color="#a8a29e"
                            style={styles.inputIcon}
                          />
                          <TextInput
                            ref={kelasInputRef}
                            value={kelas}
                            onChangeText={setKelas}
                            onFocus={() => setFocusedField('kelas')}
                            onBlur={() => setFocusedField(null)}
                            placeholder="Contoh: XII MM 1"
                            placeholderTextColor={
                              activeDark ? '#78716c' : '#a8a29e'
                            }
                            autoCapitalize="characters"
                            returnKeyType="done"
                            onSubmitEditing={handleNext}
                            style={[
                              styles.input,
                              activeDark ? styles.inputDark : styles.inputLight,
                              focusedField === 'kelas' &&
                                (activeDark
                                  ? styles.inputFocusedDark
                                  : styles.inputFocusedLight),
                            ]}
                          />
                        </View>
                      </View>
                    </View>

                    <Pressable
                      onPress={handleNext}
                      style={({ pressed }) => [
                        styles.nextBtn,
                        {
                          backgroundColor: activeDark ? '#f26500' : '#1c1917',
                        },
                        pressed && styles.btnPressed,
                      ]}
                    >
                      <Text style={styles.nextBtnText}>Berikutnya</Text>
                    </Pressable>
                  </Animated.View>
                ) : (
                  <Animated.View
                    key="step2"
                    entering={FadeInRight.duration(220)}
                    style={styles.step2Container}
                  >
                    <Text
                      style={[
                        styles.title,
                        styles.textCenter,
                        { color: activeDark ? '#f5f5f4' : '#1c1917' },
                      ]}
                    >
                      Foto Profil
                    </Text>
                    <Text
                      style={[
                        styles.subtitle,
                        styles.textCenter,
                        { color: activeDark ? '#a8a29e' : '#78716c' },
                      ]}
                    >
                      Tambahkan foto wajahmu agar admin mudah mengenali saat
                      pengambilan alat.
                    </Text>

                    {/* Avatar Preview Lingkaran + Floating Camera Button */}
                    <View style={styles.avatarSection}>
                      <Pressable
                        onPress={handlePickImage}
                        disabled={isLoading}
                        style={[
                          styles.avatarCircle,
                          activeDark
                            ? styles.avatarCircleDark
                            : styles.avatarCircleLight,
                        ]}
                      >
                        {photoUri ? (
                          <Image
                            source={{ uri: photoUri }}
                            style={styles.avatarImage}
                            contentFit="cover"
                            transition={0}
                          />
                        ) : (
                          <User
                            size={56}
                            color={activeDark ? '#57534e' : '#d6d3d1'}
                          />
                        )}
                      </Pressable>

                      <Pressable
                        onPress={handlePickImage}
                        disabled={isLoading}
                        style={({ pressed }) => [
                          styles.cameraBadgeBtn,
                          {
                            borderColor: activeDark ? '#0c0a09' : '#ffffff',
                            backgroundColor: activeDark ? '#f26500' : '#ea580c',
                          },
                          pressed && styles.btnPressed,
                          isLoading && styles.disabledOpacity,
                        ]}
                      >
                        {photoUri ? (
                          <Camera size={16} color="#ffffff" />
                        ) : (
                          <ImagePlus size={16} color="#ffffff" />
                        )}
                      </Pressable>
                    </View>

                    {/* Tombol Aksi Step 2 */}
                    <View style={styles.step2Actions}>
                      <Pressable
                        onPress={() => handleFinalize(false)}
                        disabled={isLoading || !photoUri}
                        style={({ pressed }) => [
                          styles.saveBtn,
                          !photoUri
                            ? activeDark
                              ? styles.saveBtnDisabledDark
                              : styles.saveBtnDisabledLight
                            : {
                                backgroundColor: activeDark
                                  ? '#f26500'
                                  : '#ea580c',
                              },
                          photoUri && !isLoading && pressed && styles.btnPressed,
                        ]}
                      >
                        {isLoading ? (
                          <View style={styles.loadingRow}>
                            <ActivityIndicator size="small" color="#ffffff" />
                            <Text
                              style={[styles.saveBtnText, { color: '#ffffff' }]}
                            >
                              {uploadProgress !== null && uploadProgress < 100
                                ? `Mengunggah ${uploadProgress}%...`
                                : 'Menyimpan...'}
                            </Text>
                          </View>
                        ) : (
                          <Text
                            style={[
                              styles.saveBtnText,
                              {
                                color: !photoUri
                                  ? activeDark
                                    ? '#78716c'
                                    : '#a8a29e'
                                  : '#ffffff',
                              },
                            ]}
                          >
                            Simpan & Selesai
                          </Text>
                        )}
                      </Pressable>

                      <Pressable
                        onPress={() => handleFinalize(true)}
                        disabled={isLoading}
                        style={({ pressed }) => [
                          styles.skipBtn,
                          pressed && styles.btnPressed,
                          isLoading && styles.disabledOpacity,
                        ]}
                      >
                        <Text style={styles.skipBtnText}>
                          Lewati Langkah Ini
                        </Text>
                      </Pressable>
                    </View>
                  </Animated.View>
                )}
              </View>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 384,
    borderRadius: 40,
    overflow: 'hidden',
  },
  cardDark: {
    backgroundColor: '#0c0a09',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  cardLight: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e7e5e4',
  },
  progressTrack: {
    height: 6,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  body: {
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  stepContainer: {
    flexDirection: 'column',
  },
  step2Container: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 30,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 32,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
  },
  textCenter: {
    textAlign: 'center',
  },
  formGroup: {
    gap: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    position: 'relative',
    marginTop: 6,
    justifyContent: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
  },
  input: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingRight: 16,
    paddingLeft: 44,
    fontSize: 14,
    fontWeight: '700',
  },
  inputDark: {
    borderColor: 'rgba(255, 255, 255, 0.15)',
    backgroundColor: '#141110',
    color: '#f5f5f4',
  },
  inputLight: {
    borderColor: '#e7e5e4',
    backgroundColor: '#fafaf9',
    color: '#292524',
  },
  inputFocusedDark: {
    borderColor: '#f97316',
    backgroundColor: '#181413',
  },
  inputFocusedLight: {
    borderColor: '#ea580c',
    backgroundColor: '#ffffff',
  },
  nextBtn: {
    marginTop: 32,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    paddingVertical: 14,
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  avatarSection: {
    position: 'relative',
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    height: 144,
    width: 144,
    borderRadius: 72,
    borderWidth: 4,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircleDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(249, 115, 22, 0.25)',
  },
  avatarCircleLight: {
    backgroundColor: '#f5f5f4',
    borderColor: '#fff7ed',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadgeBtn: {
    position: 'absolute',
    right: 8,
    bottom: 4,
    height: 40,
    width: 40,
    borderRadius: 20,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  step2Actions: {
    width: '100%',
    gap: 12,
  },
  saveBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    paddingVertical: 14,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveBtnDisabledDark: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  saveBtnDisabledLight: {
    backgroundColor: '#f5f5f4',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  skipBtn: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9999,
    paddingVertical: 10,
  },
  skipBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#a8a29e',
  },
  btnPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  disabledOpacity: {
    opacity: 0.5,
  },
});
