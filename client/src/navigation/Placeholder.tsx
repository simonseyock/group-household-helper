import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { useAppTheme } from '../theme';

/** Stands in for a sub-app's content until its slice fills it. */
export function Placeholder({ text }: { text: string }) {
  const { colors, spacing } = useAppTheme();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background, padding: spacing.md }]}>
      <Text variant="bodyLarge" style={{ color: colors.onSurfaceVariant }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
