// Root of the app's routes (ADR 0012). Every sub-app is a route below the start screen in one
// stack, so back always leads towards the start screen.
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { restoreLanguage } from '../i18n';
import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import { AppHeader } from '../navigation/AppHeader';
import { NavigationThemeProvider } from '../navigation/NavigationThemeProvider';
import { apiOrdersRepository } from '../orders/apiOrdersRepository';
import { apiStoragePlacesRepository } from '../storage/apiStoragePlacesRepository';
import { themeFor } from '../theme';
import { useAppTranslation } from '../i18n/useAppTranslation';

// A sub-app opened by URL (a reload or deep link on the web) still gets the start screen below it,
// so back leads there.
export const unstable_settings = { anchor: 'index' };

const repositories: Repositories = {
  orders: apiOrdersRepository,
  storagePlaces: apiStoragePlacesRepository,
};

export default function RootLayout() {
  const theme = themeFor(useColorScheme());
  const { t } = useAppTranslation();
  useEffect(() => {
    restoreLanguage();
  }, []);
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationThemeProvider>
          <RepositoriesProvider value={repositories}>
            <Stack screenOptions={{ header: (props) => <AppHeader {...props} /> }}>
              <Stack.Screen name="index" options={{ title: t('app.title') }} />
              <Stack.Screen name="buy/index" options={{ title: t('subApps.buy') }} />
              <Stack.Screen name="order/index" options={{ title: t('subApps.order') }} />
              <Stack.Screen name="storage/index" options={{ title: t('subApps.storage') }} />
            </Stack>
            <StatusBar style={theme.dark ? 'light' : 'dark'} />
          </RepositoriesProvider>
        </NavigationThemeProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
