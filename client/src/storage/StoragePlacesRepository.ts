import type { StoragePlace } from '../api/generated';

export type { StoragePlace };

/** Thrown when another place already has the name, ignoring case. Places have unique names (#98). */
export class PlaceNameTakenError extends Error {
  constructor(readonly placeName: string) {
    super(`Another place is already called "${placeName}".`);
    this.name = 'PlaceNameTakenError';
  }
}

/** Data access for storage places (STO-1). On the web it is backed by direct API calls. */
export interface StoragePlacesRepository {
  /** All places, sorted by name. */
  list(): Promise<StoragePlace[]>;
  /** Throws {@link PlaceNameTakenError} if the name is taken. */
  create(name: string): Promise<StoragePlace>;
  /** Throws {@link PlaceNameTakenError} if the name is taken. */
  rename(id: string, name: string): Promise<StoragePlace>;
  delete(id: string): Promise<void>;
}
