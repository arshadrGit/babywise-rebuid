import { call, put } from 'redux-saga/effects';

import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
import { ChatInterface } from '../../network/data/Chat';

import { ADD_CHAT_MSG, ADD_CHAT_IMG } from './actions';

const firebaseApi: FirebaseApi = FirebaseApi.instance;

export function* addChatMsg(action: Action) {
    let chatMsg: ChatInterface = action.payload;
    try {
        const chat: ChatInterface = yield call(() =>
            firebaseApi.addChatMsg(chatMsg)
        );
        const action: Action = {
            type: `${ADD_CHAT_MSG}${SUCCESS}`,
            response: chat
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${ADD_CHAT_MSG}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* addChatImg(action: Action) {
    let chatImg: ChatInterface = action.payload;
    try {
        const chat: ChatInterface = yield call(() =>
            firebaseApi.addChatImg(chatImg)
        );
        const action: Action = {
            type: `${ADD_CHAT_IMG}${SUCCESS}`,
            response: chat
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${ADD_CHAT_IMG}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
