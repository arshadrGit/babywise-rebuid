import { Action } from '../ActionInterface';
import { ACTIONS_PACKAGE } from '../../appConstants';
import { ChatHistory } from '../../network/data/ChatHistory';

export const GET_CHAT_HISTORY_BY_USERID = `${ACTIONS_PACKAGE}.GET_CHAT_HISTORY_BY_USERID`;
export const GET_ACTIVE_CHAT_HISTORY = `${ACTIONS_PACKAGE}.GET_ACTIVE_CHAT_HISTORY`;
export const GET_INACTIVE_CHAT_HISTORY = `${ACTIONS_PACKAGE}.GET_INACTIVE_CHAT_HISTORY`;
export const SELECT_CHAT_HISTORY = `${ACTIONS_PACKAGE}.SELECT_CHAT_HISTORY`;
export const UPDATE_CHAT_HISTORY = `${ACTIONS_PACKAGE}.UPDATE_CHAT_HISTORY`;

export function getChatHistoryByUserId(): Action {
    return {
        type: GET_CHAT_HISTORY_BY_USERID
    };
}
export function getActiveChatHistory(): Action {
    return {
        type: GET_ACTIVE_CHAT_HISTORY
    };
}

export function getInActiveChatHistory(): Action {
    return {
        type: GET_INACTIVE_CHAT_HISTORY
    };
}

export function selectChatHistory(chatHistory: ChatHistory | null): Action {
    return {
        type: SELECT_CHAT_HISTORY,
        payload: chatHistory
    };
}
export function updateChatHistory(chatHistory: ChatHistory): Action {
    return {
        type: UPDATE_CHAT_HISTORY,
        payload: chatHistory
    };
}
