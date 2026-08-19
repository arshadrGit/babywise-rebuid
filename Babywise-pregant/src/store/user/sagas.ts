import { call, put } from 'redux-saga/effects';

import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
import { PaymentSourceInterface } from '../../network/data/PaymentSourceInterface';
import { UserInterface } from '../../network/data/UserInterface';

import {
    GET_USER,
    GET_USER_SOURCES,
    GO_OFFLINE,
    GO_ONLINE,
    IS_ONLINE,
    UPDATE_USER,
    GET_AVAILABLE_TOKENS,
    USE_GIFT_CODE,
    UPDATE_USER_CHILDREN,
    IS_SUBSCRIPTION_ACTIVE,
    UPDATE_SUBSCRIPTION_DATA,
    GET_SUBSCRIPTION_OFFERS,
    GET_SANDBOX_EMAILS,
    GET_WEIGHT_CURVES,
    CHECK_SUBSCRIPTION_EXPIRY,
    SUBSCRIPTION_STATUS_CHANGE
} from './actions';
import AsyncStorage from '@react-native-community/async-storage';
import { store } from '../configureStore';

const firebaseApi: FirebaseApi = FirebaseApi.instance;

export function* getUser(action: Action) {
    let userId = action.payload;
    try {
        const user: UserInterface = yield call(
            userId
                ? () => firebaseApi.getUser(userId)
                : firebaseApi.getCurrentUser
        );
        const action: Action = {
            type: `${GET_USER}${SUCCESS}`,
            response: user
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_USER}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getUserSources() {
    try {
        const sources: PaymentSourceInterface[] = yield call(
            firebaseApi.getUserSources
        );
        const action: Action = {
            type: `${GET_USER_SOURCES}${SUCCESS}`,
            response: sources
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_USER_SOURCES}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* updateUser(action: Action) {
    let dataForUpdate = action.payload;
    try {
        const user: UserInterface = yield call(() =>
            firebaseApi.updateUser(dataForUpdate)
        );
        const action: Action = {
            type: `${UPDATE_USER}${SUCCESS}`,
            response: user
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${UPDATE_USER}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* updateUserChildren(action: Action) {
    let dataForUpdate = action.payload;
    try {
        const user: UserInterface = yield call(() =>
            firebaseApi.updateUserChildren(dataForUpdate)
        );
        const action: Action = {
            type: `${UPDATE_USER_CHILDREN}${SUCCESS}`,
            response: user
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${UPDATE_USER_CHILDREN}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* deleteUserSource() {
    try {
        const user: UserInterface = yield call(() =>
            firebaseApi.deleteUserSource()
        );
        const action: Action = {
            type: `${GET_USER_SOURCES}${SUCCESS}`,
            response: user
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_USER_SOURCES}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* goOffline() {
    try {
        yield call(firebaseApi.goOffline);
        const action: Action = {
            type: `${GO_OFFLINE}${SUCCESS}`
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GO_OFFLINE}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* goOnline() {
    try {
        yield call(firebaseApi.goOnline);
        const action: Action = {
            type: `${GO_ONLINE}${SUCCESS}`
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GO_ONLINE}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* isOnline() {
    try {
        const isOnline: boolean = yield call(() => firebaseApi.isOnline());
        const action: Action = {
            type: `${IS_ONLINE}${SUCCESS}`,
            response: isOnline
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${IS_ONLINE}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getAvailableTokens() {
    try {
        const res: any = yield call(() => firebaseApi.getAvailableTokens());
        const action: Action = {
            type: `${GET_AVAILABLE_TOKENS}${SUCCESS}`,
            response: res.data
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_AVAILABLE_TOKENS}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* isSubscriptionActive() {
    try {
        const res: any = yield call(() => firebaseApi.isSubscriptionActive());
        const action: Action = {
            type: `${IS_SUBSCRIPTION_ACTIVE}${SUCCESS}`,
            response: res.data
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${IS_SUBSCRIPTION_ACTIVE}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* updateSubscriptionData(action: Action) {
    const { data, success, error } = action.payload;
    try {
        const res: any = yield call(() =>
            firebaseApi.updateSubscriptionData(data)
        );
        if (success) success();
        const action: Action = {
            type: `${UPDATE_SUBSCRIPTION_DATA}${SUCCESS}`,
            response: {
                redeemCodeRes: res.data,
                // chatTokens: res?.data?.chatTokens,
                chatTokens: [],
                // videoTokens: res?.data?.videoTokens
                videoTokens: []
            }
        };
        yield put(action);
        yield put({
            type: GET_USER,
            response: { isLoginOrSignup: false }
        });
    } catch (e) {
        if (error) error(e.message);
        const action: Action = {
            type: `${UPDATE_SUBSCRIPTION_DATA}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* checkSubscriptionExpiry(action: Action) {
    const { data, success, error } = action.payload;
    try {
        const res: any = yield call(() =>
            firebaseApi.checkSubscriptionExpiry(data)
        );
        console.log('res in checkSubscriptionExpiry $$$$$', res);
        const {user} = store.getState().userStore;
        if (success) success();
        AsyncStorage.setItem('@isSubscribeActive', res?.data?.subscriptionData?.active || user.isMidwife ? 'true' : 'false');
        const action: Action = {
            type: `${CHECK_SUBSCRIPTION_EXPIRY}${SUCCESS}`,
            response: {
                redeemCodeRes: res?.data?.tokens,
                // chatTokens: res?.data?.tokens?.chatTokens,
                chatTokens: [],
                // videoTokens: res?.data?.tokens?.videoTokens
                videoTokens: [],
                subscriptionActive:
                    res?.data?.subscriptionData?.active || user.isMidwife
            }
        };
        yield put(action);
        const {checkingSubscriptionStatus} = store.getState().userStore;
        if (checkingSubscriptionStatus) {
            const action1: Action = {
                type: SUBSCRIPTION_STATUS_CHANGE,
                response: { checkingSubscriptionStatus: false  }
            };
            yield put(action1);
        }
    } catch (e) {
        if (error) error(e.message);
        const action: Action = {
            type: `${CHECK_SUBSCRIPTION_EXPIRY}${FAILED}`,
            response: e.message
        };
        yield put(action);
        const {checkingSubscriptionStatus} = store.getState().userStore;
        if (checkingSubscriptionStatus) {
            const action1: Action = {
                type: SUBSCRIPTION_STATUS_CHANGE,
                response: { checkingSubscriptionStatus: false  }
            };
            yield put(action1);
        }
    }
}

export function* useGiftCode(action: Action) {
    let giftCode = action.payload;
    try {
        const res: any = yield call(() => firebaseApi.useGiftCode(giftCode));
        const availableAction: Action = {
            type: GET_AVAILABLE_TOKENS
        };
        yield put(availableAction);
        const action: Action = {
            type: `${USE_GIFT_CODE}${SUCCESS}`,
            response: {
                redeemCodeRes: res.data,
                // chatTokens: res?.data?.tokens?.chatTokens,
                chatTokens: [],
                // videoTokens: res?.data?.tokens?.videoTokens
                videoTokens: []
            }
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${USE_GIFT_CODE}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getSubscriptionOffers() {
    try {
        const data: any = yield call(() => firebaseApi.getSubscriptionOffers());
        const action: Action = {
            type: `${GET_SUBSCRIPTION_OFFERS}${SUCCESS}`,
            response: { subscriptionOffers: data }
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_SUBSCRIPTION_OFFERS}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getSandboxEmails() {
    try {
        const data: any = yield call(() => firebaseApi.getSandboxEmails());
        const action: Action = {
            type: `${GET_SANDBOX_EMAILS}${SUCCESS}`,
            response: { sandboxEmails: data }
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_SANDBOX_EMAILS}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getWeightCurves() {
    try {
        const data: any = yield call(() => firebaseApi.getWeightCurves());
        const action: Action = {
            type: `${GET_WEIGHT_CURVES}${SUCCESS}`,
            response: { weightCurves: data }
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_WEIGHT_CURVES}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
