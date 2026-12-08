/* eslint global-require: 0, flowtype-errors/show-errors: 0 */

import i18n from 'i18next';
import Backend from 'i18next-sync-fs-backend';
import sprintf from 'i18next-sprintf-postprocessor';
import LanguageDetector from 'i18next-electron-language-detector';
import { initReactI18next } from 'react-i18next';

const fs = require('fs');
const path = require('path');

const fallbackLng = 'en-US';

// Every namespace that has a file in the fallback language. Components look up keys in
// other namespaces than the one they load (t('tools:...') inside withTranslation('global')),
// and a lookup in a namespace that is not loaded yet returns the bare key without a later
// re-render. Loading them all at init makes every key available in every window.
const allNamespaces = (loadPath) => {
  const dir = path.dirname(loadPath.replace('{{lng}}', fallbackLng));
  return fs.readdirSync(dir)
    .filter(file => file.endsWith('.json'))
    .map(file => path.basename(file, '.json'));
};

// Shared by the main-process instance and the per-window instances (shared/i18n.js).
export const i18nextOptions = (lng, loadPath) => ({
  lng,
  fallbackLng,
  ns: allNamespaces(loadPath),
  defaultNS: 'common',
  fallbackNS: 'common',
  debug: (process.env.DEBUG_PROD === 'true'),
  backend: {
    loadPath,
    jsonIndent: 2
  },
  overloadTranslationOptionHandler: sprintf.overloadTranslationOptionHandler,
  react: {
    useSuspense: false,
    wait: true,
    withRef: true
  }
});

const configureLocalization = (resourcePath, store) => {
  let lang = false;
  if (store.settings) {
    lang = store.settings.lang;
  }
  // localization provider
  i18n.use(Backend);
  if (!lang) {
    i18n.use(LanguageDetector);
  }
  i18n
    .use(initReactI18next)
    .use(sprintf)
    .init(i18nextOptions(
      lang,
      path.join(resourcePath, 'renderer/assets/locales/{{lng}}/{{ns}}.json'),
    ));
  global.i18n = i18n;
};

export { configureLocalization };
export default { configureLocalization };
