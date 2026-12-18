import { act, render, screen, userEvent } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import i18n from '../i18n';
import { lightTheme } from '../theme';
import {
  ChosenPlaceNotFoundError,
  ItemNameTakenError,
  type DesiredItem,
  type DesiredItemFields,
  type DesiredItemsRepository,
} from './DesiredItemsRepository';
import { StorageScreen } from './StorageScreen';
import {
  PlaceNameTakenError,
  PlaceNotFoundError,
  type StoragePlace,
  type StoragePlacesRepository,
} from './StoragePlacesRepository';

/** In-memory StoragePlacesRepository standing in for the API, with unique names like the server. */
function fakeStoragePlacesRepository(initial: string[] = []) {
  let nextId = 1;
  let places: StoragePlace[] = initial.map((name) => ({ id: `place-${nextId++}`, name }));
  const taken = (name: string, exceptId?: string) =>
    places.some((place) => place.id !== exceptId && place.name.toLowerCase() === name.toLowerCase());

  const repository: StoragePlacesRepository = {
    list: jest.fn(async () => [...places].sort((a, b) => a.name.localeCompare(b.name))),
    create: jest.fn(async (name: string) => {
      if (taken(name)) throw new PlaceNameTakenError(name);
      const place = { id: `place-${nextId++}`, name };
      places.push(place);
      return place;
    }),
    rename: jest.fn(async (id: string, name: string) => {
      if (!places.some((place) => place.id === id)) throw new PlaceNotFoundError();
      if (taken(name, id)) throw new PlaceNameTakenError(name);
      places = places.map((place) => (place.id === id ? { ...place, name } : place));
      return { id, name };
    }),
    delete: jest.fn(async (id: string) => {
      places = places.filter((place) => place.id !== id);
    }),
  };
  /** Another member deletes a place, without this screen knowing. */
  const deleteElsewhere = (name: string) => {
    places = places.filter((place) => place.name !== name);
  };
  return Object.assign(repository, { deleteElsewhere });
}

const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 400, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** In-memory DesiredItemsRepository standing in for the API, with unique names like the server. */
function fakeDesiredItemsRepository(initial: Omit<DesiredItem, 'id'>[] = []) {
  let nextId = 1;
  let items: DesiredItem[] = initial.map((item) => ({ id: `item-${nextId++}`, ...item }));
  const taken = (name: string, exceptId?: string) =>
    items.some((item) => item.id !== exceptId && item.name.toLowerCase() === name.toLowerCase());

  const repository: DesiredItemsRepository = {
    list: jest.fn(async () => [...items].sort((a, b) => a.name.localeCompare(b.name))),
    create: jest.fn(async (fields: DesiredItemFields) => {
      if (taken(fields.name)) throw new ItemNameTakenError(fields.name);
      const item = { id: `item-${nextId++}`, ...fields };
      items.push(item);
      return item;
    }),
    update: jest.fn(async (id: string, fields: DesiredItemFields) => {
      if (taken(fields.name, id)) throw new ItemNameTakenError(fields.name);
      const item = { id, ...fields };
      items = items.map((existing) => (existing.id === id ? item : existing));
      return item;
    }),
    delete: jest.fn(async (id: string) => {
      items = items.filter((item) => item.id !== id);
    }),
  };
  return repository;
}

async function renderScreen(
  storagePlaces: StoragePlacesRepository,
  desiredItems: DesiredItemsRepository = fakeDesiredItemsRepository(),
) {
  await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <PaperProvider theme={lightTheme}>
        {/* The storage screen uses only the storage repositories. */}
        <RepositoriesProvider value={{ storagePlaces, desiredItems } as Repositories}>
          <StorageScreen />
        </RepositoriesProvider>
      </PaperProvider>
    </SafeAreaProvider>,
  );
}

