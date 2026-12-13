import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { initOneSignal } from '../lib/onesignal';
import { AuthProvider } from '../context/AuthContext';
import { CamHubAlertHost } from '../lib/CustomSwal';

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
