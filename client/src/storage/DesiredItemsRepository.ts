import type { DesiredItem } from '../api/generated';

export type { DesiredItem };

/** What a member sets on an item. Only the name is required. */
export type DesiredItemFields = {
  name: string;
  details?: string;
  targetAmount?: number;
  storagePlaceId?: string;
};

/** Thrown when another item already has the name, ignoring case. Items have unique names (#99). */
export class ItemNameTakenError extends Error {
  constructor(readonly itemName: string) {
    super(`Another item is already called "${itemName}".`);
    this.name = 'ItemNameTakenError';
  }
}

/** Thrown when the item no longer exists, e.g. because another member deleted it. */
export class ItemNotFoundError extends Error {
  constructor() {
    super('This item no longer exists.');
    this.name = 'ItemNotFoundError';
  }
}

/** Thrown when the chosen place no longer exists, e.g. because another member deleted it. */
export class ChosenPlaceNotFoundError extends Error {
  constructor() {
    super('The chosen place no longer exists.');
    this.name = 'ChosenPlaceNotFoundError';
  }
}

/** Data access for the household's desired items (STO-2). On the web it is backed by direct API calls. */
export interface DesiredItemsRepository {
  /** All items, sorted by name. */
  list(): Promise<DesiredItem[]>;
  /** Throws {@link ItemNameTakenError} or {@link ChosenPlaceNotFoundError}. */
  create(fields: DesiredItemFields): Promise<DesiredItem>;
  /** Throws {@link ItemNameTakenError}, {@link ChosenPlaceNotFoundError} or {@link ItemNotFoundError}. */
  update(id: string, fields: DesiredItemFields): Promise<DesiredItem>;
  /** Deleting an item that is already gone succeeds: the outcome is the same. */
  delete(id: string): Promise<void>;
}