test('lists the storage places', async () => {
  await renderScreen(fakeStoragePlacesRepository(['Shelf', 'Fridge']));

  expect(await screen.findByRole('button', { name: 'Fridge' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Shelf' })).toBeOnTheScreen();
});

test('says so when there are no places yet', async () => {
  await renderScreen(fakeStoragePlacesRepository());

  expect(await screen.findByText('No storage places yet.')).toBeOnTheScreen();
});

test('adds a place', async () => {
  const places = fakeStoragePlacesRepository();
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: /add place/i }));
  await user.type(screen.getByLabelText('Place'), '  Fridge ');
  await user.press(screen.getByRole('button', { name: 'Save place' }));

  expect(places.create).toHaveBeenCalledWith('Fridge');
  expect(await screen.findByRole('button', { name: 'Fridge' })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Place')).not.toBeOnTheScreen();
});

test('renames a place', async () => {
  const places = fakeStoragePlacesRepository(['Shelf']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));
  await user.clear(screen.getByLabelText('Place'));
  await user.type(screen.getByLabelText('Place'), 'Pantry');
  await user.press(screen.getByRole('button', { name: 'Save place' }));

  expect(places.rename).toHaveBeenCalledWith('place-1', 'Pantry');
  expect(await screen.findByRole('button', { name: 'Pantry' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Shelf' })).not.toBeOnTheScreen();
});

test('deletes a place', async () => {
  const places = fakeStoragePlacesRepository(['Shelf', 'Fridge']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));
  await user.press(screen.getByRole('button', { name: /delete place/i }));
  expect(places.delete).not.toHaveBeenCalled();
  await user.press(await screen.findByRole('button', { name: 'Delete' }));

  expect(places.delete).toHaveBeenCalledWith('place-1');
  expect(await screen.findByRole('button', { name: 'Fridge' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Shelf' })).not.toBeOnTheScreen();
});

test('explains a taken name and keeps the form open', async () => {
  const places = fakeStoragePlacesRepository(['Fridge']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: /add place/i }));
  await user.type(screen.getByLabelText('Place'), 'fridge');
  await user.press(screen.getByRole('button', { name: 'Save place' }));

  expect(await screen.findByText('Another place is already called "fridge".')).toBeOnTheScreen();
  expect(screen.getByLabelText('Place')).toHaveDisplayValue('fridge');
});

test('cannot save a blank name', async () => {
  const places = fakeStoragePlacesRepository();
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: /add place/i }));
  await user.type(screen.getByLabelText('Place'), '   ');

  expect(screen.getByRole('button', { name: 'Save place' })).toBeDisabled();
});

test('keeps a place when the deletion is not confirmed', async () => {
  const places = fakeStoragePlacesRepository(['Shelf']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));
  await user.press(screen.getByRole('button', { name: /delete place/i }));
  expect(await screen.findByText('Delete Shelf?')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Keep' }));

  expect(places.delete).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Place')).toHaveDisplayValue('Shelf');
});

test('allows only one edit at a time', async () => {
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(['Shelf', 'Fridge']));

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));

  expect(screen.getByRole('button', { name: /add place/i })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Fridge' })).toBeDisabled();
});

test('renaming a place someone else deleted closes the form and updates the list', async () => {
  const places = fakeStoragePlacesRepository(['Shelf', 'Fridge']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));
  places.deleteElsewhere('Shelf');
  await user.clear(screen.getByLabelText('Place'));
  await user.type(screen.getByLabelText('Place'), 'Pantry');
  await user.press(screen.getByRole('button', { name: 'Save place' }));

  expect(
    await screen.findByText('This place no longer exists. Someone else may have deleted it.'),
  ).toBeOnTheScreen();
  expect(screen.queryByLabelText('Place')).not.toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Shelf' })).not.toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Fridge' })).toBeOnTheScreen();
});

test('offers to try again when the places could not be loaded', async () => {
  const places = fakeStoragePlacesRepository(['Shelf']);
  jest.mocked(places.list).mockRejectedValueOnce(new Error('offline'));
  const user = userEvent.setup();
  await renderScreen(places);

  expect(await screen.findByText('Could not load the storage places.')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: /try again/i }));

  expect(await screen.findByRole('button', { name: 'Shelf' })).toBeOnTheScreen();
  expect(screen.queryByText('Could not load the storage places.')).not.toBeOnTheScreen();
});

test('a slow older load does not overwrite a newer one', async () => {
  const places = fakeStoragePlacesRepository();
  let finishFirstLoad: (loaded: StoragePlace[]) => void = () => {};
  jest.mocked(places.list).mockImplementationOnce(
    () => new Promise((resolve) => (finishFirstLoad = resolve)),
  );
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(screen.getByRole('button', { name: /add place/i }));
  await user.type(screen.getByLabelText('Place'), 'Fridge');
  await user.press(screen.getByRole('button', { name: 'Save place' }));
  expect(await screen.findByRole('button', { name: 'Fridge' })).toBeOnTheScreen();

  await act(async () => finishFirstLoad([]));

  expect(screen.getByRole('button', { name: 'Fridge' })).toBeOnTheScreen();
});

