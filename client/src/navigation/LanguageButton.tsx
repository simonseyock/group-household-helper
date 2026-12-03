import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions } from 'react-native';
import { Button, Dialog, List, Menu, Portal } from 'react-native-paper';

import { chooseLanguage, isLanguage, languageNames, languages, type Language } from '../i18n';

/** From this window width on (Material's medium width), the languages open as a dropdown, below as a dialog. */
const DROPDOWN_MIN_WIDTH_DP = 600;

/** A small button in the app bar showing the current language, to switch it (ADR 0013). */
export function LanguageButton() {
  const { t, i18n } = useTranslation();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const current = isLanguage(i18n.language) ? i18n.language : 'en';

  const choose = (language: Language) => {
    setOpen(false);
    chooseLanguage(language);
  };

  const button = (
    <Button
      compact
      icon="translate"
      accessibilityLabel={t('language.button', { name: languageNames[current] })}
      onPress={() => setOpen(true)}
    >
      {current.toUpperCase()}
    </Button>
  );

  if (width >= DROPDOWN_MIN_WIDTH_DP) {
    // The Menu is mounted only while open. Mounted closed, Paper's Menu runs a hide animation on its first
    // render, which closes it again if it's opened within that animation (a tap right after page load).
    return open ? (
      <Menu visible anchor={button} anchorPosition="bottom" onDismiss={() => setOpen(false)}>
        {languages.map((language) => (
          <Menu.Item
            key={language}
            title={languageNames[language]}
            trailingIcon={language === current ? 'check' : undefined}
            onPress={() => choose(language)}
          />
        ))}
      </Menu>
    ) : (
      button
    );
  }

  return (
    <>
      {button}
      <Portal>
        <Dialog visible={open} onDismiss={() => setOpen(false)}>
          <Dialog.Title>{t('language.title')}</Dialog.Title>
          <Dialog.Content>
            {languages.map((language) => (
              <List.Item
                key={language}
                title={languageNames[language]}
                accessibilityRole="menuitem"
                accessibilityLabel={languageNames[language]}
                accessibilityState={{ selected: language === current }}
                right={(props) => (language === current ? <List.Icon {...props} icon="check" /> : null)}
                onPress={() => choose(language)}
              />
            ))}
          </Dialog.Content>
        </Dialog>
      </Portal>
    </>
  );
}
