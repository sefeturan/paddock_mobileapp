import type { TranslateParams, TranslationKey } from '@/i18n';
import { isJolpicaError } from '@/services/jolpica/errors';

type Translate = (key: TranslationKey, params?: TranslateParams) => string;

/** Turns any thrown value into a short, translated message for the user. */
export function errorMessage(error: unknown, t: Translate): string {
  if (!isJolpicaError(error)) return t('errors.unknown');
  switch (error.kind) {
    case 'network':
      return t('errors.network');
    case 'timeout':
      return t('errors.timeout');
    case 'rate_limit':
      return t('errors.rateLimit');
    case 'http':
      return t('errors.http', { status: error.status ?? '?' });
    case 'parse':
      return t('errors.parse');
  }
}
