import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initOneSignal } from '../lib/onesignal';
import { AuthProvider } from '../context/AuthContext';
import { CamHubAlertHost } from '../lib/CustomSwal';
import * as Haptics from 'expo-haptics';

// Matikan semua efek getar haptic di seluruh tombol aplikasi
const noopHaptic = async () => {};
(Haptics as { selectionAsync: () => Promise<void> }).selectionAsync = noopHaptic;
(Haptics as { impactAsync: () => Promise<void> }).impactAsync = noopHaptic;
(Haptics as { notificationAsync: () => Promise<void> }).notificationAsync = noopHaptic;

export default function RootLayout() {
  useEffect(() => {
    initOneSignal();
  }, []);

  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#080707' },
          animation: 'fade',
        }}
      />
      <CamHubAlertHost />
    </AuthProvider>
  );
}
