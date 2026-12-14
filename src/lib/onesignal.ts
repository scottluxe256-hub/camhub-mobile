import { NativeModules, TurboModuleRegistry } from 'react-native';

const oneSignalAppId = process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID ?? '';

let isInitialized = false;

function hasNativeOneSignal(): boolean {
  try {
    return Boolean(
      TurboModuleRegistry.get('OneSignal') || NativeModules.OneSignal
    );
  } catch {
    return false;
  }
}

function getOneSignalModule() {
  if (!oneSignalAppId || !hasNativeOneSignal()) return null;
  try {
    return require('react-native-onesignal').OneSignal;
  } catch {
    return null;
  }
}

export function initOneSignal() {
  if (isInitialized) return;
  const OneSignal = getOneSignalModule();
  if (!OneSignal) return;

  OneSignal.initialize(oneSignalAppId);
  OneSignal.Notifications.requestPermission(true);
  OneSignal.User.pushSubscription.optIn();
  isInitialized = true;
}

export function bindOneSignalUser(userId: string) {
  const OneSignal = getOneSignalModule();
  if (!OneSignal || !userId) return;

  initOneSignal();
  OneSignal.login(userId);
}

export function unbindOneSignalUser() {
  const OneSignal = getOneSignalModule();
  if (!OneSignal) return;

  OneSignal.logout();
}
