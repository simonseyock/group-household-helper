import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Dialog,
  Divider,
  HelperText,
  List,
  Portal,
  Text,
  TextInput,
} from 'react-native-paper';

import { useRepositories } from '../data/RepositoriesContext';
import { useAppTheme } from '../theme';
import {
  ChosenPlaceNotFoundError,
  ItemNameTakenError,
  ItemNotFoundError,
  type DesiredItem,
} from './DesiredItemsRepository';
import { ItemForm } from './ItemForm';
import { PlaceNameTakenError, PlaceNotFoundError, type StoragePlace } from './StoragePlacesRepository';
import { message, useAppTranslation, type Message } from '../i18n/useAppTranslation';

/**
 * Which form is open. Only one edit is possible at a time: while a form is open, the add buttons and every
 * place and item in the list are disabled.
 */
type Editing =
  | { kind: 'newPlace' }
  | { kind: 'place'; place: StoragePlace }
  | { kind: 'newItem' }
  | { kind: 'item'; item: DesiredItem }
  | null;

/** The list shows each place followed by its items, then the items without a place. */
type Row =
  | { kind: 'place'; place: StoragePlace }
  | { kind: 'item'; item: DesiredItem }
  | { kind: 'withoutPlace' };

function rowsOf(places: StoragePlace[], items: DesiredItem[]): Row[] {
  const placeIds = new Set(places.map((place) => place.id));
  const rows: Row[] = [];
  for (const place of places) {
    rows.push({ kind: 'place', place });
    for (const item of items) if (item.storagePlaceId === place.id) rows.push({ kind: 'item', item });
  }
  const withoutPlace = items.filter((item) => !item.storagePlaceId || !placeIds.has(item.storagePlaceId));
  if (withoutPlace.length > 0) {
    rows.push({ kind: 'withoutPlace' });
    for (const item of withoutPlace) rows.push({ kind: 'item', item });
  }
  return rows;
}

/**
 * The Storage sub-app: anyone can set up, rename and delete storage places (STO-1), and add, edit and
 * delete the household's desired items in them (STO-2).
 */
