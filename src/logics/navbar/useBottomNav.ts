import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';

export type BottomNavTab = 'beranda' | 'riwayat' | 'feedback' | 'profil';

export interface BottomNavItem {
  id: BottomNavTab;
  label: string;
}

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'riwayat', label: 'Riwayat' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'profil', label: 'Profil' },
];

export function useBottomNav(initialTab: BottomNavTab = 'beranda') {
  const [activeTab, setActiveTab] = useState<BottomNavTab>(initialTab);

  const selectTab = useCallback((tab: BottomNavTab) => {
    setActiveTab((prev) => {
      if (prev === tab) return prev;
      Haptics.selectionAsync().catch(() => {});
      return tab;
    });
  }, []);

  const handleAvatarShortcut = useCallback(
    (isLoggedIn: boolean, onOpenAuth: () => void) => {
      if (!isLoggedIn) {
        onOpenAuth();
        return;
      }
      selectTab('profil');
    },
    [selectTab]
  );

  return {
    navItems: BOTTOM_NAV_ITEMS,
    activeTab,
    selectTab,
    handleAvatarShortcut,
  };
}
