import { useCallback, useEffect, useState } from 'react';
import { Button, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRepositories } from '../data/RepositoriesContext';
import type { Order } from './OrdersRepository';

export function OrdersScreen() {
  const { orders } = useRepositories();
  const [openOrders, setOpenOrders] = useState<Order[]>([]);
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setOpenOrders(await orders.listOpen());
      setError(null);
    } catch {
      setError('Could not load orders.');
    }
  }, [orders]);

  useEffect(() => {
    load();
  }, [load]);

  const parsedAmount = Number.parseInt(amount, 10);
  const canSubmit = item.trim().length > 0 && parsedAmount > 0 && !saving;

  const submit = async () => {
    if (!canSubmit) return;
    setSaving(true);
    try {
      await orders.create(item.trim(), parsedAmount);
      setItem('');
      setAmount('1');
      await load();
    } catch {
      setError('Could not create the order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        Open orders
      </Text>

      <View style={styles.form}>
        <TextInput
          style={[styles.input, styles.itemInput]}
          placeholder="Item, e.g. Penne"
          placeholderTextColor="#888"
          accessibilityLabel="Item"
          value={item}
          onChangeText={setItem}
          onSubmitEditing={submit}
        />
        <TextInput
          style={[styles.input, styles.amountInput]}
          accessibilityLabel="Amount"
          keyboardType="number-pad"
          value={amount}
          onChangeText={setAmount}
          onSubmitEditing={submit}
        />
        <Button title="Add order" onPress={submit} disabled={!canSubmit} />
      </View>

      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}

      <FlatList
        data={openOrders}
        keyExtractor={(order) => order.id}
        ListEmptyComponent={<Text style={styles.empty}>Nothing to buy right now.</Text>}
        renderItem={({ item: order }) => (
          <View style={styles.row} accessibilityLabel={`${order.item}, ${order.amount}`}>
            <Text style={styles.rowItem}>{order.item}</Text>
            <Text style={styles.rowAmount}>× {order.amount}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: '600' },
  form: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8, fontSize: 16 },
  itemInput: { flex: 1 },
  amountInput: { width: 64, textAlign: 'center' },
  error: { color: '#b00020' },
  empty: { color: '#666', paddingVertical: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  rowItem: { fontSize: 16 },
  rowAmount: { fontSize: 16, color: '#444' },
});
