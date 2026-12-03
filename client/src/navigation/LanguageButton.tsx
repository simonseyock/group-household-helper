import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, List, Portal } from 'react-native-paper';

import { chooseLanguage, isLanguage, languageNames, languages } from '../i18n';

/**
 * A small button in the app bar showing the current language, which opens a dialog to switch (ADR 0013).
 * A dialog rather than Paper's Menu: on the web the Menu sometimes stayed closed when tapped right after
 * the page loaded.
 */
export function LanguageButton() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = isLanguage(i18n.language) ? i18n.language : 'en';

  return (
    <>
      <Button
        compact
        icon="translate"
        accessibilityLabel={t('language.button', { name: languageNames[current] })}
        onPress={() => setOpen(true)}
      >
        {current.toUpperCase()}
      </Button>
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
                onPress={() => {
                  setOpen(false);
                  chooseLanguage(language);
                }}
              />
            ))}
          </Dialog.Content>
        </Dialog>
      </Portal>
    </>
  );
}
