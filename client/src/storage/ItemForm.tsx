import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Dialog, HelperText, Portal, Text, TextInput } from 'react-native-paper';

import { useAppTranslation } from '../i18n/useAppTranslation';
import { useAppTheme } from '../theme';
import type { DesiredItem, DesiredItemFields } from './DesiredItemsRepository';
import { PlacePicker } from './PlacePicker';
import type { StoragePlace } from './StoragePlacesRepository';

/** An empty field or a whole number greater than 0 (#99). */
function parseTargetAmount(text: string): number | undefined | 'invalid' {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  return /^[0-9]+$/.test(trimmed) && Number(trimmed) > 0 ? Number(trimmed) : 'invalid';
}

/** Name, place, target amount and details of a desired item, plus delete (after a confirmation) for an existing one. */
export function ItemForm({
  item,
  initialPlaceId,
  places,
  error,
  onSave,
  onDelete,
  onCancel,
}: {
  item?: DesiredItem;
  /** The place a new item starts in. */
  initialPlaceId?: string;
  places: StoragePlace[];
  error: string | null;
  onSave: (fields: DesiredItemFields) => Promise<void>;
  onDelete?: () => Promise<void>;
  onCancel: () => void;
}) {
  const { t } = useAppTranslation();
  const { spacing } = useAppTheme();
  const [name, setName] = useState(item?.name ?? '');
  const [storagePlaceId, setStoragePlaceId] = useState(item?.storagePlaceId ?? initialPlaceId);
  const [targetAmount, setTargetAmount] = useState(item?.targetAmount?.toString() ?? '');
  const [details, setDetails] = useState(item?.details ?? '');
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  // A place deleted meanwhile (the list reloads after "The chosen place no longer exists") counts as no
  // place, both in the picker and when saving.
  const placeId = places.some((place) => place.id === storagePlaceId) ? storagePlaceId : undefined;
  const parsedTarget = parseTargetAmount(targetAmount);
  const canSave = name.trim().length > 0 && parsedTarget !== 'invalid' && !busy;

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!canSave) return;
    const fields: DesiredItemFields = { name: name.trim() };
    if (details.trim()) fields.details = details.trim();
    if (parsedTarget !== undefined) fields.targetAmount = parsedTarget;
    if (placeId) fields.storagePlaceId = placeId;
    run(() => onSave(fields));
  };

  const confirmDelete = () => {
    setConfirmingDelete(false);
    if (onDelete) run(onDelete);
  };

  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.sm }}>
      <TextInput
        mode="outlined"
        label={t('storage.item')}
        placeholder={t('storage.itemPlaceholder')}
        accessibilityLabel={t('storage.item')}
        autoFocus
        maxLength={100}
        value={name}
        onChangeText={setName}
      />
      <PlacePicker places={places} value={placeId} onChange={setStoragePlaceId} />
      <View>
        <TextInput
          mode="outlined"
          label={t('storage.targetAmount')}
          accessibilityLabel={t('storage.targetAmount')}
          keyboardType="number-pad"
          value={targetAmount}
          onChangeText={setTargetAmount}
          error={parsedTarget === 'invalid'}
        />
        <HelperText type={parsedTarget === 'invalid' ? 'error' : 'info'}>
          {parsedTarget === 'invalid' ? t('storage.targetAmountInvalid') : t('storage.targetAmountHint')}
        </HelperText>
      </View>
      <TextInput
        mode="outlined"
        label={t('storage.details')}
        placeholder={t('storage.detailsPlaceholder')}
        accessibilityLabel={t('storage.details')}
        maxLength={500}
        value={details}
        onChangeText={setDetails}
      />
      <HelperText type="error" visible={error !== null} accessibilityRole="alert">
        {error}
      </HelperText>
      <View style={[styles.buttons, { gap: spacing.sm }]}>
        <Button mode="contained" onPress={save} disabled={!canSave} loading={busy}>
          {t('storage.saveItem')}
        </Button>
        <Button mode="text" onPress={onCancel} disabled={busy}>
          {t('storage.cancel')}
        </Button>
        {onDelete ? (
          <Button mode="text" icon="delete-outline" onPress={() => setConfirmingDelete(true)} disabled={busy}>
            {t('storage.deleteItem')}
          </Button>
        ) : null}
      </View>
      <Portal>
        <Dialog visible={confirmingDelete} onDismiss={() => setConfirmingDelete(false)}>
          <Dialog.Title>{t('storage.confirmDeleteTitle', { name: item?.name ?? '' })}</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">{t('storage.confirmDeleteItemText')}</Text>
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
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
