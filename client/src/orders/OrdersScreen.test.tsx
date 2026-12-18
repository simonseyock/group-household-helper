import { act, render, screen, userEvent } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import i18n from '../i18n';
import { lightTheme } from '../theme';
import type { Order, OrdersRepository } from './OrdersRepository';
import { OrdersScreen } from './OrdersScreen';

/** In-memory OrdersRepository standing in for the API. */
function fakeOrdersRepository(initial: Pick<Order, 'item' | 'amount'>[] = []) {
  let nextId = 1;
  const makeOrder = (item: string, amount: number): Order => ({
    id: `order-${nextId++}`,
    item,
    amount,
    status: 'open',
    createdAt: new Date().toISOString(),
  });
  const orders = initial.map(({ item, amount }) => makeOrder(item, amount));

  const repository: OrdersRepository = {
    listOpen: jest.fn(async () => [...orders]),
    create: jest.fn(async (item: string, amount: number) => {
      const order = makeOrder(item, amount);
      orders.push(order);
      return order;
    }),
  };
  return repository;
}

const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderScreen(orders: OrdersRepository) {
  await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <PaperProvider theme={lightTheme}>
        {/* The orders screen uses only the orders repository. */}
        <RepositoriesProvider value={{ orders } as Repositories}>
          <OrdersScreen />
        </RepositoriesProvider>
      </PaperProvider>
    </SafeAreaProvider>,
  );
}

test('lists the open orders from the repository', async () => {
  await renderScreen(fakeOrdersRepository([{ item: 'Penne', amount: 2 }, { item: 'Rice', amount: 1 }]));

  expect(await screen.findByLabelText('Penne, 2')).toBeOnTheScreen();
  expect(screen.getByLabelText('Rice, 1')).toBeOnTheScreen();
});

test('creates an order and shows it in the list', async () => {
  const orders = fakeOrdersRepository();
  const user = userEvent.setup();
  await renderScreen(orders);

  await user.type(screen.getByLabelText('Item'), '  Tomatoes ');
  await user.clear(screen.getByLabelText('Amount'));
  await user.type(screen.getByLabelText('Amount'), '3');
  await user.press(screen.getByRole('button', { name: /add order/i }));

  expect(orders.create).toHaveBeenCalledWith('Tomatoes', 3);
  expect(await screen.findByLabelText('Tomatoes, 3')).toBeOnTheScreen();
  // The form is reset for the next order.
  expect(screen.getByLabelText('Item')).toHaveDisplayValue('');
  expect(screen.getByLabelText('Amount')).toHaveDisplayValue('1');
});

test('does not create an order without an item', async () => {
  const orders = fakeOrdersRepository();
  const user = userEvent.setup();
  await renderScreen(orders);

  await user.press(screen.getByRole('button', { name: /add order/i }));

  expect(orders.create).not.toHaveBeenCalled();
});

test('shows an error when the orders cannot be loaded', async () => {
  const orders = fakeOrdersRepository();
  jest.mocked(orders.listOpen).mockRejectedValue(new Error('offline'));
  await renderScreen(orders);

  expect(await screen.findByText('Could not load orders.')).toBeOnTheScreen();
});

test('shows a loading indicator, not the empty state, while the orders are loading', async () => {
  const orders = fakeOrdersRepository();
  let resolveList: (list: Order[]) => void = () => {};
  jest.mocked(orders.listOpen).mockReturnValue(
    new Promise<Order[]>((resolve) => {
      resolveList = resolve;
    }),
  );
  await renderScreen(orders);

  expect(screen.getByLabelText('Loading orders')).toBeOnTheScreen();
  expect(screen.queryByText('Nothing to buy right now.')).not.toBeOnTheScreen();

  await act(async () => resolveList([]));

  expect(await screen.findByText('Nothing to buy right now.')).toBeOnTheScreen();
  expect(screen.queryByLabelText('Loading orders')).not.toBeOnTheScreen();
});

test('does not show the empty state when the orders cannot be loaded', async () => {
  const orders = fakeOrdersRepository();
  jest.mocked(orders.listOpen).mockRejectedValue(new Error('offline'));
  await renderScreen(orders);

  expect(await screen.findByText('Could not load orders.')).toBeOnTheScreen();
  expect(screen.queryByText('Nothing to buy right now.')).not.toBeOnTheScreen();
  expect(screen.queryByLabelText('Loading orders')).not.toBeOnTheScreen();
});

test('switching the language translates an error already shown, without reloading the orders', async () => {
  const orders = fakeOrdersRepository();
  jest.mocked(orders.listOpen).mockRejectedValue(new Error('offline'));
  await renderScreen(orders);
  expect(await screen.findByText('Could not load orders.')).toBeOnTheScreen();

  await act(async () => {
    await i18n.changeLanguage('de');
  });

  expect(screen.getByText('Die Bestellungen konnten nicht geladen werden.')).toBeOnTheScreen();
  expect(orders.listOpen).toHaveBeenCalledTimes(1);
});
