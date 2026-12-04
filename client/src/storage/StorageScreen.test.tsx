import { act, render, screen, userEvent } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import i18n from '../i18n';
import { lightTheme } from '../theme';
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

async function renderScreen(storagePlaces: StoragePlacesRepository) {
  await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <PaperProvider theme={lightTheme}>
        {/* The storage screen uses only the storage places repository. */}
        <RepositoriesProvider value={{ storagePlaces } as Repositories}>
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
