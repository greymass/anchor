import { createHashHistory } from 'history';
import { routerMiddleware, routerActions } from 'react-router-redux';
import { createStore, applyMiddleware, compose } from 'redux';
import { persistStore, persistReducer } from 'redux-persist';
import thunk from 'redux-thunk';

import rootReducer from '../../reducers';
import persistConfig from '../shared/persist';
import logger from '../shared/logger';
import { electronEnhancer } from './electronEnhancer';
import { followLanguageSetting } from '../../i18n';

const history = createHashHistory();

const configureStore = (initialState) => {
  const middleware = [];

  middleware.push(thunk);

  if (process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true') {
    middleware.push(logger);
  }

  const router = routerMiddleware(history);
  middleware.push(router);

  const actionCreators = { ...routerActions };

  /* eslint-disable no-underscore-dangle */
  const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
    ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({
      actionCreators,
    })
    : compose;
  /* eslint-enable no-underscore-dangle */

  const enhancer = composeEnhancers(
    applyMiddleware(...middleware),
    electronEnhancer({
      dispatchProxy: a => store.dispatch(a),
    })
  );

  const persistedReducer = persistReducer(persistConfig, rootReducer);
  const store = createStore(persistedReducer, initialState, enhancer);
  const persistor = persistStore(store);
  followLanguageSetting(store);
  window.persistor = persistor;
  if (module.hot) {
    module.hot.accept('../../reducers', () =>
      store.replaceReducer(require('../../reducers'))); // eslint-disable-line global-require
  }

  return { store, persistor };
};

export default { configureStore, history };