export function StorageScreen() {
  const { storagePlaces, desiredItems } = useRepositories();
  const { colors, spacing } = useAppTheme();
  const { t, translate } = useAppTranslation();
  const [places, setPlaces] = useState<StoragePlace[]>([]);
  const [items, setItems] = useState<DesiredItem[]>([]);
  const [listState, setListState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  // Problems with the list itself, shown above it. Form errors are shown in the form.
  const [notice, setNotice] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [formError, setFormError] = useState<Message | null>(null);
  // Only the latest load may update the list, so a slow older response can't overwrite a newer one.
  const latestLoad = useRef(0);

  const load = useCallback(async () => {
    const thisLoad = ++latestLoad.current;
    // Settled separately, so the places still show when the items fail to load, and the other way round.
    const [loadedPlaces, loadedItems] = await Promise.allSettled([storagePlaces.list(), desiredItems.list()]);
    if (thisLoad !== latestLoad.current) return;
    if (loadedPlaces.status === 'fulfilled') setPlaces(loadedPlaces.value);
    if (loadedItems.status === 'fulfilled') setItems(loadedItems.value);
    const placesFailed = loadedPlaces.status === 'rejected';
    const itemsFailed = loadedItems.status === 'rejected';
    if (!placesFailed && !itemsFailed) {
      setListState('loaded');
      return;
    }
    setListState((state) => (state === 'loaded' ? state : 'failed'));
    // Say which list failed.
    setNotice(
      message(placesFailed && itemsFailed ? 'storage.loadAllFailed' : placesFailed ? 'storage.loadFailed' : 'storage.itemsLoadFailed'),
    );
  }, [storagePlaces, desiredItems]);

  useEffect(() => {
    // load() only sets state after awaiting the fetch, so this doesn't render synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const open = (next: Editing) => {
    setEditing(next);
    setFormError(null);
  };

  /** Runs a change, then closes the form and reloads. On failure the form stays open with the error. */
  const change = async (action: () => Promise<unknown>, failure: Message) => {
    try {
      await action();
      open(null);
      setNotice(null);
      await load();
    } catch (e) {
      if (e instanceof PlaceNotFoundError || e instanceof ItemNotFoundError) {
        // Someone else deleted it: there is nothing left to edit.
        open(null);
        setNotice(message(e instanceof PlaceNotFoundError ? 'storage.placeGone' : 'storage.itemGone'));
        await load();
      } else if (e instanceof ChosenPlaceNotFoundError) {
        // Someone else deleted the chosen place: reload, so the form offers only places that exist.
        setFormError(message('storage.chosenPlaceGone'));
        await load();
      } else if (e instanceof PlaceNameTakenError) {
        setFormError(message('storage.nameTaken', { name: e.placeName }));
      } else if (e instanceof ItemNameTakenError) {
        setFormError(message('storage.itemNameTaken', { name: e.itemName }));
      } else {
        setFormError(failure);
      }
    }
  };

  const retry = () => {
    setNotice(null);
    setListState('loading');
    load();
  };

  const rows = rowsOf(places, items);

  const renderRow = (row: Row) => {
    switch (row.kind) {
      case 'place': {
        const { place } = row;
        return editing?.kind === 'place' && editing.place.id === place.id ? (
          <PlaceForm
            initialName={place.name}
            error={formError && translate(formError)}
            onSave={(name) => change(() => storagePlaces.rename(place.id, name), message('storage.renameFailed'))}
            onDelete={() => change(() => storagePlaces.delete(place.id), message('storage.deleteFailed'))}
            onCancel={() => open(null)}
          />
        ) : (
          <List.Item
            title={place.name}
            titleStyle={styles.placeTitle}
            accessibilityRole="button"
            accessibilityLabel={place.name}
            accessibilityHint={t('storage.placeHint')}
            disabled={editing !== null}
            left={(props) => <List.Icon {...props} icon="archive-outline" />}
            right={(props) => <List.Icon {...props} icon="pencil-outline" />}
            onPress={() => open({ kind: 'place', place })}
          />
        );
      }
      case 'withoutPlace':
        return (
          <List.Subheader accessibilityRole="header" style={styles.placeTitle}>
            {t('storage.withoutPlace')}
          </List.Subheader>
        );
      case 'item': {
        const { item } = row;
        return editing?.kind === 'item' && editing.item.id === item.id ? (
          <ItemForm
            item={item}
            places={places}
            error={formError && translate(formError)}
            onSave={(fields) => change(() => desiredItems.update(item.id, fields), message('storage.itemSaveFailed'))}
            onDelete={() => change(() => desiredItems.delete(item.id), message('storage.itemDeleteFailed'))}
            onCancel={() => open(null)}
          />
        ) : (
          <List.Item
            title={item.name}
            description={item.details ?? undefined}
            style={{ paddingLeft: spacing.xl }}
            accessibilityRole="button"
            accessibilityLabel={item.name}
            accessibilityHint={t('storage.itemHint')}
            disabled={editing !== null}
            right={() =>
              item.targetAmount != null ? (
                <Text variant="bodyMedium" style={[styles.target, { color: colors.onSurfaceVariant }]}>
                  {t('storage.target', { amount: item.targetAmount })}
                </Text>
              ) : null
            }
            onPress={() => open({ kind: 'item', item })}
          />
        );
      }
    }
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing.md, gap: spacing.sm }]}>
        {editing?.kind === 'newPlace' ? (
          <PlaceForm
            error={formError && translate(formError)}
            onSave={(name) => change(() => storagePlaces.create(name), message('storage.saveFailed'))}
            onCancel={() => open(null)}
          />
        ) : editing?.kind === 'newItem' ? (
          <ItemForm
            places={places}
            error={formError && translate(formError)}
            onSave={(fields) => change(() => desiredItems.create(fields), message('storage.itemSaveFailed'))}
            onCancel={() => open(null)}
          />
        ) : (
          <View style={[styles.addButtons, { gap: spacing.sm }]}>
            <Button mode="contained" icon="plus" disabled={editing !== null} onPress={() => open({ kind: 'newPlace' })}>
              {t('storage.addPlace')}
            </Button>
            <Button mode="contained-tonal" icon="plus" disabled={editing !== null} onPress={() => open({ kind: 'newItem' })}>
              {t('storage.addItem')}
            </Button>
          </View>
        )}

        <HelperText type="error" visible={notice !== null} accessibilityRole="alert">
          {notice && translate(notice)}
        </HelperText>
        {listState === 'failed' && rows.length > 0 ? (
          // Part of the list loaded: it shows, so the retry button in the empty list isn't there.
          <Button mode="outlined" icon="refresh" style={styles.addButton} onPress={retry}>
            {t('storage.tryAgain')}
          </Button>
        ) : null}

        <FlatList
          data={rows}
          keyExtractor={(row) =>
            row.kind === 'place' ? `place-${row.place.id}` : row.kind === 'item' ? `item-${row.item.id}` : 'without-place'
          }
          ItemSeparatorComponent={Divider}
          ListEmptyComponent={
            listState === 'loading' ? (
              <ActivityIndicator accessibilityLabel={t('storage.loading')} style={{ padding: spacing.md }} />
            ) : listState === 'loaded' ? (
              <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
                {t('storage.empty')}
              </Text>
            ) : (
              <Button mode="outlined" icon="refresh" style={styles.addButton} onPress={retry}>
                {t('storage.tryAgain')}
              </Button>
            )
          }
          renderItem={({ item: row }) => renderRow(row)}
        />
      </View>
    </View>
  );
}

