import '../api/client';
import { createDesiredItem, deleteDesiredItem, listDesiredItems, updateDesiredItem } from '../api/generated';
import {
  ChosenPlaceNotFoundError,
  ItemNameTakenError,
  ItemNotFoundError,
  type DesiredItemsRepository,
} from './DesiredItemsRepository';

type Result<T> = { data?: T; error?: unknown; response?: Response };

/**
 * The data of a successful call. 409 and 422 become their own errors, and so does 404 where it means the
 * item is gone (`notFoundMeansGone`, only for calls on an existing item). Any other error is thrown as is.
 */
function unwrap<T>(result: Result<T>, name: string, notFoundMeansGone = false): T {
  if (result.response?.status === 409) throw new ItemNameTakenError(name);
  if (notFoundMeansGone && result.response?.status === 404) throw new ItemNotFoundError();
  if (result.response?.status === 422) throw new ChosenPlaceNotFoundError();
  if (result.error !== undefined || !result.response?.ok) {
    throw new Error(`Desired items API failed with status ${result.response?.status}`);
  }
  return result.data as T;
}

/** DesiredItemsRepository that talks to the server API directly (used by the web UI). */
export const apiDesiredItemsRepository: DesiredItemsRepository = {
  async list() {
    const { data } = await listDesiredItems({ throwOnError: true });
    return data;
  },

  async create(fields) {
    // A 404 here isn't about an item, e.g. a server without this route: it stays a generic error.
    return unwrap(await createDesiredItem({ body: fields }), fields.name);
  },

  async update(id, fields) {
    return unwrap(await updateDesiredItem({ path: { id }, body: fields }), fields.name, true);
  },

  async delete(id) {
    const result = await deleteDesiredItem({ path: { id } });
    // 404: someone else already deleted it, which is what this member wanted too.
    if (result.response?.status === 404) return;
    unwrap(result, '');
  },
};
