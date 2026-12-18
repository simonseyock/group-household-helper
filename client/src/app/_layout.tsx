// Root of the app's routes (ADR 0012). Every sub-app is a route below the start screen in one
// stack, so back always leads towards the start screen.
import { useLocales } from 'expo-localization';
import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { Appbar, PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { followDeviceLanguage, restoreLanguage } from '../i18n';
import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import { AppHeader } from '../navigation/AppHeader';
import { NavigationThemeProvider } from '../navigation/NavigationThemeProvider';
import { apiOrdersRepository } from '../orders/apiOrdersRepository';
import { ServerAddressProvider, useServerAddress } from '../server/ServerAddressContext';
import { asyncStorageServerAddressStore } from '../server/ServerAddressStore';
import { apiDesiredItemsRepository } from '../storage/apiDesiredItemsRepository';
import { apiStoragePlacesRepository } from '../storage/apiStoragePlacesRepository';
import { themeFor } from '../theme';
import { useAppTranslation } from '../i18n/useAppTranslation';

// A sub-app opened by URL (a reload or deep link on the web) still gets the start screen below it,
// so back leads there.
export const unstable_settings = { anchor: 'index' };

const repositories: Repositories = {
  orders: apiOrdersRepository,
  storagePlaces: apiStoragePlacesRepository,
  desiredItems: apiDesiredItemsRepository,
};

/**
 * The web UI talks to the server it was loaded from. The Android app needs its server address set
 * first (#88), so until then it only offers the screen for setting it.
 */
const needsServerAddress = Platform.OS !== 'web';

function AppStack({ hasServerAddress }: { hasServerAddress: boolean }) {
  const { t } = useAppTranslation();
  const startScreenActions = needsServerAddress ? (
    <Appbar.Action
      icon="server-network"
      accessibilityLabel={t('server.change')}
      onPress={() => router.push('/server')}
    />
  ) : null;
  return (
    <Stack screenOptions={{ header: (props) => <AppHeader {...props} /> }}>
      <Stack.Protected guard={hasServerAddress}>
        <Stack.Screen
          name="index"
          options={{
            title: t('app.title'),
            header: (props) => <AppHeader {...props} actions={startScreenActions} />,
          }}
        />
        <Stack.Screen name="buy/index" options={{ title: t('subApps.buy') }} />
        <Stack.Screen name="order/index" options={{ title: t('subApps.order') }} />
        <Stack.Screen name="storage/index" options={{ title: t('subApps.storage') }} />
      </Stack.Protected>
      <Stack.Protected guard={needsServerAddress}>
        <Stack.Screen name="server" options={{ title: t('server.title') }} />
      </Stack.Protected>
    </Stack>
  );
}

function NativeAppStack() {
  const { state } = useServerAddress();
  // Loading the stored address takes only a moment; nothing is shown until then.
  if (state.status === 'loading') return null;
  return <AppStack hasServerAddress={state.serverAddress !== null} />;
}

export default function RootLayout() {
  const theme = themeFor(useColorScheme());
  useEffect(() => {
    restoreLanguage();
  }, []);
  // The device language can change while the app runs (Android keeps the app alive across it).
  const preferredLanguages = useLocales()
    .map((locale) => locale.languageCode)
    .join(',');
  useEffect(() => {
    followDeviceLanguage(preferredLanguages.split(','));
  }, [preferredLanguages]);
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationThemeProvider>
          <RepositoriesProvider value={repositories}>
            {needsServerAddress ? (
              <ServerAddressProvider store={asyncStorageServerAddressStore}>
                <NativeAppStack />
              </ServerAddressProvider>
            ) : (
              <AppStack hasServerAddress />
            )}
            <StatusBar style={theme.dark ? 'light' : 'dark'} />
          </RepositoriesProvider>
        </NavigationThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
