import type { ComponentProps } from 'react';
import { Link, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { Icon, Surface, Text } from 'react-native-paper';

import { useAppTheme } from '../theme';

type SubApp = {
  titleKey: 'subApps.buy' | 'subApps.order' | 'subApps.storage';
  href: Href;
  icon: ComponentProps<typeof Icon>['source'];
};

/** One button per sub-app, in the order they appear on the start screen. */
const subApps: SubApp[] = [
  { titleKey: 'subApps.buy', href: '/buy', icon: 'cart-outline' },
  { titleKey: 'subApps.order', href: '/order', icon: 'playlist-plus' },
  { titleKey: 'subApps.storage', href: '/storage', icon: 'fridge-outline' },
];

/** The screen the app opens on: big buttons, one for each sub-app. */
export function StartScreen() {
  const { colors, spacing } = useAppTheme();
  const { t } = useTranslation();
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.md, gap: spacing.md }]}
    >
      {subApps.map((subApp) => (
        <Link key={subApp.titleKey} href={subApp.href} asChild>
          <Pressable accessibilityLabel={t(subApp.titleKey)} style={styles.button}>
            {({ pressed }) => (
              <Surface
                elevation={pressed ? 1 : 2}
                style={[
                  styles.surface,
                  { backgroundColor: colors.primaryContainer, padding: spacing.lg, gap: spacing.md },
                ]}
              >
                <Icon source={subApp.icon} size={48} color={colors.onPrimaryContainer} />
                <Text variant="headlineMedium" style={{ color: colors.onPrimaryContainer }}>
                  {t(subApp.titleKey)}
                </Text>
              </Surface>
            )}
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  button: { borderRadius: 16 },
  surface: { borderRadius: 16, minHeight: 120, flexDirection: 'row', alignItems: 'center' },
});
