import { Action } from '../ActionInterface';
import { ACTIONS_PACKAGE } from '../../appConstants';
import { ChatInterface } from '../../network/data/Chat';

export const ADD_CHAT_MSG = `${ACTIONS_PACKAGE}.ADD_CHAT_MSG`;
export const ADD_CHAT_IMG = `${ACTIONS_PACKAGE}.ADD_CHAT_IMG`;

export function addChatMsg(chatMsg: ChatInterface): Action {
    return {
        type: ADD_CHAT_MSG,
        payload: chatMsg
    };
}
export function addChatImg(chatImg: ChatInterface): Action {
    return {
        type: ADD_CHAT_IMG,
        payload: chatImg
    };
}
