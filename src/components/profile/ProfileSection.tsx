import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  Camera,
  CreditCard,
  GraduationCap,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Palette,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useProfileActions } from '../../logics/profile/useProfileActions';
import {
  DEFAULT_AVATAR_FRAME,
  type AvatarFrameId,
} from '../../utils/avatarFrames';
import FramedAvatar from '../common/FramedAvatar';
import AvatarFrameModal from './AvatarFrameModal';
import ChangePasswordModal from './ChangePasswordModal';

interface ProfileSectionProps {
  onOpenAuth: () => void;
}

export default function ProfileSection({ onOpenAuth }: ProfileSectionProps) {
  const auth = useAuth() as ReturnType<typeof useAuth> & {
    refreshProfile?: () => Promise<void>;
  };
  const { user, profile, signOut, refreshProfile } = auth;
  const { isDark } = useTheme();

  const [editName, setEditName] = useState(profile?.nama_lengkap || '');
  const [selectedFrame, setSelectedFrame] = useState<AvatarFrameId>(
    (user?.user_metadata?.avatar_frame as AvatarFrameId) || DEFAULT_AVATAR_FRAME
  );
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isFrameModalOpen, setIsFrameModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  useEffect(() => {
    setEditName(profile?.nama_lengkap || '');
  }, [profile?.nama_lengkap]);

  useEffect(() => {
    const saved = user?.user_metadata?.avatar_frame as AvatarFrameId | undefined;
    if (saved) setSelectedFrame(saved);
  }, [user?.user_metadata?.avatar_frame]);

  const {
    isUploadingPhoto,
    isSendingResetOtp,
    isDeletingAccount,
    handlePickAndUploadAvatar,
    handleSaveName,
    handleSendPasswordResetOtp,
    handleConfirmLogout,
    handleConfirmDeleteAccount,
  } = useProfileActions({
    userId: user?.id ?? null,
    userEmail: user?.email ?? null,
    currentName: profile?.nama_lengkap || '',
    oldPublicId: profile?.foto_public_id ?? null,
    onRefreshProfile: refreshProfile,
    onSignOut: signOut,
  });

  // Animasi radial 2 tombol aksi di sekitar avatar (Ganti Foto & Ganti Bingkai)
  const menuProgress = useSharedValue(0);

  useEffect(() => {
    menuProgress.value = isAvatarMenuOpen
      ? withSpring(1, { damping: 15, stiffness: 260 })
      : withTiming(0, { duration: 160 });
  }, [isAvatarMenuOpen, menuProgress]);

  const cameraOrbitStyle = useAnimatedStyle(() => ({
    opacity: menuProgress.value,
    transform: [
      { translateX: menuProgress.value * 32 },
      { translateY: menuProgress.value * -36 },
      { scale: 0.5 + menuProgress.value * 0.5 },
    ],
  }));

  const frameOrbitStyle = useAnimatedStyle(() => ({
    opacity: menuProgress.value,
    transform: [
      { translateX: menuProgress.value * -40 },
      { translateY: menuProgress.value * 16 },
      { scale: 0.5 + menuProgress.value * 0.5 },
    ],
  }));

  const triggerSpinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${menuProgress.value * 90}deg` }],
  }));

  // Mode Tamu (Belum Login)
  if (!user) {
    return (
      <View style={styles.screenCenterWrap}>
        <View style={styles.outsideHeader}>
          <View>
            <Text
              style={[
                styles.eyebrow,
                { color: isDark ? '#FB923C' : '#EA580C' },
              ]}
            >
              IDENTITAS ANGGOTA LAB
            </Text>
            <Text
              style={[
                styles.heading,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            >
              Profil Saya
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.guestCard,
            isDark ? styles.cardDark : styles.cardLight,
          ]}
        >
          <View
            style={[
              styles.guestIconBox,
              isDark ? styles.guestIconDark : styles.guestIconLight,
            ]}
          >
            <User size={26} color="#F26500" />
          </View>

          <Text
            style={[
              styles.guestTitle,
              { color: isDark ? '#F5F5F4' : '#1C1917' },
            ]}
          >
            Profil Pengguna
          </Text>
          <Text
            style={[
              styles.guestSub,
              { color: isDark ? '#A8A29E' : '#57534E' },
            ]}
          >
            Masuk akun untuk melihat kartu anggota, NIS, kelas, serta mengatur
            foto dan bingkai profilmu.
          </Text>

          <Pressable
            onPress={onOpenAuth}
            style={({ pressed }) => [
              styles.loginBtn,
              pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
            ]}
          >
            <LogIn size={15} color="#FFFFFF" />
            <Text style={styles.loginBtnText}>Masuk / Daftar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const canResetPassword = Boolean(
    user.identities?.some((id) => id.provider === 'email') ||
      user.app_metadata?.provider === 'email'
  );

  const avatarInitial = (
    profile?.nama_lengkap ||
    user.email ||
    'U'
  ).charAt(0);

  return (
    <View style={styles.screenCenterWrap}>
      {/* JUDUL DI POJOK KIRI ATAS TEPAT DI ATAS CARD (SAMA SEPERTI RIWAYAT) */}
      <View style={styles.outsideHeader}>
        <View>
          <Text
            style={[
              styles.eyebrow,
              { color: isDark ? '#FB923C' : '#EA580C' },
            ]}
          >
            IDENTITAS ANGGOTA LAB
          </Text>
          <Text
            style={[
              styles.heading,
              { color: isDark ? '#F5F5F4' : '#1C1917' },
            ]}
          >
            Profil Saya
          </Text>
        </View>
      </View>

      {/* CARD UTAMA PROFIL DI TENGAH */}
      <View
        style={[
          styles.mainCard,
          isDark ? styles.cardDark : styles.cardLight,
        ]}
      >
        {/* AVATAR + BINGKAI SVG + TOMBOL RADIAL */}
        <View style={styles.avatarArea}>
          <View style={styles.avatarContainer}>
            <Pressable
              onPress={() => setIsAvatarMenuOpen((prev) => !prev)}
              disabled={isUploadingPhoto}
            >
              <FramedAvatar
                size={90}
                strokeWidth={3.5}
                frameId={selectedFrame}
                avatarUrl={profile?.foto_url}
                initial={avatarInitial}
                isDark={isDark}
              />

              {isUploadingPhoto && (
                <View style={styles.uploadOverlay}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                </View>
              )}
            </Pressable>

            {/* Tombol Orbit 1: Ganti Foto Profil */}
            <Animated.View
              pointerEvents={isAvatarMenuOpen ? 'auto' : 'none'}
              style={[styles.orbitPos, cameraOrbitStyle]}
            >
              <Pressable
                onPress={() => {
                  setIsAvatarMenuOpen(false);
                  handlePickAndUploadAvatar();
                }}
                style={[
                  styles.orbitBtn,
                  isDark ? styles.orbitBtnDark : styles.orbitBtnLight,
                ]}
              >
                <Camera size={14} color={isDark ? '#FB923C' : '#EA580C'} />
              </Pressable>
            </Animated.View>

            {/* Tombol Orbit 2: Ganti Bingkai Profil */}
            <Animated.View
              pointerEvents={isAvatarMenuOpen ? 'auto' : 'none'}
              style={[styles.orbitPos, frameOrbitStyle]}
            >
              <Pressable
                onPress={() => {
                  setIsAvatarMenuOpen(false);
                  setIsFrameModalOpen(true);
                }}
                style={[
                  styles.orbitBtn,
                  isDark ? styles.orbitBtnDark : styles.orbitBtnLight,
                ]}
              >
                <Palette size={14} color={isDark ? '#F5F5F4' : '#1C1917'} />
              </Pressable>
            </Animated.View>

            {/* Tombol Utama Pojok Kanan Bawah Avatar */}
            <Pressable
              onPress={() => setIsAvatarMenuOpen((prev) => !prev)}
              style={[
                styles.triggerBtn,
                {
                  borderColor: isDark ? '#0C0A09' : '#FFFFFF',
                  backgroundColor: isAvatarMenuOpen ? '#44403C' : '#EA580C',
                },
              ]}
            >
              <Animated.View style={triggerSpinStyle}>
                {isAvatarMenuOpen ? (
                  <X size={13} color="#FFFFFF" />
                ) : (
                  <Sparkles size={13} color="#FFFFFF" />
                )}
              </Animated.View>
            </Pressable>
          </View>

          {/* EDIT NAMA LENGKAP */}
          <View style={styles.nameInputWrap}>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              onBlur={async () => {
                const ok = await handleSaveName(editName);
                if (!ok) setEditName(profile?.nama_lengkap || '');
              }}
              onSubmitEditing={async () => {
                const ok = await handleSaveName(editName);
                if (!ok) setEditName(profile?.nama_lengkap || '');
              }}
              returnKeyType="done"
              placeholder="Masukkan nama..."
              placeholderTextColor="#78716C"
              style={[
                styles.nameInput,
                isDark ? styles.nameInputDark : styles.nameInputLight,
              ]}
            />
            <Pencil
              size={12.5}
              color="#A8A29E"
              style={styles.namePencilIcon}
            />
          </View>

          <View style={styles.activeBadgeRow}>
            <ShieldCheck size={13} color="#10B981" />
            <Text
              style={[
                styles.activeBadgeText,
                { color: isDark ? '#A8A29E' : '#57534E' },
              ]}
            >
              Siswa Aktif
            </Text>
          </View>
        </View>

        {/* DATA AKADEMIK READ-ONLY */}
        <View style={styles.infoGroup}>
          <View>
            <Text style={styles.fieldLabel}>EMAIL</Text>
            <View
              style={[
                styles.readonlyBox,
                isDark ? styles.readonlyDark : styles.readonlyLight,
              ]}
            >
              <Mail size={14} color="#A8A29E" />
              <Text
                numberOfLines={1}
                style={[
                  styles.readonlyText,
                  { color: isDark ? '#E7E5E4' : '#44403C' },
                ]}
              >
                {user.email}
              </Text>
            </View>
          </View>

          <View style={styles.twoColRow}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>NIS</Text>
              <View
                style={[
                  styles.readonlyBox,
                  isDark ? styles.readonlyDark : styles.readonlyLight,
                ]}
              >
                <CreditCard size={14} color="#A8A29E" />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.readonlyText,
                    { color: isDark ? '#E7E5E4' : '#44403C' },
                  ]}
                >
                  {profile?.nis || '-'}
                </Text>
              </View>
            </View>

            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>KELAS</Text>
              <View
                style={[
                  styles.readonlyBox,
                  isDark ? styles.readonlyDark : styles.readonlyLight,
                ]}
              >
                <GraduationCap size={14} color="#A8A29E" />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.readonlyText,
                    { color: isDark ? '#E7E5E4' : '#44403C' },
                  ]}
                >
                  {profile?.kelas || '-'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* GARIS PEMISAH + TOMBOL AKSI AKUN */}
        <View
          style={[
            styles.footerActions,
            {
              borderTopColor: isDark
                ? 'rgba(255, 255, 255, 0.10)'
                : '#F5F5F4',
            },
          ]}
        >
          {canResetPassword && (
            <Pressable
              onPress={async () => {
                const sent = await handleSendPasswordResetOtp();
                if (sent) setIsPasswordModalOpen(true);
              }}
              disabled={isSendingResetOtp}
              style={({ pressed }) => [
                styles.actionBtn,
                isDark ? styles.resetBtnDark : styles.resetBtnLight,
                pressed && { transform: [{ scale: 0.97 }], opacity: 0.88 },
              ]}
            >
              {isSendingResetOtp ? (
                <ActivityIndicator size="small" color="#F26500" />
              ) : (
                <>
                  <KeyRound
                    size={14}
                    color={isDark ? '#FB923C' : '#EA580C'}
                  />
                  <Text
                    style={[
                      styles.actionBtnText,
                      { color: isDark ? '#FB923C' : '#EA580C' },
                    ]}
                  >
                    Reset Kata Sandi
                  </Text>
                </>
              )}
            </Pressable>
          )}

          <Pressable
            onPress={handleConfirmLogout}
            style={({ pressed }) => [
              styles.actionBtn,
              isDark ? styles.logoutBtnDark : styles.logoutBtnLight,
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.88 },
            ]}
          >
            <LogOut size={14} color={isDark ? '#E7E5E4' : '#44403C'} />
            <Text
              style={[
                styles.actionBtnText,
                { color: isDark ? '#E7E5E4' : '#44403C' },
              ]}
            >
              Keluar Akun
            </Text>
          </Pressable>

          <Pressable
            onPress={handleConfirmDeleteAccount}
            disabled={isDeletingAccount}
            style={({ pressed }) => [
              styles.actionBtn,
              isDark ? styles.deleteBtnDark : styles.deleteBtnLight,
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.88 },
            ]}
          >
            {isDeletingAccount ? (
              <ActivityIndicator size="small" color="#F43F5E" />
            ) : (
              <>
                <Trash2 size={14} color={isDark ? '#FB7185' : '#E11D48'} />
                <Text
                  style={[
                    styles.actionBtnText,
                    { color: isDark ? '#FB7185' : '#E11D48' },
                  ]}
                >
                  Hapus Akun
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>

      {/* MODAL BINGKAI PROFIL */}
      <AvatarFrameModal
        isOpen={isFrameModalOpen}
        onClose={() => setIsFrameModalOpen(false)}
        currentFrame={selectedFrame}
        onSaved={(newFrame) => setSelectedFrame(newFrame)}
        avatarUrl={profile?.foto_url}
        avatarInitial={avatarInitial}
        isDark={isDark}
      />

      {/* MODAL RESET KATA SANDI OTP */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        email={user.email || ''}
        isDark={isDark}
      />
    </View>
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
    marginBottom: 10,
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
  guestCard: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
  },
  guestIconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  guestIconDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderColor: 'rgba(242, 101, 0, 0.30)',
  },
  guestIconLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  guestTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  guestSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
    maxWidth: 280,
  },
  loginBtn: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EA580C',
    paddingHorizontal: 24,
    paddingVertical: 11.5,
    borderRadius: 999,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  mainCard: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  cardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  avatarArea: {
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 45,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitPos: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    zIndex: 10,
  },
  orbitBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitBtnDark: {
    backgroundColor: '#1E1A18',
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  orbitBtnLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  triggerBtn: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    zIndex: 20,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameInputWrap: {
    width: '100%',
    maxWidth: 240,
    position: 'relative',
    justifyContent: 'center',
  },
  nameInput: {
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 26,
    fontSize: 14.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  nameInputDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
    color: '#F5F5F4',
  },
  nameInputLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
    color: '#1C1917',
  },
  namePencilIcon: {
    position: 'absolute',
    right: 9,
  },
  activeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoGroup: {
    gap: 10,
  },
  fieldLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#A8A29E',
    letterSpacing: 0.7,
    marginLeft: 2,
    marginBottom: 3,
  },
  readonlyBox: {
    height: 39,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  readonlyDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  readonlyLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  readonlyText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCol: {
    flex: 1,
  },
  footerActions: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 8,
  },
  actionBtn: {
    height: 40,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  resetBtnDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderColor: 'rgba(242, 101, 0, 0.28)',
  },
  resetBtnLight: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  logoutBtnDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  logoutBtnLight: {
    backgroundColor: '#F5F5F4',
    borderColor: '#E7E5E4',
  },
  deleteBtnDark: {
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    borderColor: 'rgba(244, 63, 94, 0.28)',
  },
  deleteBtnLight: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  actionBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
