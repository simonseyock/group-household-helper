import type { Messages } from './messages';

// The German texts. The type makes a missing or extra key a compile error.
export const de: Messages = {
  app: {
    title: 'Group Household Helper',
  },
  language: {
    button: 'Sprache: {{name}}',
    title: 'Sprache',
  },
  navigation: {
    back: 'Zurück',
  },
  subApps: {
    buy: 'Einkaufen',
    order: 'Bestellen',
    storage: 'Vorrat',
  },
  buy: {
    placeholder: 'Hier kommen bald die Einkäufe hin.',
  },
  orders: {
    heading: 'Offene Bestellungen',
    item: 'Artikel',
    itemPlaceholder: 'z. B. Penne',
    amount: 'Menge',
    add: 'Bestellung hinzufügen',
    loading: 'Bestellungen werden geladen',
    empty: 'Gerade gibt es nichts zu kaufen.',
    loadFailed: 'Die Bestellungen konnten nicht geladen werden.',
    createFailed: 'Die Bestellung konnte nicht angelegt werden.',
  },
  storage: {
    addPlace: 'Ort hinzufügen',
    place: 'Ort',
    placePlaceholder: 'z. B. Kühlschrank',
    placeHint: 'Ort umbenennen oder löschen',
    savePlace: 'Ort speichern',
    cancel: 'Abbrechen',
    deletePlace: 'Ort löschen',
    loading: 'Orte werden geladen',
    empty: 'Noch keine Orte.',
    tryAgain: 'Erneut versuchen',
    loadFailed: 'Die Orte konnten nicht geladen werden.',
    saveFailed: 'Der Ort konnte nicht gespeichert werden.',
    renameFailed: 'Der Ort konnte nicht umbenannt werden.',
    deleteFailed: 'Der Ort konnte nicht gelöscht werden.',
    nameTaken: 'Es gibt schon einen Ort namens „{{name}}“.',
    placeGone: 'Diesen Ort gibt es nicht mehr. Vielleicht hat ihn jemand anderes gelöscht.',
    confirmDeleteTitle: '{{name}} löschen?',
    confirmDeleteText: 'Der Ort wird für den ganzen Haushalt gelöscht.',
    keep: 'Behalten',
    delete: 'Löschen',
  },
};
