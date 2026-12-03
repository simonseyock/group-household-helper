import { useTranslation } from 'react-i18next';

import { Placeholder } from '../navigation/Placeholder';

/** The Buy sub-app: shopping trips and ticking off items. Filled by #81. */
export function BuyScreen() {
  const { t } = useTranslation();
  return <Placeholder text={t('buy.placeholder')} />;
}
