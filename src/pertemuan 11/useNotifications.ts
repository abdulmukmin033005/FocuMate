import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { registerForPushNotifications, savePushToken } from './notificationService';


const ROUTES: Record<string, string> = {
  tasks: '/tasks',
  timer: '/timer',
  profile: '/profile',
  demomd6: '/demomd6',
};

function routeToMissionScreen(screen: unknown): string {
  const key = typeof screen === 'string' ? screen.replace(/^\//, '') : '';
  return ROUTES[key] ?? '/demomd6';
}

export function useNotifications() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const lastResponse = Notifications.useLastNotificationResponse();

  
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    let cancelled = false;

    registerForPushNotifications()
      .then(async (token) => {
        if (!cancelled && token) await savePushToken(user.id, token);
      })
      .catch((e) => {
        if (!cancelled) console.warn('Registrasi push gagal:', e);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  
  useEffect(() => {
    const sub = Notifications.addNotificationReceivedListener((n) => {
      console.log('Notifikasi masuk:', n.request.content.data);
    });
    return () => sub.remove();
  }, []);

  
  useEffect(() => {
    if (!isAuthenticated || !lastResponse) return;
    if (lastResponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;

    const screen = lastResponse.notification.request.content.data?.screen;
    router.push(routeToMissionScreen(screen) as never);
    Notifications.clearLastNotificationResponse();
  }, [lastResponse, isAuthenticated, router]);
}