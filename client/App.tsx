import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { ServicesProvider, type Services } from './src/services/ServicesContext';
import { apiOrdersService } from './src/orders/apiOrdersService';
import { OrdersScreen } from './src/orders/OrdersScreen';

const services: Services = {
  orders: apiOrdersService,
};

export default function App() {
  return (
    <ServicesProvider value={services}>
      <View style={styles.container}>
        <OrdersScreen />
        <StatusBar style="auto" />
      </View>
    </ServicesProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});
