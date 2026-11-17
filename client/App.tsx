import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OrdersScreen } from './src/orders/OrdersScreen';
import { apiOrdersService } from './src/orders/apiOrdersService';
import { ServicesProvider, type Services } from './src/services/ServicesContext';
import { themeFor } from './src/theme';

const services: Services = {
  orders: apiOrdersService,
};

export default function App() {
  const theme = themeFor(useColorScheme());
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <ServicesProvider value={services}>
          <OrdersScreen />
          <StatusBar style={theme.dark ? 'light' : 'dark'} />
        </ServicesProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
