import type { NativeStackHeaderProps } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Appbar } from 'react-native-paper';

import { LanguageButton } from './LanguageButton';

/**
 * The app bar above every screen, from Paper (ADR 0005), with a back button where there's a way back and
 * the language button (ADR 0013).
 */
export function AppHeader({ back, navigation, options }: NativeStackHeaderProps) {
  const { t } = useTranslation();
  return (
    <Appbar.Header elevated>
      {back ? <Appbar.BackAction accessibilityLabel={t('navigation.back')} onPress={navigation.goBack} /> : null}
      <Appbar.Content title={options.title ?? ''} />
      <LanguageButton />
    </Appbar.Header>
  );
}