// --- Desired items (STO-2) ----------------------------------------------------------------------

test('lists each place with its items, then the items without a place', async () => {
  const places = fakeStoragePlacesRepository(['Shelf', 'Fridge']);
  await renderScreen(
    places,
    fakeDesiredItemsRepository([
      { name: 'Penne', details: '500 g', targetAmount: 2, storagePlaceId: 'place-1' },
      { name: 'Soy cream', storagePlaceId: 'place-2' },
      { name: 'Candles' },
    ]),
  );

  const names = async () =>
    (await screen.findAllByRole('button', { name: /^(Shelf|Fridge|Penne|Soy cream|Candles)$/ })).map(
      (element) => element.props.accessibilityLabel,
    );
  expect(await names()).toEqual(['Fridge', 'Soy cream', 'Shelf', 'Penne', 'Candles']);
  expect(screen.getByText('Without a place')).toBeOnTheScreen();
  expect(screen.getByText('500 g')).toBeOnTheScreen();
  expect(screen.getByText('Target: 2')).toBeOnTheScreen();
});

test('adds an item in a place, with a target amount and details', async () => {
  const items = fakeDesiredItemsRepository();
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(['Shelf', 'Fridge']), items);

  await user.press(await screen.findByRole('button', { name: /add item/i }));
  await user.type(screen.getByLabelText('Item'), ' Penne ');
  await user.press(screen.getByRole('combobox', { name: 'Place' }));
  await user.press(await screen.findByRole('option', { name: 'Shelf' }));
  await user.type(screen.getByLabelText('Target amount'), '2');
  await user.type(screen.getByLabelText('Details'), '500 g');
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(items.create).toHaveBeenCalledWith({
    name: 'Penne',
    details: '500 g',
    targetAmount: 2,
    storagePlaceId: 'place-1',
  });
  expect(await screen.findByRole('button', { name: 'Penne' })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Item')).not.toBeOnTheScreen();
});

test('only the name of an item is required', async () => {
  const items = fakeDesiredItemsRepository();
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(['Shelf']), items);

  await user.press(await screen.findByRole('button', { name: /add item/i }));
  await user.type(screen.getByLabelText('Item'), 'Candles');
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(items.create).toHaveBeenCalledWith({ name: 'Candles' });
  expect(await screen.findByText('Without a place')).toBeOnTheScreen();
});

test.each(['0', '1.5', '-1', 'two'])('a target amount of %j cannot be saved', async (target) => {
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository());

  await user.press(await screen.findByRole('button', { name: /add item/i }));
  await user.type(screen.getByLabelText('Item'), 'Penne');
  await user.type(screen.getByLabelText('Target amount'), target);

  expect(screen.getByText('Enter a whole number greater than 0, or leave it empty.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Save item' })).toBeDisabled();
});

test('edits an item, and can take it out of its place', async () => {
  const items = fakeDesiredItemsRepository([{ name: 'Penne', targetAmount: 2, storagePlaceId: 'place-1' }]);
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(['Shelf']), items);

  await user.press(await screen.findByRole('button', { name: 'Penne' }));
  expect(screen.getByLabelText('Target amount')).toHaveDisplayValue('2');
  await user.clear(screen.getByLabelText('Item'));
  await user.type(screen.getByLabelText('Item'), 'Fusilli');
  await user.clear(screen.getByLabelText('Target amount'));
  await user.press(screen.getByRole('combobox', { name: 'Place' }));
  await user.press(await screen.findByRole('option', { name: 'No place' }));
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(items.update).toHaveBeenCalledWith('item-1', { name: 'Fusilli' });
  expect(await screen.findByRole('button', { name: 'Fusilli' })).toBeOnTheScreen();
  expect(screen.getByText('Without a place')).toBeOnTheScreen();
});

