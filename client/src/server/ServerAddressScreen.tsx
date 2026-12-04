import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { useAppTranslation } from '../i18n/useAppTranslation';
import { useAppTheme } from '../theme';
import { checkServer } from './checkServer';
import { useServerAddress } from './ServerAddressContext';
import { parseServerAddress } from './serverAddress';

type Problem = { kind: 'invalid' } | { kind: 'unreachable'; serverAddress: string } | { kind: 'saveFailed' };

/**
 * Where the Android app's server address is set (#88): on first launch before anything else, and
 * later from the start screen. An address is only saved once a household server answers there,
 * unless the user saves it anyway (e.g. the server is off right now).
 */
export function ServerAddressScreen() {
  const { colors, spacing } = useAppTheme();
  const { t } = useAppTranslation();
  const router = useRouter();
  const { state, save } = useServerAddress();
  const current = state.status === 'loaded' ? state.serverAddress : null;
  const [input, setInput] = useState(current ?? '');
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const finish = async (serverAddress: string) => {
    try {
      await save(serverAddress);
    } catch {
      setProblem({ kind: 'saveFailed' });
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const connect = async () => {
    const serverAddress = parseServerAddress(input);
    if (serverAddress === null) {
      setProblem({ kind: 'invalid' });
      return;
    }
    setProblem(null);
    setChecking(true);
    const answers = await checkServer(serverAddress);
    setChecking(false);
    if (answers) {
      await finish(serverAddress);
    } else {
      setProblem({ kind: 'unreachable', serverAddress });
    }
  };

  const changeInput = (text: string) => {
    setInput(text);
    setProblem(null);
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
        onSubmitEditing={connect}
      />
      <HelperText type="error" visible={problem !== null} accessibilityRole="alert">
        {problem?.kind === 'invalid' && t('server.invalid')}
        {problem?.kind === 'unreachable' && t('server.unreachable', { serverAddress: problem.serverAddress })}
        {problem?.kind === 'saveFailed' && t('server.saveFailed')}
      </HelperText>
      <View style={[styles.actions, { gap: spacing.sm }]}>
        {problem?.kind === 'unreachable' ? (
          <Button mode="outlined" onPress={() => finish(problem.serverAddress)}>
            {t('server.saveAnyway')}
          </Button>
        ) : null}
        <Button mode="contained" onPress={connect} loading={checking} disabled={checking || input.trim() === ''}>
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
