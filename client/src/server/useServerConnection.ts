import { useState } from 'react';

import { checkServer } from './checkServer';
import { useServerAddress } from './ServerAddressContext';

export type ConnectionProblem = { kind: 'unreachable'; serverAddress: string } | { kind: 'saveFailed' };

/**
 * Connecting the app to a server address, shared by the setup screen and the connect link: check that
 * a household server answers there, then save the address. If nothing answers, the caller can offer
 * saveAnyway(). `onConnected` runs once the address is saved.
 */
export function useServerConnection(onConnected: () => void) {
  const { save } = useServerAddress();
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<ConnectionProblem | null>(null);

  const saveAnyway = async (serverAddress: string) => {
    try {
      await save(serverAddress);
    } catch {
      setProblem({ kind: 'saveFailed' });
      return;
    }
    onConnected();
  };

  const connect = async (serverAddress: string) => {
    setProblem(null);
    setChecking(true);
    const answers = await checkServer(serverAddress);
    setChecking(false);
    if (answers) {
      await saveAnyway(serverAddress);
    } else {
      setProblem({ kind: 'unreachable', serverAddress });
    }
  };

  return { checking, problem, connect, saveAnyway, clearProblem: () => setProblem(null) };
}
