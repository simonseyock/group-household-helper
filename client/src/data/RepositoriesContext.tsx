import { createContext, useContext, type ReactNode } from 'react';
import type { OrdersRepository } from '../orders/OrdersRepository';
import type { DesiredItemsRepository } from '../storage/DesiredItemsRepository';
import type { StoragePlacesRepository } from '../storage/StoragePlacesRepository';

/** All data access the features use. Each platform (or a test) provides its own implementations. */
export interface Repositories {
  orders: OrdersRepository;
  storagePlaces: StoragePlacesRepository;
  desiredItems: DesiredItemsRepository;
}

const RepositoriesContext = createContext<Repositories | null>(null);

export function RepositoriesProvider({ value, children }: { value: Repositories; children: ReactNode }) {
  return <RepositoriesContext.Provider value={value}>{children}</RepositoriesContext.Provider>;
}

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (!repositories) {
    throw new Error('useRepositories must be used inside a RepositoriesProvider');
  }
  return repositories;
}
