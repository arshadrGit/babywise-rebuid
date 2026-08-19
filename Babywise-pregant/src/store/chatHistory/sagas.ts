import { call, put } from 'redux-saga/effects';
import {
    GET_ACTIVE_CHAT_HISTORY,
    GET_INACTIVE_CHAT_HISTORY,
    GET_CHAT_HISTORY_BY_USERID,
    UPDATE_CHAT_HISTORY
} from './actions';
import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
import { ChatHistory } from '../../network/data/ChatHistory';

const firebaseApi: FirebaseApi = FirebaseApi.instance;

export function* getChatHistoryByUserId() {
    try {
        const chatHistories: any = yield call(
            firebaseApi.getChatHistoryByUserId
        );
        const action: Action = {
            type: `${GET_CHAT_HISTORY_BY_USERID}${SUCCESS}`,
            response: chatHistories
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_CHAT_HISTORY_BY_USERID}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getActiveChatHistory() {
    try {
        const chatHistories: ChatHistory[] = yield call(
            firebaseApi.getActiveChatHistory
        );
        const action: Action = {
            type: `${GET_ACTIVE_CHAT_HISTORY}${SUCCESS}`,
            response: chatHistories
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_ACTIVE_CHAT_HISTORY}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getInActiveChatHistory() {
    try {
        const chatHistories: ChatHistory[] = yield call(
            firebaseApi.getInActiveChatHistory
        );
        const action: Action = {
            type: `${GET_INACTIVE_CHAT_HISTORY}${SUCCESS}`,
            response: chatHistories
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_INACTIVE_CHAT_HISTORY}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
export function* updateChatHistory(action: Action) {
    let dataForUpdate = action.payload;
    try {
        yield call(() => firebaseApi.updateChatHistory(dataForUpdate));
        const action: Action = {
            type: `${UPDATE_CHAT_HISTORY}${SUCCESS}`
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${UPDATE_CHAT_HISTORY}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
