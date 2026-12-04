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
import { PlaceNameTakenError, PlaceNotFoundError, type StoragePlace } from './StoragePlacesRepository';
import { message, useAppTranslation, type Message } from '../i18n/useAppTranslation';

/**
 * Which form is open: one for a new place, or one for an existing place. Only one edit is possible at a
 * time: while a form is open, "Add place" and the other places are disabled.
 */
type Editing = { kind: 'new' } | { kind: 'existing'; place: StoragePlace } | null;

/** The Storage sub-app: anyone can set up, rename and delete storage places (STO-1). */
export function StorageScreen() {
  const { storagePlaces } = useRepositories();
  const { colors, spacing } = useAppTheme();
  const { t, translate } = useAppTranslation();
  const [places, setPlaces] = useState<StoragePlace[]>([]);
  const [listState, setListState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  // Problems with the list itself, shown above it. Form errors are shown in the form.
  const [notice, setNotice] = useState<Message | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [formError, setFormError] = useState<Message | null>(null);
  // Only the latest load may update the list, so a slow older response can't overwrite a newer one.
  const latestLoad = useRef(0);

  const load = useCallback(async () => {
    const thisLoad = ++latestLoad.current;
    try {
      const loaded = await storagePlaces.list();
      if (thisLoad !== latestLoad.current) return;
      setPlaces(loaded);
      setListState('loaded');
    } catch {
      if (thisLoad !== latestLoad.current) return;
      setListState((state) => (state === 'loaded' ? state : 'failed'));
      setNotice(message('storage.loadFailed'));
    }
  }, [storagePlaces]);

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
      if (e instanceof PlaceNotFoundError) {
        // Someone else deleted the place: there is nothing left to edit.
        open(null);
        setNotice(message('storage.placeGone'));
        await load();
      } else {
        setFormError(e instanceof PlaceNameTakenError ? message('storage.nameTaken', { name: e.placeName }) : failure);
      }
    }
  };

  const retry = () => {
    setNotice(null);
    setListState('loading');
    load();
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing.md, gap: spacing.sm }]}>
        {editing?.kind === 'new' ? (
          <PlaceForm
            error={formError && translate(formError)}
            onSave={(name) => change(() => storagePlaces.create(name), message('storage.saveFailed'))}
            onCancel={() => open(null)}
          />
        ) : (
          <Button
            mode="contained"
            icon="plus"
            style={styles.addButton}
            disabled={editing !== null}
            onPress={() => open({ kind: 'new' })}
          >
            {t('storage.addPlace')}
          </Button>
        )}

        <HelperText type="error" visible={notice !== null} accessibilityRole="alert">
          {notice && translate(notice)}
        </HelperText>

        <FlatList
          data={places}
          keyExtractor={(place) => place.id}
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
          renderItem={({ item: place }) =>
            editing?.kind === 'existing' && editing.place.id === place.id ? (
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
                accessibilityRole="button"
                accessibilityLabel={place.name}
                accessibilityHint={t('storage.placeHint')}
                disabled={editing !== null}
                left={(props) => <List.Icon {...props} icon="archive-outline" />}
                right={(props) => <List.Icon {...props} icon="pencil-outline" />}
                onPress={() => open({ kind: 'existing', place })}
              />
            )
          }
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
  formButtons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
