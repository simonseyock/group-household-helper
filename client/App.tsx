import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, useColorScheme, View } from 'react-native';
import { Appbar, Button, Card, Chip, PaperProvider, Text } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { themeFor, useAppTheme } from './src/theme';

export default function App() {
  const theme = themeFor(useColorScheme());
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <PlaceholderScreen />
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
      </PaperProvider>
    </SafeAreaProvider>
  );
}

// Placeholder until the orders screen (#7) exists. It shows the theme's main
// color roles so the palette can be checked on web and Android.
function PlaceholderScreen() {
  const { colors, spacing } = useAppTheme();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <Appbar.Header elevated>
        <Appbar.Content title="Group Household Helper" />
      </Appbar.Header>
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
        <Card mode="contained" style={{ backgroundColor: colors.tertiaryContainer }}>
          <Card.Content>
            <Text variant="labelLarge" style={{ color: colors.onTertiaryContainer }}>
              In the pot
            </Text>
            <Text variant="headlineMedium" style={{ color: colors.onTertiaryContainer }}>
              € 0.00
            </Text>
          </Card.Content>
        </Card>
        <Card mode="elevated">
          <Card.Title title="Orders" subtitle="Coming soon" />
          <Card.Content style={[styles.row, { gap: spacing.sm }]}>
            <Chip icon="cart-outline" style={{ backgroundColor: colors.secondaryContainer }}>
              Open
            </Chip>
            <Chip icon="check" mode="outlined">
              Fulfilled
            </Chip>
          </Card.Content>
          <Card.Actions>
            <Button mode="outlined">Cancel</Button>
            <Button mode="contained" icon="plus">
              New order
            </Button>
          </Card.Actions>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
