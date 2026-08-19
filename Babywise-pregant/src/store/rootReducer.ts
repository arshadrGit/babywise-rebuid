import { combineReducers, Reducer } from 'redux';
import userStore, { UserStore } from './user/reducer';
import availableMidwifeStore, {
    AvailableMidwifesStore
} from './midwifes/reducer';
import queueStore, { QueueStore } from './queue/reducer';
import specStore, { SpecStore } from './spec/reducer';
import consultStore, { ConsultStore } from './consultation/reducer';
import chatHistoryStore, { ChatHistoryStore } from './chatHistory/reducer';
import chatStore, { ChatStore } from './chat/reducer';
import libraryStore, { LibraryStore } from './library/reducer';

export interface AppState {
    userStore: UserStore;
    availableMidwifeStore: AvailableMidwifesStore;
    queueStore: QueueStore;
    specStore: SpecStore;
    consultStore: ConsultStore;
    chatHistoryStore: ChatHistoryStore;
    chatStore: ChatStore;
    libraryStore: LibraryStore;
}

export const rootReducer: Reducer<AppState> = combineReducers<AppState>({
    userStore,
    availableMidwifeStore: availableMidwifeStore,
    queueStore: queueStore,
    specStore: specStore,
    consultStore: consultStore,
    chatHistoryStore: chatHistoryStore,
    chatStore: chatStore,
    libraryStore: libraryStore
});
