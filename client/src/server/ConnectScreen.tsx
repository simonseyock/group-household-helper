import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, HelperText, Text } from 'react-native-paper';

import { useAppTranslation } from '../i18n/useAppTranslation';
import { useAppTheme } from '../theme';
import { useServerAddress } from './ServerAddressContext';
import { parseServerAddress } from './serverAddress';
import { useServerConnection } from './useServerConnection';

/**
 * Opened by the link `grouphouseholdhelper://connect?server=<web address>` (#101), e.g. from the
 * household's web page after installing the app. It connects the app to that server without typing:
 * the same check as the setup screen, then the start screen. If the app is already connected to
 * another server, it asks first.
 */
export function ConnectScreen() {
  const { colors, spacing } = useAppTheme();
  const { t } = useAppTranslation();
  const router = useRouter();
  const { server } = useLocalSearchParams<{ server?: string }>();
  const serverAddress = typeof server === 'string' ? parseServerAddress(server) : null;
  const { state } = useServerAddress();
  const current = state.status === 'loaded' ? state.serverAddress : null;

  // The address the app has when the link arrives. Saving changes `current`, which mustn't turn
  // this screen into a question.
  const [currentOnArrival] = useState(current);
  const [confirmed, setConfirmed] = useState(false);
  const toStart = () => router.dismissTo('/');
  const { checking, problem, connect, saveAnyway } = useServerConnection(toStart);

  const alreadyConnected = serverAddress !== null && serverAddress === currentOnArrival;
  const mustAsk = serverAddress !== null && currentOnArrival !== null && !alreadyConnected && !confirmed;
  const started = useRef(false);

  useEffect(() => {
    if (alreadyConnected) {
      router.dismissTo('/');
    } else if (serverAddress !== null && !mustAsk && !started.current) {
      started.current = true;
      connect(serverAddress);
    }
  }, [alreadyConnected, mustAsk, serverAddress, connect, router]);

  const enterByHand = () => router.replace('/server');

  let body;
  if (serverAddress === null) {
    body = (
      <>
        <Text variant="bodyLarge">{t('connect.invalidLink')}</Text>
        <View style={[styles.actions, { gap: spacing.sm }]}>
          <Button mode="contained" onPress={enterByHand}>
            {t('connect.enterByHand')}
          </Button>
        </View>
      </>
    );
  } else if (mustAsk) {
    body = (
      <>
        <Text variant="bodyLarge">
          {t('connect.replaceQuestion', { serverAddress, currentServerAddress: currentOnArrival })}
        </Text>
        <View style={[styles.actions, { gap: spacing.sm }]}>
          <Button mode="outlined" onPress={toStart}>
            {t('connect.keep')}
          </Button>
          <Button mode="contained" onPress={() => setConfirmed(true)}>
            {t('connect.replace')}
          </Button>
        </View>
      </>
    );
  } else {
    body = (
      <>
        {problem === null ? <Text variant="bodyLarge">{t('connect.connecting', { serverAddress })}</Text> : null}
        {checking ? <ActivityIndicator accessibilityLabel={t('connect.checking')} /> : null}
        <HelperText type="error" visible={problem !== null} accessibilityRole="alert">
          {problem?.kind === 'unreachable' && t('server.unreachable', { serverAddress: problem.serverAddress })}
          {problem?.kind === 'saveFailed' && t('server.saveFailed')}
        </HelperText>
        {problem !== null ? (
          <View style={[styles.actions, { gap: spacing.sm }]}>
            <Button mode="text" onPress={enterByHand}>
              {t('connect.enterByHand')}
            </Button>
            {problem.kind === 'unreachable' ? (
              <Button mode="outlined" onPress={() => saveAnyway(serverAddress)}>
                {t('server.saveAnyway')}
              </Button>
            ) : null}
            <Button mode="contained" onPress={() => connect(serverAddress)}>
              {t('connect.tryAgain')}
            </Button>
          </View>
        ) : null}
      </>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { padding: spacing.md, gap: spacing.md }]}
    >
      {body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap' },
});
