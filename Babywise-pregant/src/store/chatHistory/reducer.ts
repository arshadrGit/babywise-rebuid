import { Action } from '../ActionInterface';
import { ChatHistory } from '../../network/data/ChatHistory';

import { SELECT_CHAT_HISTORY, UPDATE_CHAT_HISTORY } from './actions';
export interface ChatHistoryStore {
    readonly chatHistory?: ChatHistory | null;
    readonly activeChatHistories: ChatHistory[];
    readonly inActiveChatHistories?: ChatHistory[];
    readonly loading: boolean;
    readonly error?: string | null;
}

const initState: ChatHistoryStore = {
    chatHistory: null,
    activeChatHistories: [],
    inActiveChatHistories: [],
    loading: false,
    error: null
};

const chatHistoryStore = (
    state: ChatHistoryStore = initState,
    action: Action
): ChatHistoryStore => {
    let newState: ChatHistoryStore | null = null;
    switch (action.type) {
        case `${SELECT_CHAT_HISTORY}`:
            newState = {
                ...state,
                chatHistory: action.payload
            };
            break;
        case `${UPDATE_CHAT_HISTORY}`:
            newState = {
                ...state,
                chatHistory: action.payload
            };
            break;
    }
    return newState || state;
};

export default chatHistoryStore;
