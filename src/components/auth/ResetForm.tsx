import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import type { SupabaseClient } from '@supabase/supabase-js';
import { Check, Lock } from 'lucide-react-native';
import type { AuthView } from '../../logics/auth/auth.config';
import { useResetForm } from '../../logics/auth/useResetForm';
import { useTheme } from '../../context/ThemeContext';

const logoWebp = require('../../../assets/images/logo.webp');

interface ResetFormProps {
  email: string;
  recoveryClient: SupabaseClient | null;
  onSwitchView: (view: AuthView) => void;
  onSuccess: () => void;
  isDark?: boolean;
}

export default function ResetForm({
  email,
  recoveryClient,
  onSwitchView,
  onSuccess,
  isDark,
}: ResetFormProps) {
  const { isDark: themeIsDark } = useTheme();
  const activeDark = isDark ?? themeIsDark;

  const {
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    isSaving,
    handleSavePassword,
  } = useResetForm({ email, recoveryClient, onSwitchView, onSuccess });

  const [focusedField, setFocusedField] = useState<'new' | 'confirm' | null>(
    null
  );
  const confirmInputRef = useRef<TextInput>(null);

  return (
    <View style={styles.container}>
      {/* Logo Badge */}
      <View
        style={[
          styles.logoBadge,
          activeDark ? styles.logoBadgeDark : styles.logoBadgeLight,
        ]}
      >
        <Image
          source={logoWebp}
          style={styles.logoImage}
          contentFit="contain"
          cachePolicy="memory-disk"
          transition={0}
        />
      </View>

      {/* Judul & Subjudul */}
      <Text
        style={[
          styles.title,
          { color: activeDark ? '#f5f5f4' : '#1c1917' },
        ]}
      >
        Sandi Baru
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: activeDark ? '#a8a29e' : '#78716c' },
        ]}
      >
        Silakan buat kata sandi baru untuk akun Anda.
      </Text>

      {/* Form Input */}
      <View style={styles.formGroup}>
        {/* Kata Sandi Baru */}
        <View>
          <Text
            style={[
              styles.label,
              { color: activeDark ? '#a8a29e' : '#78716c' },
            ]}
          >
            KATA SANDI BARU
          </Text>
          <View style={styles.inputWrapper}>
            <Lock size={16} color="#a8a29e" style={styles.inputIcon} />
            <TextInput
              value={newPassword}
              onChangeText={setNewPassword}
              onFocus={() => setFocusedField('new')}
              onBlur={() => setFocusedField(null)}
              secureTextEntry={!showPassword}
              editable={!isSaving}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Minimal 6 karakter"
              placeholderTextColor={activeDark ? '#78716c' : '#a8a29e'}
              returnKeyType="next"
              onSubmitEditing={() => confirmInputRef.current?.focus()}
              style={[
                styles.input,
                activeDark ? styles.inputDark : styles.inputLight,
                focusedField === 'new' &&
                  (activeDark
                    ? styles.inputFocusedDark
                    : styles.inputFocusedLight),
                isSaving && styles.disabledOpacity,
              ]}
            />
          </View>
        </View>

        {/* Ulangi Sandi Baru */}
        <View>
          <Text
            style={[
              styles.label,
              { color: activeDark ? '#a8a29e' : '#78716c' },
            ]}
          >
            ULANGI SANDI BARU
          </Text>
          <View style={styles.inputWrapper}>
            <Lock size={16} color="#a8a29e" style={styles.inputIcon} />
            <TextInput
              ref={confirmInputRef}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setFocusedField('confirm')}
              onBlur={() => setFocusedField(null)}
              secureTextEntry={!showPassword}
              editable={!isSaving}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Ketik ulang sandi"
              placeholderTextColor={activeDark ? '#78716c' : '#a8a29e'}
              returnKeyType="done"
              onSubmitEditing={handleSavePassword}
              style={[
                styles.input,
                activeDark ? styles.inputDark : styles.inputLight,
                focusedField === 'confirm' &&
                  (activeDark
                    ? styles.inputFocusedDark
                    : styles.inputFocusedLight),
                isSaving && styles.disabledOpacity,
              ]}
            />
          </View>
        </View>

        {/* Checkbox Tampilkan Sandi */}
        <Pressable
          onPress={() => setShowPassword(!showPassword)}
          disabled={isSaving}
          hitSlop={8}
          style={styles.checkboxRow}
        >
          <View
            style={[
              styles.checkboxBox,
              showPassword
                ? {
                    backgroundColor: activeDark ? '#f26500' : '#ea580c',
                    borderColor: activeDark ? '#f26500' : '#ea580c',
                  }
                : activeDark
                  ? styles.checkboxBoxDark
                  : styles.checkboxBoxLight,
            ]}
          >
            {showPassword && <Check size={12} color="#ffffff" strokeWidth={3} />}
          </View>
          <Text
            style={[
              styles.checkboxLabel,
              { color: activeDark ? '#a8a29e' : '#57534e' },
            ]}
          >
            Tampilkan sandi
          </Text>
        </Pressable>

        {/* Tombol Simpan */}
        <Pressable
          onPress={handleSavePassword}
          disabled={isSaving}
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: activeDark ? '#f26500' : '#ea580c' },
            isSaving && styles.disabledOpacity,
            !isSaving && pressed && styles.btnPressed,
          ]}
        >
          {isSaving ? (
            <>
              <ActivityIndicator size="small" color="#ffffff" />
              <Text style={styles.submitBtnText}>Menyimpan & Masuk...</Text>
            </>
          ) : (
            <>
              <Check size={16} color="#ffffff" />
              <Text style={styles.submitBtnText}>Simpan Sandi & Masuk</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  logoBadge: {
    alignSelf: 'center',
    marginBottom: 16,
    height: 56,
    width: 56,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeDark: {
    borderColor: 'rgba(249, 115, 22, 0.30)',
    backgroundColor: 'rgba(249, 115, 22, 0.12)',
  },
  logoBadgeLight: {
    borderColor: 'rgba(234, 88, 12, 0.22)',
    backgroundColor: 'rgba(234, 88, 12, 0.10)',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    textAlign: 'center',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  formGroup: {
    gap: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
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
    paddingVertical: 12,
    paddingRight: 16,
    paddingLeft: 44,
    fontSize: 12,
  },
  inputDark: {
    borderColor: 'rgba(255, 255, 255, 0.15)',
    backgroundColor: '#141110',
    color: '#f5f5f4',
  },
  inputLight: {
    borderColor: '#e7e5e4',
    backgroundColor: '#fafaf9',
    color: '#1c1917',
  },
  inputFocusedDark: {
    borderColor: '#f97316',
    backgroundColor: '#181413',
  },
  inputFocusedLight: {
    borderColor: '#ea580c',
    backgroundColor: '#ffffff',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -4,
    marginBottom: 4,
  },
  checkboxBox: {
    height: 16,
    width: 16,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.20)',
  },
  checkboxBoxLight: {
    backgroundColor: '#ffffff',
    borderColor: '#d6d3d1',
  },
  checkboxLabel: {
    fontSize: 12,
  },
  submitBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 9999,
    paddingVertical: 14,
  },
  submitBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  btnPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  disabledOpacity: {
    opacity: 0.6,
  },
});