/** Name field with save and cancel, plus delete (after a confirmation) for an existing place. */
function PlaceForm({
  initialName = '',
  error,
  onSave,
  onDelete,
  onCancel,
}: {
  initialName?: string;
  error: string | null;
  onSave: (name: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}) {
  const { spacing } = useAppTheme();
  const { t } = useAppTranslation();
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const canSave = name.trim().length > 0 && !busy;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (canSave) run(() => onSave(name.trim()));
  };

  const confirmDelete = () => {
    setConfirmingDelete(false);
    if (onDelete) run(onDelete);
  };

  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.sm }}>
      <View>
        <TextInput
          mode="outlined"
          label={t('storage.place')}
          placeholder={t('storage.placePlaceholder')}
          accessibilityLabel={t('storage.place')}
          autoFocus
          maxLength={100}
          value={name}
          onChangeText={setName}
          onSubmitEditing={save}
        />
        <HelperText type="error" visible={error !== null} accessibilityRole="alert">
          {error}
        </HelperText>
      </View>
      <View style={[styles.formButtons, { gap: spacing.sm }]}>
        <Button mode="contained" onPress={save} disabled={!canSave} loading={busy}>
          {t('storage.savePlace')}
        </Button>
        <Button mode="text" onPress={onCancel} disabled={busy}>
          {t('storage.cancel')}
        </Button>
        {onDelete ? (
          <Button mode="text" icon="delete-outline" onPress={() => setConfirmingDelete(true)} disabled={busy}>
            {t('storage.deletePlace')}
          </Button>
        ) : null}
      </View>
      <Portal>
        <Dialog visible={confirmingDelete} onDismiss={() => setConfirmingDelete(false)}>
          <Dialog.Title>{t('storage.confirmDeleteTitle', { name: initialName })}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{t('storage.confirmDeleteText')}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmingDelete(false)}>{t('storage.keep')}</Button>
            <Button onPress={confirmDelete}>{t('storage.delete')}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  addButton: { alignSelf: 'flex-start' },
  addButtons: { flexDirection: 'row', flexWrap: 'wrap' },
  placeTitle: { fontWeight: 'bold' },
  target: { alignSelf: 'center' },
  formButtons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