test('deletes an item after confirming', async () => {
  const items = fakeDesiredItemsRepository([{ name: 'Penne' }, { name: 'Rice' }]);
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(), items);

  await user.press(await screen.findByRole('button', { name: 'Penne' }));
  await user.press(screen.getByRole('button', { name: /delete item/i }));
  expect(items.delete).not.toHaveBeenCalled();
  await user.press(await screen.findByRole('button', { name: 'Delete' }));

  expect(items.delete).toHaveBeenCalledWith('item-1');
  expect(await screen.findByRole('button', { name: 'Rice' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Penne' })).not.toBeOnTheScreen();
});

test('explains a taken item name and keeps the form open', async () => {
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(), fakeDesiredItemsRepository([{ name: 'Penne' }]));

  await user.press(await screen.findByRole('button', { name: /add item/i }));
  await user.type(screen.getByLabelText('Item'), 'penne');
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(await screen.findByText('Another item is already called "penne".')).toBeOnTheScreen();
  expect(screen.getByLabelText('Item')).toHaveDisplayValue('penne');
});

test('after the chosen place is gone, saving again saves the item without a place', async () => {
  const places = fakeStoragePlacesRepository(['Shelf', 'Fridge']);
  const items = fakeDesiredItemsRepository();
  const user = userEvent.setup();
  await renderScreen(places, items);

  await user.press(await screen.findByRole('button', { name: /add item/i }));
  await user.type(screen.getByLabelText('Item'), 'Penne');
  await user.press(screen.getByRole('combobox', { name: 'Place' }));
  await user.press(await screen.findByRole('option', { name: 'Shelf' }));
  places.deleteElsewhere('Shelf');
  jest.mocked(items.create).mockRejectedValueOnce(new ChosenPlaceNotFoundError());
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(await screen.findByText('The chosen place no longer exists. Choose another one.')).toBeOnTheScreen();
  expect(screen.getByRole('combobox', { name: 'Place' })).toHaveTextContent(/No place/);
  await user.press(screen.getByRole('button', { name: 'Save item' }));

  expect(items.create).toHaveBeenLastCalledWith({ name: 'Penne' });
  expect(await screen.findByText('Without a place')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Penne' })).toBeOnTheScreen();
});

test('the places still show when the items could not be loaded, and trying again loads the items', async () => {
  const items = fakeDesiredItemsRepository([{ name: 'Penne', storagePlaceId: 'place-1' }]);
  jest.mocked(items.list).mockRejectedValueOnce(new Error('offline'));
  const user = userEvent.setup();
  await renderScreen(fakeStoragePlacesRepository(['Shelf']), items);

  expect(await screen.findByText('Could not load the items.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Shelf' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: /try again/i }));

  expect(await screen.findByRole('button', { name: 'Penne' })).toBeOnTheScreen();
  expect(screen.queryByText('Could not load the items.')).not.toBeOnTheScreen();
});

test('says so when neither the places nor the items could be loaded', async () => {
  const places = fakeStoragePlacesRepository(['Shelf']);
  const items = fakeDesiredItemsRepository();
  jest.mocked(places.list).mockRejectedValueOnce(new Error('offline'));
  jest.mocked(items.list).mockRejectedValueOnce(new Error('offline'));
  await renderScreen(places, items);

  expect(await screen.findByText('Could not load the storage places and items.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /try again/i })).toBeOnTheScreen();
});

test('switching the language translates a notice already shown, without reloading the list', async () => {
  const places = fakeStoragePlacesRepository(['Shelf']);
  jest.mocked(places.list).mockRejectedValueOnce(new Error('offline'));
  await renderScreen(places);
  expect(await screen.findByText('Could not load the storage places.')).toBeOnTheScreen();

  await act(async () => {
    await i18n.changeLanguage('de');
  });

  expect(screen.getByText('Die Orte konnten nicht geladen werden.')).toBeOnTheScreen();
  expect(places.list).toHaveBeenCalledTimes(1);
});

test('switching the language keeps an open form and its error', async () => {
  const places = fakeStoragePlacesRepository(['Shelf', 'Fridge']);
  const user = userEvent.setup();
  await renderScreen(places);

  await user.press(await screen.findByRole('button', { name: 'Shelf' }));
  await user.clear(screen.getByLabelText('Place'));
  await user.type(screen.getByLabelText('Place'), 'Fridge');
  await user.press(screen.getByRole('button', { name: 'Save place' }));
  expect(await screen.findByText('Another place is already called "Fridge".')).toBeOnTheScreen();

  await act(async () => {
    await i18n.changeLanguage('de');
  });

  expect(screen.getByText('Es gibt schon einen Ort namens „Fridge“.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Ort')).toHaveDisplayValue('Fridge');
  expect(places.list).toHaveBeenCalledTimes(1);
});
