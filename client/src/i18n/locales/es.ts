import type { Messages } from './messages';

// The Spanish texts. The type makes a missing or extra key a compile error.
export const es: Messages = {
  app: {
    title: 'Group Household Helper',
  },
  language: {
    button: 'Idioma: {{name}}',
    title: 'Idioma',
  },
  navigation: {
    back: 'Atrás',
  },
  subApps: {
    buy: 'Comprar',
    order: 'Pedir',
    storage: 'Despensa',
  },
  buy: {
    placeholder: 'Aquí aparecerán las compras.',
  },
  orders: {
    heading: 'Pedidos abiertos',
    item: 'Artículo',
    itemPlaceholder: 'p. ej. Penne',
    amount: 'Cantidad',
    add: 'Añadir pedido',
    loading: 'Cargando pedidos',
    empty: 'Ahora no hay nada que comprar.',
    loadFailed: 'No se pudieron cargar los pedidos.',
    createFailed: 'No se pudo crear el pedido.',
  },
  server: {
    title: 'Dirección del servidor',
    change: 'Cambiar la dirección del servidor',
    intro: 'Introduce la dirección del servidor de tu casa: la que abre la página web de la casa en el navegador.',
    address: 'Dirección del servidor',
    addressPlaceholder: 'p. ej. 192.168.1.10:8080',
    invalid: 'Esa dirección no es válida. Un ejemplo: 192.168.1.10:8080.',
    unreachable: 'Ningún servidor de la casa responde en {{serverAddress}}.',
    saveFailed: 'No se pudo guardar la dirección.',
    saveAnyway: 'Guardar de todos modos',
    connect: 'Conectar',
  },
  storage: {
    addPlace: 'Añadir lugar',
    place: 'Lugar',
    placePlaceholder: 'p. ej. Nevera',
    placeHint: 'Cambiar el nombre o eliminar este lugar',
    savePlace: 'Guardar lugar',
    cancel: 'Cancelar',
    deletePlace: 'Eliminar lugar',
    loading: 'Cargando lugares',
    empty: 'Todavía no hay lugares.',
    tryAgain: 'Reintentar',
    loadFailed: 'No se pudieron cargar los lugares.',
    saveFailed: 'No se pudo guardar el lugar.',
    renameFailed: 'No se pudo cambiar el nombre del lugar.',
    deleteFailed: 'No se pudo eliminar el lugar.',
    nameTaken: 'Ya hay un lugar llamado «{{name}}».',
    placeGone: 'Este lugar ya no existe. Puede que otra persona lo haya eliminado.',
    confirmDeleteTitle: '¿Eliminar {{name}}?',
    confirmDeleteText: 'El lugar se elimina para toda la casa.',
    keep: 'Conservar',
    delete: 'Eliminar',
  },
};
