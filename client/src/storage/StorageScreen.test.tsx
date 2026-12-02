import { render, screen, userEvent } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RepositoriesProvider, type Repositories } from '../data/RepositoriesContext';
import { lightTheme } from '../theme';
import { StorageScreen } from './StorageScreen';
import { PlaceNameTakenError, type StoragePlace, type StoragePlacesRepository } from './StoragePlacesRepository';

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
      if (taken(name, id)) throw new PlaceNameTakenError(name);
      places = places.map((place) => (place.id === id ? { ...place, name } : place));
      return { id, name };
    }),
    delete: jest.fn(async (id: string) => {
      places = places.filter((place) => place.id !== id);
    }),
  };
  return repository;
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
