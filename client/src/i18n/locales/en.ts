// The English texts: the source for every other language and the fallback (ADR 0013).
// `as const` keeps each text's literal type, so useAppTranslation() can check keys and {{placeholders}}.
export const en = {
  app: {
    title: 'Group Household Helper',
  },
  language: {
    button: 'Language: {{name}}',
    title: 'Language',
  },
  navigation: {
    back: 'Back',
  },
  subApps: {
    buy: 'Buy',
    order: 'Order',
    storage: 'Storage',
  },
  buy: {
    placeholder: 'Shopping trips will be here.',
  },
  orders: {
    heading: 'Open orders',
    item: 'Item',
    itemPlaceholder: 'e.g. Penne',
    amount: 'Amount',
    add: 'Add order',
    loading: 'Loading orders',
    empty: 'Nothing to buy right now.',
    loadFailed: 'Could not load orders.',
    createFailed: 'Could not create the order.',
  },
  storage: {
    addPlace: 'Add place',
    place: 'Place',
    placePlaceholder: 'e.g. Fridge',
    placeHint: 'Rename or delete this place',
    savePlace: 'Save place',
    cancel: 'Cancel',
    deletePlace: 'Delete place',
    loading: 'Loading storage places',
    empty: 'No storage places yet.',
    tryAgain: 'Try again',
    loadFailed: 'Could not load the storage places.',
    saveFailed: 'Could not save the place.',
    renameFailed: 'Could not rename the place.',
    deleteFailed: 'Could not delete the place.',
    nameTaken: 'Another place is already called "{{name}}".',
    placeGone: 'This place no longer exists. Someone else may have deleted it.',
    confirmDeleteTitle: 'Delete {{name}}?',
    confirmDeleteText: 'The place is deleted for the whole household.',
    keep: 'Keep',
    delete: 'Delete',
  },
} as const;
