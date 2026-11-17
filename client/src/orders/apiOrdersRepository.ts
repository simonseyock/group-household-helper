import '../api/client';
import { createOrder, listOrders } from '../api/generated';
import type { OrdersRepository } from './OrdersRepository';

/** OrdersRepository that talks to the server API directly (used by the web UI). */
export const apiOrdersRepository: OrdersRepository = {
  async listOpen() {
    const { data } = await listOrders({ query: { status: 'open' }, throwOnError: true });
    return data;
  },

  async create(item, amount) {
    const { data } = await createOrder({ body: { item, amount }, throwOnError: true });
    return data;
  },
};
