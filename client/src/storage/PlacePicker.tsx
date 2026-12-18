import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, List, Menu, Text } from 'react-native-paper';

import { useAppTranslation } from '../i18n/useAppTranslation';
import { useAppTheme } from '../theme';
import type { StoragePlace } from './StoragePlacesRepository';

/** Chooses an item's place, or no place (ADR 0006: an item is in at most one place). */
export function PlacePicker({
  places,
  value,
  onChange,
}: {
  places: StoragePlace[];
  value: string | undefined;
  onChange: (storagePlaceId: string | undefined) => void;
}) {
  const { t } = useAppTranslation();
  const { colors, spacing } = useAppTheme();
  const [open, setOpen] = useState(false);
  const selected = places.find((place) => place.id === value);
  const options: { id: string | undefined; name: string }[] = [
    { id: undefined, name: t('storage.noPlace') },
    ...places,
  ];

  const field = (
    <Pressable
      role="combobox"
      aria-expanded={open}
      accessibilityLabel={t('storage.place')}
      onPress={() => setOpen(true)}
      style={[styles.field, { borderColor: colors.outline, paddingHorizontal: spacing.md }]}
    >
      <View>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          {t('storage.place')}
        </Text>
        <Text variant="bodyLarge">{selected?.name ?? t('storage.noPlace')}</Text>
      </View>
      <Icon source="menu-down" size={24} color={colors.onSurfaceVariant} />
    </Pressable>
  );

  // Mounted only while open: mounted closed, Paper's Menu runs a hide animation on its first render that
  // closes it again if it's opened within that animation.
  if (!open) return field;
  return (
    <Menu visible anchor={field} anchorPosition="bottom" onDismiss={() => setOpen(false)}>
      {options.map((option) => (
        <List.Item
          key={option.id ?? 'none'}
          title={option.name}
          role="option"
          aria-selected={option.id === value}
          accessibilityLabel={option.name}
          right={(props) => (option.id === value ? <List.Icon {...props} icon="check" /> : null)}
          onPress={() => {
            setOpen(false);
            onChange(option.id);
          }}
        />
      ))}
    </Menu>
  );
}

const styles = StyleSheet.create({
  field: {
    borderWidth: 1,
    borderRadius: 4,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
