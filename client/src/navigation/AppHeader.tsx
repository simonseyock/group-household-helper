import type { NativeStackHeaderProps } from 'expo-router';
import { Appbar } from 'react-native-paper';

/** The app bar above every screen, from Paper (ADR 0005), with a back button where there's a way back. */
export function AppHeader({ back, navigation, options }: NativeStackHeaderProps) {
  return (
    <Appbar.Header elevated>
      {back ? <Appbar.BackAction onPress={navigation.goBack} /> : null}
      <Appbar.Content title={options.title ?? ''} />
    </Appbar.Header>
  );
}
