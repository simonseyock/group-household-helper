import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { RepositoriesProvider, type Repositories } from './src/data/RepositoriesContext';
import { apiOrdersRepository } from './src/orders/apiOrdersRepository';
import { OrdersScreen } from './src/orders/OrdersScreen';

const repositories: Repositories = {
  orders: apiOrdersRepository,
};

export default function App() {
  return (
    <RepositoriesProvider value={repositories}>
      <View style={styles.container}>
        <OrdersScreen />
        <StatusBar style="auto" />
      </View>
    </RepositoriesProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});
