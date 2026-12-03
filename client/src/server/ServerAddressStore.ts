import AsyncStorage from '@react-native-async-storage/async-storage';

/** Where the Android app remembers its server address across restarts. */
export interface ServerAddressStore {
  load(): Promise<string | null>;
  save(serverAddress: string): Promise<void>;
}

const STORAGE_KEY = 'serverAddress';

export const asyncStorageServerAddressStore: ServerAddressStore = {
  load: () => AsyncStorage.getItem(STORAGE_KEY),
  save: (serverAddress) => AsyncStorage.setItem(STORAGE_KEY, serverAddress),
};
