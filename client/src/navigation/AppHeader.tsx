import type { ReactNode } from 'react';
import type { NativeStackHeaderProps } from 'expo-router';
import { Appbar } from 'react-native-paper';

import { LanguageButton } from './LanguageButton';
import { useAppTranslation } from '../i18n/useAppTranslation';

/**
 * The app bar above every screen, from Paper (ADR 0005), with a back button where there's a way
 * back and the language button (ADR 0013). `actions` (Appbar.Action elements) go on the right, before
 * the language button. They're a prop rather than the `headerRight` option, because the native stack
 * would also render that into its own hidden header.
 */
export function AppHeader({ back, navigation, options, actions }: NativeStackHeaderProps & { actions?: ReactNode }) {
  const { t } = useAppTranslation();
  return (
    <Appbar.Header elevated>
      {back ? <Appbar.BackAction accessibilityLabel={t('navigation.back')} onPress={navigation.goBack} /> : null}
      <Appbar.Content title={options.title ?? ''} />
      {actions}
      <LanguageButton />
    </Appbar.Header>
  );
}
