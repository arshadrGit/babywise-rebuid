import { applyMiddleware, Store, legacy_createStore as createStore, compose } from 'redux';
import createSagaMiddleware from 'redux-saga';
import { createLogger } from 'redux-logger';
import { rootSaga } from './rootSaga';
import { AppState, rootReducer } from './rootReducer';
import reactotron from '../ReactotronConfig';
import Reactotron from 'reactotron-react-native';

const configureStore = (): Store<AppState> => {
    // @ts-ignore
    const sagaMonitor = Reactotron.createSagaMonitor();
    const sagaMiddleware = createSagaMiddleware({ sagaMonitor });
    const logger = createLogger({ predicate: () => __DEV__ });
    // @ts-ignore
    const middleware = applyMiddleware(logger, sagaMiddleware);
    // @ts-ignore
    // const store: Store<AppState> = reactotron.createStore(
    //     rootReducer,
    //     applyMiddleware(sagaMiddleware, logger)
    // );
    const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;
    const store = createStore(rootReducer, composeEnhancers(middleware, reactotron?.createEnhancer()));
    sagaMiddleware.run(rootSaga);

    return store;
};

export const store: Store<AppState> = configureStore();
