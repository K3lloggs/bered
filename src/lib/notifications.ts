import Constants from 'expo-constants';

// Expo Go cannot register for or receive push notifications (SDK throws on Android).
// In Expo Go this returns null so the intake flow runs uninterrupted during dev.
// In a real build, replace the body with expo-notifications registration.
const isExpoGo = Constants.appOwnership === 'expo';

export async function registerForPushNotifications(): Promise<string | null> {
  if (isExpoGo) {
    console.warn('[notifications] Skipped — push is unavailable in Expo Go. Build a dev/standalone app to test.');
    return null;
  }
  // TODO: real registration in a dev/standalone build:
  // import * as Notifications from 'expo-notifications';
  // const { status } = await Notifications.requestPermissionsAsync();
  // if (status !== 'granted') return null;
  // const token = await Notifications.getExpoPushTokenAsync({
  //   projectId: Constants.expoConfig?.extra?.eas?.projectId,
  // });
  // return token.data;
  return null;
}
