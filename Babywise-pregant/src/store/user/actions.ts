import { Action } from '../ActionInterface';
import { ACTIONS_PACKAGE, CLEAR } from '../../appConstants';
import { SubscriptionTransaction } from '../../network/data/SubscriptionTransaction';

export const GET_USER = `${ACTIONS_PACKAGE}.GET_USER`;
export const CLEAR_USER = `${ACTIONS_PACKAGE}.CLEAR_USER`;
export const GET_USER_SOURCES = `${ACTIONS_PACKAGE}.GET_USER_SOURCES`;
export const UPDATE_USER = `${ACTIONS_PACKAGE}.UPDATE_USER`;
export const UPDATE_USER_CHILDREN = `${ACTIONS_PACKAGE}.UPDATE_USER_CHILDREN`;
export const GO_ONLINE = `${ACTIONS_PACKAGE}.GO_ONLINE`;
export const GO_OFFLINE = `${ACTIONS_PACKAGE}.GO_OFFLINE`;
export const IS_ONLINE = `${ACTIONS_PACKAGE}.IS_ONLINE`;
export const DELETE_USER_SOURCE = `${ACTIONS_PACKAGE}.DELETE_USER_SOURCE`;
export const GET_AVAILABLE_TOKENS = `${ACTIONS_PACKAGE}.GET_AVAILABLE_TOKENS`;
export const USE_GIFT_CODE = `${ACTIONS_PACKAGE}.USE_GIFT_CODE`;
export const IS_SUBSCRIPTION_ACTIVE = `${ACTIONS_PACKAGE}.IS_SUBSCRIPTION_ACTIVE`;
export const SUBSCRIPTION_STATUS_CHANGE = `${ACTIONS_PACKAGE}.SUBSCRIPTION_STATUS_CHANGE`;
export const UPDATE_SUBSCRIPTION_DATA = `${ACTIONS_PACKAGE}.UPDATE_SUBSCRIPTION_DATA`;
export const CHECK_SUBSCRIPTION_EXPIRY = `${ACTIONS_PACKAGE}.CHECK_SUBSCRIPTION_EXPIRY`;
export const GET_SUBSCRIPTION_OFFERS = `${ACTIONS_PACKAGE}.GET_SUBSCRIPTION_OFFERS`;
export const GET_SANDBOX_EMAILS = `${ACTIONS_PACKAGE}.GET_SANDBOX_EMAILS`;
export const GET_WEIGHT_CURVES = `${ACTIONS_PACKAGE}.GET_WEIGHT_CURVES`;

export function getUser(isLoginOrSignup = false): Action {
    return {
        type: GET_USER,
        response: { isLoginOrSignup }
    };
}

export function clearUser(): Action {
    return {
        type: CLEAR_USER
    };
}

export function getUserSources(): Action {
    return {
        type: GET_USER_SOURCES
    };
}

export function updateUser(updateData: any): Action {
    return {
        type: UPDATE_USER,
        payload: updateData
    };
}

export function updateUserChildren(updateData: any): Action {
    return {
        type: UPDATE_USER_CHILDREN,
        payload: updateData
    };
}

export function goOffline(): Action {
    return {
        type: GO_OFFLINE
    };
}

export function goOnline(): Action {
    return {
        type: GO_ONLINE
    };
}

export function checkIsOnline(): Action {
    return {
        type: IS_ONLINE
    };
}

export function deleteUserSource(): Action {
    return {
        type: DELETE_USER_SOURCE
    };
}

export function getAvailableTokens(): Action {
    return {
        type: GET_AVAILABLE_TOKENS
    };
}

export function isSubscriptionActive(): Action {
    return {
        type: IS_SUBSCRIPTION_ACTIVE
    };
}

export function changeSubscriptionStatus(subscriptionActive: boolean): Action {
    return {
        type: SUBSCRIPTION_STATUS_CHANGE,
        response: {
            subscriptionActive
        }
    };
}

export function checkSubscriptionStatus(
    checkingSubscriptionStatus: boolean
): Action {
    return {
        type: SUBSCRIPTION_STATUS_CHANGE,
        response: {
            checkingSubscriptionStatus
        }
    };
}

export function changeBackLoadingState(backLoading: boolean): Action {
    return {
        type: SUBSCRIPTION_STATUS_CHANGE,
        response: {
            backLoading
        }
    };
}

export function updateSubscriptionData(
    data: SubscriptionTransaction,
    success: any = null,
    error: any = null
): Action {
    return {
        type: UPDATE_SUBSCRIPTION_DATA,
        payload: { data, success, error }
    };
}

export function checkSubscriptionExpiry(
    data: SubscriptionTransaction,
    success: any = null,
    error: any = null
): Action {
    return {
        type: CHECK_SUBSCRIPTION_EXPIRY,
        payload: { data, success, error }
    };
}

export function useGiftCode(giftCode: string): Action {
    return {
        type: USE_GIFT_CODE,
        payload: giftCode
    };
}

export function clearGiftCode(): Action {
    return {
        type: `${USE_GIFT_CODE}${CLEAR}`
    };
}
export function getSubscriptionOffers(): Action {
    return {
        type: `${GET_SUBSCRIPTION_OFFERS}`
    };
}
export function getSandboxEmails(): Action {
    return {
        type: `${GET_SANDBOX_EMAILS}`
    };
}
export function getWeightCurves(): Action {
    return {
        type: `${GET_WEIGHT_CURVES}`
    };
}
