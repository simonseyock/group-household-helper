import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OrdersScreen } from './src/orders/OrdersScreen';
import { apiOrdersRepository } from './src/orders/apiOrdersRepository';
import { RepositoriesProvider, type Repositories } from './src/data/RepositoriesContext';
import { themeFor } from './src/theme';

const repositories: Repositories = {
  orders: apiOrdersRepository,
};

export default function App() {
  const theme = themeFor(useColorScheme());
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <RepositoriesProvider value={repositories}>
          <OrdersScreen />
          <StatusBar style={theme.dark ? 'light' : 'dark'} />
        </RepositoriesProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
