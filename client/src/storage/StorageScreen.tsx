import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Divider, HelperText, List, Text, TextInput } from 'react-native-paper';

import { useRepositories } from '../data/RepositoriesContext';
import { useAppTheme } from '../theme';
import { PlaceNameTakenError, type StoragePlace } from './StoragePlacesRepository';

/** Which form is open: one for a new place, or one for an existing place. At most one at a time. */
type Editing = { kind: 'new' } | { kind: 'existing'; place: StoragePlace } | null;

/** The Storage sub-app: anyone can set up, rename and delete storage places (STO-1). */
export function StorageScreen() {
  const { storagePlaces } = useRepositories();
  const { colors, spacing } = useAppTheme();
  const [places, setPlaces] = useState<StoragePlace[]>([]);
  const [listState, setListState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const [editing, setEditing] = useState<Editing>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setPlaces(await storagePlaces.list());
      setListState('loaded');
    } catch {
      setListState((state) => (state === 'loaded' ? state : 'failed'));
      setError('Could not load the storage places.');
    }
  }, [storagePlaces]);

  useEffect(() => {
    // load() only sets state after awaiting the fetch, so this doesn't render synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  /** Runs a change, then closes the form and reloads. On failure the form stays open with the error. */
  const change = async (action: () => Promise<unknown>, failure: string) => {
    try {
      await action();
      setEditing(null);
      setError(null);
      await load();
    } catch (e) {
      setError(e instanceof PlaceNameTakenError ? e.message : failure);
    }
  };

  const open = (next: Editing) => {
    setEditing(next);
    setError(null);
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { padding: spacing.md, gap: spacing.sm }]}>
        {editing?.kind === 'new' ? (
          <PlaceForm
            onSave={(name) => change(() => storagePlaces.create(name), 'Could not save the place.')}
            onCancel={() => open(null)}
          />
        ) : (
          <Button mode="contained" icon="plus" style={styles.addButton} onPress={() => open({ kind: 'new' })}>
            Add place
          </Button>
        )}

        <HelperText type="error" visible={error !== null} accessibilityRole="alert">
          {error}
        </HelperText>

        <FlatList
          data={places}
          keyExtractor={(place) => place.id}
          ItemSeparatorComponent={Divider}
          ListEmptyComponent={
            listState === 'loading' ? (
              <ActivityIndicator accessibilityLabel="Loading storage places" style={{ padding: spacing.md }} />
            ) : listState === 'loaded' ? (
              <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
                No storage places yet.
              </Text>
            ) : undefined
          }
          renderItem={({ item: place }) =>
            editing?.kind === 'existing' && editing.place.id === place.id ? (
              <PlaceForm
                initialName={place.name}
                onSave={(name) => change(() => storagePlaces.rename(place.id, name), 'Could not rename the place.')}
                onDelete={() => change(() => storagePlaces.delete(place.id), 'Could not delete the place.')}
                onCancel={() => open(null)}
              />
            ) : (
              <List.Item
                title={place.name}
                accessibilityRole="button"
                accessibilityLabel={place.name}
                accessibilityHint="Rename or delete this place"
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

/** Name field with save and cancel, plus delete for an existing place. */
function PlaceForm({
  initialName = '',
  onSave,
  onDelete,
  onCancel,
}: {
  initialName?: string;
  onSave: (name: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}) {
  const { spacing } = useAppTheme();
  const [name, setName] = useState(initialName);
  const [busy, setBusy] = useState(false);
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

  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.sm }}>
      <TextInput
        mode="outlined"
        label="Place"
        placeholder="e.g. Fridge"
        accessibilityLabel="Place"
        autoFocus
        value={name}
        onChangeText={setName}
        onSubmitEditing={save}
      />
      <View style={[styles.formButtons, { gap: spacing.sm }]}>
        <Button mode="contained" onPress={save} disabled={!canSave} loading={busy}>
          Save place
        </Button>
        <Button mode="text" onPress={onCancel} disabled={busy}>
          Cancel
        </Button>
        {onDelete ? (
          <Button mode="text" icon="delete-outline" onPress={() => run(onDelete)} disabled={busy}>
            Delete place
          </Button>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' },
  addButton: { alignSelf: 'flex-start' },
  formButtons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
