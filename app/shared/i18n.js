import i18next from 'i18next';
import Backend from 'i18next-sync-fs-backend';
import sprintf from 'i18next-sprintf-postprocessor';
import { initReactI18next } from 'react-i18next';

import { i18nextOptions } from './store/shared/i18n';

const { getGlobal } = require('./electron/remote');

// Each window runs its own i18next instance. Using the main-process instance through
// @electron/remote made every translation lookup a synchronous IPC round trip, so
// each render of the window blocked on thousands of them.
const createWindowInstance = () => {
  const mainI18n = getGlobal('i18n');
  const lng = mainI18n.language;
  const { loadPath } = mainI18n.options.backend;
  const instance = i18next.createInstance();
  instance
    .use(Backend)
    .use(initReactI18next)
    .use(sprintf)
    // The sync backend loads the files at once; initImmediate: false keeps that inside
    // init so the first render already has the translations.
    .init({ ...i18nextOptions(lng, loadPath), initImmediate: false });
  return instance;
};

const i18n = process.type === 'browser' ? getGlobal('i18n') : createWindowInstance();

// The language is a setting in the shared store; follow it in this window.
export const followLanguageSetting = (store) => {
  const apply = () => {
    const { lang } = store.getState().settings || {};
    if (lang && lang !== i18n.language) {
      i18n.changeLanguage(lang);
    }
  };
  apply();
  store.subscribe(apply);
};

export default i18n;
