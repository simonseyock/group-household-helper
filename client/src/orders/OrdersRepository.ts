import type { Order } from '../api/generated';

export type { Order };

/**
 * Data access for orders, shared by all screens (ADR 0004). Features depend only on this
 * interface: on the web it is backed by direct API calls, on Android it will later be backed by a
 * local store plus sync (ADR 0003).
 */
export interface OrdersRepository {
  listOpen(): Promise<Order[]>;
  create(item: string, amount: number): Promise<Order>;
}
