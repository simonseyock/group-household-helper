import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { useAppTranslation } from '../i18n/useAppTranslation';
import { useAppTheme } from '../theme';
import { useServerAddress } from './ServerAddressContext';
import { parseServerAddress } from './serverAddress';
import { useServerConnection } from './useServerConnection';

/**
 * Where the Android app's server address is set (#88): on first launch before anything else, and
 * later from the start screen. An address is only saved once a household server answers there,
 * unless the user saves it anyway (e.g. the server is off right now).
 */
export function ServerAddressScreen() {
  const { colors, spacing } = useAppTheme();
  const { t } = useAppTranslation();
  const router = useRouter();
  const { state } = useServerAddress();
  const current = state.status === 'loaded' ? state.serverAddress : null;
  const [input, setInput] = useState(current ?? '');
  const [invalid, setInvalid] = useState(false);
  const { checking, problem: connectionProblem, connect, saveAnyway, clearProblem } = useServerConnection(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  });
  const problem = invalid ? ({ kind: 'invalid' } as const) : connectionProblem;

  const submit = () => {
    const serverAddress = parseServerAddress(input);
    setInvalid(serverAddress === null);
    if (serverAddress === null) {
      clearProblem();
    } else {
      connect(serverAddress);
    }
  };

  const changeInput = (text: string) => {
    setInput(text);
    setInvalid(false);
    clearProblem();
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.md, gap: spacing.sm }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text variant="bodyLarge">{t('server.intro')}</Text>
      <TextInput
        mode="outlined"
        label={t('server.address')}
        accessibilityLabel={t('server.address')}
        placeholder={t('server.addressPlaceholder')}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        value={input}
        onChangeText={changeInput}
        onSubmitEditing={submit}
      />
      <HelperText type="error" visible={problem !== null} accessibilityRole="alert">
        {problem?.kind === 'invalid' && t('server.invalid')}
        {problem?.kind === 'unreachable' && t('server.unreachable', { serverAddress: problem.serverAddress })}
        {problem?.kind === 'saveFailed' && t('server.saveFailed')}
      </HelperText>
      <View style={[styles.actions, { gap: spacing.sm }]}>
        {problem?.kind === 'unreachable' ? (
          <Button mode="outlined" onPress={() => saveAnyway(problem.serverAddress)}>
            {t('server.saveAnyway')}
          </Button>
        ) : null}
        <Button mode="contained" onPress={submit} loading={checking} disabled={checking || input.trim() === ''}>
          {t('server.connect')}
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap' },
});
