import { createContext, useContext, type ReactNode } from 'react';
import type { OrdersService } from '../orders/OrdersService';

/** All data access the features use. Each platform (or a test) provides its own implementations. */
export interface Services {
  orders: OrdersService;
}

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ value, children }: { value: Services; children: ReactNode }) {
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) {
    throw new Error('useServices must be used inside a ServicesProvider');
  }
  return services;
}
