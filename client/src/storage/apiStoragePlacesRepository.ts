import '../api/client';
import {
  createStoragePlace,
  deleteStoragePlace,
  listStoragePlaces,
  renameStoragePlace,
} from '../api/generated';
import { PlaceNameTakenError, PlaceNotFoundError, type StoragePlacesRepository } from './StoragePlacesRepository';

type Result<T> = { data?: T; error?: unknown; response?: Response };

/** The data of a successful call. 409 and 404 become their own errors; any other error is thrown as is. */
function unwrap<T>(result: Result<T>, name: string): T {
  if (result.response?.status === 409) throw new PlaceNameTakenError(name);
  if (result.response?.status === 404) throw new PlaceNotFoundError();
  if (result.error !== undefined || !result.response?.ok) {
    throw new Error(`Storage places API failed with status ${result.response?.status}`);
  }
  return result.data as T;
}

/** StoragePlacesRepository that talks to the server API directly (used by the web UI). */
export const apiStoragePlacesRepository: StoragePlacesRepository = {
  async list() {
    const { data } = await listStoragePlaces({ throwOnError: true });
    return data;
  },

  async create(name) {
    return unwrap(await createStoragePlace({ body: { name } }), name);
  },

  async rename(id, name) {
    return unwrap(await renameStoragePlace({ path: { id }, body: { name } }), name);
  },

  async delete(id) {
    const result = await deleteStoragePlace({ path: { id } });
    // 404: someone else already deleted it, which is what this member wanted too.
    if (result.response?.status === 404) return;
    unwrap(result, '');
  },
};
