import { all, takeEvery, takeLatest } from 'redux-saga/effects';

import { ADD_CHAT_MSG, ADD_CHAT_IMG } from './chat/actions';
import { addChatMsg, addChatImg } from './chat/sagas';
import {
    GET_CHAT_HISTORY_BY_USERID,
    GET_ACTIVE_CHAT_HISTORY,
    GET_INACTIVE_CHAT_HISTORY,
    UPDATE_CHAT_HISTORY
} from './chatHistory/actions';
import {
    getChatHistoryByUserId,
    getActiveChatHistory,
    getInActiveChatHistory,
    updateChatHistory
} from './chatHistory/sagas';
import { GET_AVAILABLE_CONSULTATION_FORM } from './consultation/actions';
import { getAvailableConsult } from './consultation/sagas';
import { GET_VIDEOS, GET_VIDEO_CATEGORIES } from './library/actions';
import { getVideoCategories, getVideos } from './library/sagas';
import { GET_AVALIABLE_MIDWIFES } from './midwifes/actions';
import { getAvailableMidwives } from './midwifes/sagas';
import {
    ADD_USER_TO_QUEUE,
    GET_QUEUE,
    REMOVE_USER_QUEUE,
    SUBSCRIBE_ON_QUEUE
} from './queue/actions';
import {
    addUserToQueue,
    getQueue,
    removeUserFromQueue,
    subscribeOnQueue
} from './queue/sagas';
import { GET_AVAILABLE_SPECS } from './spec/actions';
import { getAvailableSpecs } from './spec/sagas';
import {
    DELETE_USER_SOURCE,
    GET_USER,
    GET_USER_SOURCES,
    GO_OFFLINE,
    GO_ONLINE,
    IS_ONLINE,
    UPDATE_USER,
    GET_AVAILABLE_TOKENS,
    USE_GIFT_CODE,
    UPDATE_USER_CHILDREN,
    UPDATE_SUBSCRIPTION_DATA,
    IS_SUBSCRIPTION_ACTIVE,
    GET_SUBSCRIPTION_OFFERS,
    GET_SANDBOX_EMAILS,
    GET_WEIGHT_CURVES,
    CHECK_SUBSCRIPTION_EXPIRY
} from './user/actions';
import {
    deleteUserSource,
    getUser,
    getUserSources,
    goOffline,
    goOnline,
    isOnline,
    updateUser,
    getAvailableTokens,
    useGiftCode,
    updateUserChildren,
    updateSubscriptionData,
    isSubscriptionActive,
    getSubscriptionOffers,
    getSandboxEmails,
    getWeightCurves,
    checkSubscriptionExpiry
} from './user/sagas';

export function* rootSaga() {
    yield all([
        takeEvery(GET_USER, getUser),
        takeEvery(GET_USER_SOURCES, getUserSources),
        takeEvery(UPDATE_USER, updateUser),
        takeEvery(UPDATE_USER_CHILDREN, updateUserChildren),
        takeEvery(DELETE_USER_SOURCE, deleteUserSource),
        takeEvery(GET_AVALIABLE_MIDWIFES, getAvailableMidwives),
        takeEvery(ADD_USER_TO_QUEUE, addUserToQueue),
        takeEvery(REMOVE_USER_QUEUE, removeUserFromQueue),
        takeEvery(GET_QUEUE, getQueue),
        takeEvery(SUBSCRIBE_ON_QUEUE, subscribeOnQueue),
        takeEvery(GO_OFFLINE, goOffline),
        takeEvery(GO_ONLINE, goOnline),
        takeEvery(IS_ONLINE, isOnline),
        takeEvery(GET_AVAILABLE_SPECS, getAvailableSpecs),
        takeEvery(GET_AVAILABLE_CONSULTATION_FORM, getAvailableConsult),
        takeEvery(GET_CHAT_HISTORY_BY_USERID, getChatHistoryByUserId),
        takeEvery(GET_ACTIVE_CHAT_HISTORY, getActiveChatHistory),
        takeEvery(GET_INACTIVE_CHAT_HISTORY, getInActiveChatHistory),
        takeEvery(UPDATE_CHAT_HISTORY, updateChatHistory),
        takeEvery(ADD_CHAT_MSG, addChatMsg),
        takeEvery(ADD_CHAT_IMG, addChatImg),
        takeEvery(GET_AVAILABLE_TOKENS, getAvailableTokens),
        takeEvery(UPDATE_SUBSCRIPTION_DATA, updateSubscriptionData),
        takeEvery(CHECK_SUBSCRIPTION_EXPIRY, checkSubscriptionExpiry),
        takeEvery(IS_SUBSCRIPTION_ACTIVE, isSubscriptionActive),
        takeEvery(USE_GIFT_CODE, useGiftCode),
        takeEvery(GET_SUBSCRIPTION_OFFERS, getSubscriptionOffers),
        takeEvery(GET_SANDBOX_EMAILS, getSandboxEmails),
        takeEvery(GET_WEIGHT_CURVES, getWeightCurves),
        takeLatest(GET_VIDEO_CATEGORIES, getVideoCategories),
        takeLatest(GET_VIDEOS, getVideos)
    ]);
}
