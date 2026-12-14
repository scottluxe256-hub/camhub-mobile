import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Toast } from '../../lib/CustomSwal';
import {
  getTimeGreeting,
  type HeroSlideItem,
} from '../../logics/home/useHeroCarousel';
import type { CameraItem } from '../../logics/katalog/katalog.config';
import { useBottomNav } from '../../logics/navbar/useBottomNav';
import {
  DEFAULT_AVATAR_FRAME,
  subscribeAvatarFrameChanged,
  type AvatarFrameId,
} from '../../utils/avatarFrames';
import FramedAvatar from '../common/FramedAvatar';
import ThemeToggleButton from '../common/ThemeToggleButton';
import FeedbackSection from '../feedback/FeedbackSection';
import BookingModal from '../katalog/BookingModal';
import KatalogSection from '../katalog/KatalogSection';
import BottomDynamicNavbar from '../navbar/BottomDynamicNavbar';
import NotificationBell from '../notifications/NotificationBell';
import ProfileSection from '../profile/ProfileSection';
import RiwayatSection from '../riwayat/RiwayatSection';
import AturanDendaModal from './AturanDendaModal';
import HeroBannerCarousel from './HeroBannerCarousel';

interface MainHomeScreenProps {
  onOpenAuth: () => void;
}

export default function MainHomeScreen({ onOpenAuth }: MainHomeScreenProps) {
  const { user, profile } = useAuth();
  const { isDark } = useTheme();
  const { activeTab, selectTab, handleAvatarShortcut } = useBottomNav('beranda');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCamera, setSelectedCamera] = useState<CameraItem | null>(null);
  const [isDendaModalOpen, setIsDendaModalOpen] = useState(false);

  const [avatarFrame, setAvatarFrame] = useState<AvatarFrameId>(
    (user?.user_metadata?.avatar_frame as AvatarFrameId) || DEFAULT_AVATAR_FRAME
  );

  useEffect(() => {
    const saved = user?.user_metadata?.avatar_frame as AvatarFrameId | undefined;
    setAvatarFrame(saved || DEFAULT_AVATAR_FRAME);
  }, [user?.user_metadata?.avatar_frame]);

  useEffect(() => {
    return subscribeAvatarFrameChanged((nextFrame) => {
      setAvatarFrame(nextFrame);
    });
  }, []);

  const greetingLabel = useMemo(() => getTimeGreeting(), []);

  const avatarUrl =
    (profile as { avatar_url?: string | null; foto_url?: string | null } | null)
      ?.foto_url ??
    (profile as { avatar_url?: string | null } | null)?.avatar_url ??
    null;

  const displayName =
    profile?.nama_lengkap ||
    (user?.email ? user.email.split('@')[0] : 'Sobat Studio');

  const handleSlideAction = (slide: HeroSlideItem) => {
    if (slide.actionType === 'denda') {
      setIsDendaModalOpen(true);
      return;
    }

    if (slide.actionType === 'riwayat') {
      if (!user) {
        onOpenAuth();
        return;
      }
      selectTab('riwayat');
      return;
    }

    Toast.fire({
      icon: 'info',
      title: 'Pilih unit di bawah untuk mulai peminjaman.',
    });
  };

  const handleSelectCameraForBooking = (camera: CameraItem) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    setSelectedCamera(camera);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? '#080707' : '#FAFAF9' },
      ]}
    >
      {/* HEADER ATAS */}
      <View style={styles.headerRow}>
        <View style={styles.greetingBox}>
          <Text
            style={[
              styles.greetingSub,
              { color: isDark ? '#A8A29E' : '#78716C' },
            ]}
          >
            {greetingLabel}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.greetingName,
              { color: isDark ? '#F26500' : '#EA580C' },
            ]}
          >
            {displayName}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <NotificationBell
            userId={user?.id ?? null}
            userEmail={user?.email ?? null}
            onRequireAuth={onOpenAuth}
            onNotificationClick={() => selectTab('riwayat')}
          />

          <ThemeToggleButton />

          {/* FOTO PROFIL + BINGKAI SVG DI POJOK KANAN ATAS */}
          <Pressable
            onPress={() => handleAvatarShortcut(Boolean(user), onOpenAuth)}
            hitSlop={8}
            accessibilityLabel="Shortcut profil pengguna"
            style={({ pressed }) => [
              styles.avatarBtn,
              pressed && styles.pressed,
            ]}
          >
            <FramedAvatar
              size={40}
              strokeWidth={2.5}
              frameId={avatarFrame}
              avatarUrl={avatarUrl}
              initial={displayName}
              isGuest={!user}
              isActive={activeTab === 'profil'}
              isDark={isDark}
            />
          </Pressable>
        </View>
      </View>

      {/* KONTEN UTAMA */}
      {activeTab === 'beranda' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.homeScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* SEARCH PILL FULL-WIDTH */}
          <View
            style={[
              styles.searchInputWrap,
              isDark ? styles.searchDark : styles.searchLight,
            ]}
          >
            <Search
              size={16}
              color={
                searchQuery
                  ? '#F26500'
                  : isDark
                    ? '#78716C'
                    : '#A8A29E'
              }
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Cari kamera, lensa, alat..."
              placeholderTextColor={isDark ? '#78716C' : '#A8A29E'}
              returnKeyType="search"
              style={[
                styles.searchInput,
                { color: isDark ? '#F5F5F4' : '#1C1917' },
              ]}
            />
            {searchQuery.length > 0 && (
              <Pressable
                onPress={() => setSearchQuery('')}
                hitSlop={8}
                style={styles.clearSearchBtn}
              >
                <X size={14} color={isDark ? '#A8A29E' : '#57534E'} />
              </Pressable>
            )}
          </View>

          {/* HERO BANNER CAROUSEL */}
          <HeroBannerCarousel onSlideAction={handleSlideAction} />

          {/* 4 KATEGORI TOGGLE + GRID 2 KOLOM KATALOG REALTIME */}
          <KatalogSection
            searchQuery={searchQuery}
            onResetSearch={() => setSearchQuery('')}
            onSelectCamera={handleSelectCameraForBooking}
          />
        </ScrollView>
      ) : activeTab === 'riwayat' ? (
        <RiwayatSection
          onOpenAuth={onOpenAuth}
          onGoToBeranda={() => selectTab('beranda')}
        />
      ) : activeTab === 'feedback' ? (
        <FeedbackSection onOpenAuth={onOpenAuth} />
      ) : (
        <ProfileSection onOpenAuth={onOpenAuth} />
      )}

      {/* MODAL PEMINJAMAN & STRUK */}
      <BookingModal
        isOpen={Boolean(selectedCamera)}
        camera={selectedCamera}
        onClose={() => setSelectedCamera(null)}
      />

      {/* MODAL ATURAN DENDA DARI BANNER */}
      <AturanDendaModal
        visible={isDendaModalOpen}
        onClose={() => setIsDendaModalOpen(false)}
      />

      {/* FLOATING DYNAMIC ISLAND BOTTOM NAVBAR */}
      <BottomDynamicNavbar activeTab={activeTab} onSelectTab={selectTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 52,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  greetingBox: {
    flex: 1,
  },
  greetingSub: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  greetingName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.93 }],
    opacity: 0.88,
  },
  homeScrollContent: {
    paddingBottom: 116,
    gap: 16,
  },
  searchInputWrap: {
    width: '100%',
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  searchDark: {
    backgroundColor: '#120F0E',
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  searchLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    paddingVertical: 0,
  },
  clearSearchBtn: {
    padding: 4,
  },
});
