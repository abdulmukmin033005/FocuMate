import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { useAppLifecycle } from '../hooks/useAppLifecycle';
import { useNotifications } from '../pertemuan 11/useNotifications';
import { UserProvider } from '../state/UserContext';

function RootNavigator() {
  const { isAuthenticated, loading } = useAuth();
  useNotifications();
  useAppLifecycle();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0F172A',
        }}
      >
        <ActivityIndicator
          size="large"
          color="#38BDF8"
          accessibilityLabel="Memeriksa sesi login"
        />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="home" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="timer" />
        <Stack.Screen name="tasks" />
        <Stack.Screen name="motivation" />
        <Stack.Screen name="diary" />
        <Stack.Screen name="users" />
        <Stack.Screen name="location" />
        <Stack.Screen name="explore" />
        <Stack.Screen name="document-picker" />
        <Stack.Screen name="camera" />
        <Stack.Screen name="battery" />
        <Stack.Screen name="push" />
        <Stack.Screen name="pengingat" />
        <Stack.Screen name="demomd6" />
      </Stack.Protected>

      
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="index" />
        <Stack.Screen name="note" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <UserProvider>
          <RootNavigator />
        </UserProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
