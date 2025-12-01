import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { Stack, useNavigationContainerRef } from 'expo-router';
import { Suspense, useEffect } from 'react';
import { ActivityIndicator, Platform } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { openDatabaseSync, SQLiteProvider } from 'expo-sqlite';

import { isRunningInExpoGo } from 'expo';

import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '@/drizzle/migrations';
import { COLORS } from '@/utils/Colors';
import * as Sentry from '@sentry/react-native';
import { ShareIntentProvider } from 'expo-share-intent';

const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: !isRunningInExpoGo(),
});

Sentry.init({
  dsn: 'https://f7e3f6defa79834b29572e6f9ccd6791@o4508883894665216.ingest.de.sentry.io/4510444820299856',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,

  // Configure Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1,
  integrations: [
    navigationIntegration,
    Sentry.mobileReplayIntegration(),
    Sentry.feedbackIntegration(),
  ],

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

const DATABASE_NAME = 'pocket';

const Layout = () => {
  const { isSignedIn } = useAuth();
  const db = openDatabaseSync(DATABASE_NAME);
  useDrizzleStudio(db);

  return (
    <Stack>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="(modal)/success"
        options={{
          headerShown: false,
          presentation: 'formSheet',
          sheetAllowedDetents: [0.5, 1],
          sheetGrabberVisible: false,
          headerShadowVisible: false,
          contentStyle: { height: '100%' },
        }}
      />

      <Stack.Screen
        name="(modal)/add-url"
        options={{
          headerShown: false,
          presentation: 'formSheet',
          title: '',
          sheetAllowedDetents: Platform.OS === 'ios' ? [0.5, 1] : [1],
          sheetGrabberVisible: false,
          headerShadowVisible: false,
          contentStyle: { height: '100%' },
        }}
      />

      <Stack.Screen
        name="saves/[id]"
        options={{
          title: '',
          headerBackTitle: 'Saves',
          headerTintColor: COLORS.textDark,
        }}
      />
    </Stack>
  );
};

const RootLayout = () => {
  const expodb = openDatabaseSync(DATABASE_NAME);
  const db = drizzle(expodb);

  const ref = useNavigationContainerRef();
  const { success, error } = useMigrations(db, migrations);

  console.log('RootLayout error', error);
  console.log('RootLayout success', success);

  useEffect(() => {
    if (ref) {
      navigationIntegration.registerNavigationContainer(ref);
    }
  }, [ref]);

  return (
    <ClerkProvider tokenCache={tokenCache}>
      <ShareIntentProvider>
        <KeyboardProvider>
          <Suspense fallback={<ActivityIndicator />}>
            <SQLiteProvider
              useSuspense
              databaseName={DATABASE_NAME}
              options={{ enableChangeListener: true }}
            >
              <Layout />
            </SQLiteProvider>
          </Suspense>
        </KeyboardProvider>
      </ShareIntentProvider>
    </ClerkProvider>
  );
};

export default Sentry.wrap(RootLayout);
