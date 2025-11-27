import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { Stack } from 'expo-router';
import { Suspense } from 'react';
import { ActivityIndicator } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import { openDatabaseSync, SQLiteProvider } from 'expo-sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import migrations from '@/drizzle/migrations';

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
    </Stack>
  );
};

const RootLayout = () => {
  const expodb = openDatabaseSync(DATABASE_NAME);
  const db = drizzle(expodb);

  const { success, error } = useMigrations(db, migrations);

  console.log('RootLayout error', error);
  console.log('RootLayout success', success);

  return (
    <ClerkProvider tokenCache={tokenCache}>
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
    </ClerkProvider>
  );
};

export default RootLayout;
