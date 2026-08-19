import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import { ChatInterface } from '../../network/data/Chat';

import { ADD_CHAT_MSG, ADD_CHAT_IMG } from './actions';
export interface ChatStore {
    readonly chats: ChatInterface[];
    readonly loading: boolean;
    readonly error?: string | null;
}

const initState: ChatStore = {
    chats: [],
    loading: false,
    error: null
};

const chatStore = (state: ChatStore = initState, action: Action): ChatStore => {
    let newState: ChatStore | null = null;
    switch (action.type) {
        case `${ADD_CHAT_MSG}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                error: ''
            };
            break;
        case `${ADD_CHAT_MSG}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        case `${ADD_CHAT_IMG}`:
            newState = {
                ...state,
                loading: true,
                error: ''
            };
            break;
        case `${ADD_CHAT_IMG}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                error: ''
            };
            break;
        case `${ADD_CHAT_IMG}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: ''
            };
            break;
    }
    return newState || state;
};

export default chatStore;
