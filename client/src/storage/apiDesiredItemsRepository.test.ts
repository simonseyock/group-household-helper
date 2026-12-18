import { createDesiredItem, updateDesiredItem } from '../api/generated';
import { apiDesiredItemsRepository } from './apiDesiredItemsRepository';
import { ItemNotFoundError } from './DesiredItemsRepository';

jest.mock('../api/client', () => ({}));
jest.mock('../api/generated', () => ({
  createDesiredItem: jest.fn(),
  updateDesiredItem: jest.fn(),
  listDesiredItems: jest.fn(),
  deleteDesiredItem: jest.fn(),
}));

const notFound = { error: 'Not Found', response: { ok: false, status: 404 } as Response };

test('a 404 when creating is a plain failure, not a deleted item', async () => {
  jest.mocked(createDesiredItem).mockResolvedValue(notFound as never);

  const creating = apiDesiredItemsRepository.create({ name: 'Penne' });

  await expect(creating).rejects.toThrow('Desired items API failed with status 404');
  await expect(creating).rejects.not.toBeInstanceOf(ItemNotFoundError);
});

test('a 404 when updating means the item is gone', async () => {
  jest.mocked(updateDesiredItem).mockResolvedValue(notFound as never);

  await expect(apiDesiredItemsRepository.update('item-1', { name: 'Penne' })).rejects.toBeInstanceOf(
    ItemNotFoundError,
  );
});
