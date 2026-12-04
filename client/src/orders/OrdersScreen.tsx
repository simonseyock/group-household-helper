import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Divider, HelperText, List, Text, TextInput } from 'react-native-paper';

import { useRepositories } from '../data/RepositoriesContext';
import { useAppTheme } from '../theme';
import type { Order } from './OrdersRepository';
import { message, useAppTranslation, type Message } from '../i18n/useAppTranslation';

export function OrdersScreen() {
  const { orders } = useRepositories();
  const { colors, spacing } = useAppTheme();
  const { t, translate } = useAppTranslation();
  const [openOrders, setOpenOrders] = useState<Order[]>([]);
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('1');
  const [error, setError] = useState<Message | null>(null);
  const [saving, setSaving] = useState(false);
  // Whether the open orders have been fetched yet. Until then an empty list
  // only means "not loaded", not "nothing to buy".
  const [listState, setListState] = useState<'loading' | 'loaded' | 'failed'>('loading');

  const load = useCallback(async () => {
    try {
      setOpenOrders(await orders.listOpen());
      setListState('loaded');
      setError(null);
    } catch {
      // A failed reload keeps the list that was already shown.
      setListState((state) => (state === 'loaded' ? state : 'failed'));
      setError(message('orders.loadFailed'));
    }
  }, [orders]);

  useEffect(() => {
    // load() only sets state after awaiting the fetch, so this doesn't render synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
      setError(message('orders.createFailed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing.md, gap: spacing.sm }]}>
        <Text variant="titleLarge" accessibilityRole="header">
          {t('orders.heading')}
        </Text>

        <View style={[styles.form, { gap: spacing.sm }]}>
          <TextInput
            mode="outlined"
            label={t('orders.item')}
            placeholder={t('orders.itemPlaceholder')}
            accessibilityLabel={t('orders.item')}
            style={styles.itemInput}
            value={item}
            onChangeText={setItem}
            onSubmitEditing={submit}
          />
          <TextInput
            mode="outlined"
            label={t('orders.amount')}
            accessibilityLabel={t('orders.amount')}
            keyboardType="number-pad"
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            onSubmitEditing={submit}
          />
          <Button mode="contained" icon="plus" onPress={submit} disabled={!canSubmit} loading={saving}>
            {t('orders.add')}
          </Button>
        </View>

        <HelperText type="error" visible={error !== null} accessibilityRole="alert">
          {error && translate(error)}
        </HelperText>

        <FlatList
          data={openOrders}
          keyExtractor={(order) => order.id}
          ItemSeparatorComponent={Divider}
          ListEmptyComponent={
            listState === 'loading' ? (
              <ActivityIndicator accessibilityLabel={t('orders.loading')} style={{ padding: spacing.md }} />
            ) : listState === 'loaded' ? (
              <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
                {t('orders.empty')}
              </Text>
            ) : undefined
          }
          renderItem={({ item: order }) => (
            <List.Item
              title={order.item}
              accessibilityLabel={`${order.item}, ${order.amount}`}
              left={(props) => <List.Icon {...props} icon="cart-outline" />}
              right={() => (
                <Text variant="titleMedium" style={[styles.amount, { color: colors.onSurfaceVariant }]}>
                  × {order.amount}
                </Text>
              )}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  form: { flexDirection: 'row', alignItems: 'center' },
  itemInput: { flex: 1 },
  amountInput: { width: 96 },
  amount: { alignSelf: 'center' },
});
