import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { setApiServerAddress } from '../api/client';
import type { ServerAddressStore } from './ServerAddressStore';

type ServerAddressState = { status: 'loading' } | { status: 'loaded'; serverAddress: string | null };

interface ServerAddressContextValue {
  state: ServerAddressState;
  /** Stores the address and sends all further API requests there. */
  save(serverAddress: string): Promise<void>;
}

const ServerAddressContext = createContext<ServerAddressContextValue | null>(null);

/**
 * Holds the Android app's server address (#88), loaded from `store` on start. The API client is
 * pointed at it before anything renders with it, so screens never call the build's default.
 */
export function ServerAddressProvider({ store, children }: { store: ServerAddressStore; children: ReactNode }) {
  const [state, setState] = useState<ServerAddressState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    store
      .load()
      .catch(() => null)
      .then((serverAddress) => {
        if (cancelled) return;
        if (serverAddress !== null) setApiServerAddress(serverAddress);
        setState({ status: 'loaded', serverAddress });
      });
    return () => {
      cancelled = true;
    };
  }, [store]);

  const save = useCallback(
    async (serverAddress: string) => {
      await store.save(serverAddress);
      setApiServerAddress(serverAddress);
      setState({ status: 'loaded', serverAddress });
    },
    [store],
  );

  const value = useMemo(() => ({ state, save }), [state, save]);
  return <ServerAddressContext.Provider value={value}>{children}</ServerAddressContext.Provider>;
}

export function useServerAddress(): ServerAddressContextValue {
  const value = useContext(ServerAddressContext);
  if (!value) {
    throw new Error('useServerAddress must be used inside a ServerAddressProvider');
  }
  return value;
}
