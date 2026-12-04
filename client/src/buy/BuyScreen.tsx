
import { Placeholder } from '../navigation/Placeholder';
import { useAppTranslation } from '../i18n/useAppTranslation';

/** The Buy sub-app: shopping trips and ticking off items. Filled by #81. */
export function BuyScreen() {
  const { t } = useAppTranslation();
  return <Placeholder text={t('buy.placeholder')} />;
}
