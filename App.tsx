import React, { useEffect } from "react";
import { NavigationContainer, createNavigationContainerRef } from "@react-navigation/native";
import notifee, { EventType } from '@notifee/react-native';
import * as Notifications from "expo-notifications";
import { setupNotificationChannel } from "./src/services/notificationService";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";

// ─── Show notifications in foreground ────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const navigationRef = createNavigationContainerRef<any>();

export default function App() {
  useEffect(() => {
    // Set up Android notification channel for legacy medication reminders
    setupNotificationChannel();

    // ── Handle App Opened From Background Notification ──
    async function checkInitialNotification() {
      const initialNotification = await notifee.getInitialNotification();

      if (initialNotification?.notification?.android?.category === 'alarm') {
        const { notification } = initialNotification;
        setTimeout(() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('AlarmScreen', {
              notificationId: notification.id,
              medicine: notification.data?.medicine,
            });
          }
        }, 500);
      }
    }
    checkInitialNotification();

    // ── Handle Notification Delivered While App is Active ──
    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.DELIVERED && detail.notification?.android?.category === 'alarm') {
        if (navigationRef.isReady()) {
          navigationRef.navigate('AlarmScreen', {
            notificationId: detail.notification.id,
            medicine: detail.notification.data?.medicine,
          });
        }
      }
    });

    return unsubscribe;
  }, []);

  return (
    <AuthProvider>
      <NavigationContainer ref={navigationRef}>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}