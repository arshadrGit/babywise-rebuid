import { Action } from '../ActionInterface';
import { FAILED, SUCCESS, CLEAR } from '../../appConstants';
import { PaymentSourceInterface } from '../../network/data/PaymentSourceInterface';
import { emptyUser, UserInterface } from '../../network/data/UserInterface';

import {
    CLEAR_USER,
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
import { SubscriptionOffer } from '../../network/data/SubscriptionOffer';
import { LIBRARY_SCREEN } from '../../screens/registerScreens';

export interface UserStore {
    readonly user: UserInterface;
    readonly sources: PaymentSourceInterface[];
    readonly loading: boolean;
    readonly backLoading: boolean;
    readonly error?: string | null;
    readonly isOnline?: boolean;
    readonly chatTokens?: any[];
    readonly videoTokens?: any[];
    readonly redeemCodeRes?: any;
    readonly subscriptionActive: boolean;
    readonly checkingSubscriptionStatus: boolean;
    readonly initAvailableToken: boolean;
    readonly isLoginOrSignup: boolean;
    readonly subscriptionOffers?: SubscriptionOffer[];
    readonly sandboxEmails: string[];
    readonly weightCurves: number[];
    readonly loaderForSubscription: boolean;
}

const initState: UserStore = {
    user: emptyUser,
    sources: [] as PaymentSourceInterface[],
    loading: false,
    backLoading: false,
    error: null,
    isOnline: false,
    chatTokens: [],
    videoTokens: [],
    redeemCodeRes: null,
    isLoginOrSignup: false,
    subscriptionActive: false,
    checkingSubscriptionStatus: false,
    initAvailableToken: false,
    sandboxEmails: [],
    weightCurves: [],
    loaderForSubscription: false,
};

const userStore = (state: UserStore = initState, action: Action): UserStore => {
    let newState: UserStore | null = null;
    switch (action.type) {
        //////////////
        // GET_USER //
        //////////////
        case GET_USER:
            newState = {
                ...state,
                isLoginOrSignup: action.response?.isLoginOrSignup || state.isLoginOrSignup,
                loading: true
            };
            break;
        case `${GET_USER}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                user: action.response,
                error: ''
            };
            break;
        case `${GET_USER}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;

        ////////////////
        // CLEAR_USER //
        ////////////////
        case CLEAR_USER:
            newState = initState;
            break;

        ///////////////
        // IS_ONLINE //
        ///////////////
        case IS_ONLINE:
            newState = {
                ...state,
                loading: true
            };
            break;
        case `${IS_ONLINE}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                isOnline: action.response,
                error: ''
            };
            break;
        case `${IS_ONLINE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;

        ////////////////
        // GO_OFFLINE //
        ////////////////
        case GO_OFFLINE:
            newState = {
                ...state,
                loading: true
            };
            break;
        case `${GO_OFFLINE}${SUCCESS}`:
            newState = {
                ...state,
                isOnline: false,
                loading: false
            };
            break;
        case `${GO_OFFLINE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;

        ///////////////
        // GO_ONLINE //
        ///////////////
        case GO_ONLINE:
            newState = {
                ...state,
                loading: true
            };
            break;
        case `${GO_ONLINE}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                isOnline: true
            };
            break;
        case `${GO_ONLINE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;

        /////////////////
        // UPDATE_USER //
        /////////////////
        case `${UPDATE_USER}`:
            newState = {
                ...state,
                loading: false
            };
            break;
        case `${UPDATE_USER}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                user: action.response,
                error: ''
            };
            break;
        case `${UPDATE_USER}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        //////////////////////////
        // UPDATE_USER_CHILDREN //
        //////////////////////////
        case `${UPDATE_USER_CHILDREN}`:
            newState = {
                ...state,
                loading: true,
                error: ''
            };
            break;
        case `${UPDATE_USER_CHILDREN}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                user: action.response,
                error: ''
            };
            break;
        case `${UPDATE_USER_CHILDREN}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;

        //////////////////////
        // GET_USER_SOURCES //
        //////////////////////
        case `${GET_USER_SOURCES}`:
            newState = {
                ...state,
                loading: false
            };
            break;
        case `${GET_USER_SOURCES}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                sources: action.response,
                error: ''
            };
            break;
        case `${GET_USER_SOURCES}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        //////////////////////
        // GET_USER_TOKENS //
        //////////////////////
        case `${GET_AVAILABLE_TOKENS}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                loading: false,
                chatTokens:[],
                videoTokens:[],
                error: ''
            };
            break;
        case `${GET_AVAILABLE_TOKENS}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        ////////////////////////////
        // IS_SUBSCRIPTION_ACTIVE //
        ////////////////////////////
        case IS_SUBSCRIPTION_ACTIVE:
            newState = {
                ...state,
                loaderForSubscription: true
            };
            break;
        case SUBSCRIPTION_STATUS_CHANGE:
            newState = {
                ...state,
                ...(action.response || {}),
                chatTokens:[],
                videoTokens:[]
            };
            break;
        case `${IS_SUBSCRIPTION_ACTIVE}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                subscriptionActive: true,
                initAvailableToken: true,
                loaderForSubscription: false,
                error: '',
                chatTokens:[],
                videoTokens:[]
            };
            break;
            case `${IS_SUBSCRIPTION_ACTIVE}${FAILED}`:
            newState = {
                ...state,
                loaderForSubscription: false,
                subscriptionActive: false,
                initAvailableToken: true,
                error: action.response,
                chatTokens:[],
                videoTokens:[]
            };
            break;
        //////////////////////////////
        // UPDATE_SUBSCRIPTION_DATA //
        //////////////////////////////
        case `${UPDATE_SUBSCRIPTION_DATA}`:
            newState = {
                ...state,
                loading: false
            };
            break;
        case `${UPDATE_SUBSCRIPTION_DATA}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                loading: false,
                subscriptionActive: true,
                error: ''
            };
            break;
            case `${UPDATE_SUBSCRIPTION_DATA}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                subscriptionActive: false,
                error: action.response
            };
            break;
        //////////////////////////////
        // CHECK_SUBSCRIPTION_EXPIRY //
        //////////////////////////////
        case `${CHECK_SUBSCRIPTION_EXPIRY}`:
            newState = {
                ...state,
                loading: false
            };
            break;
        case `${CHECK_SUBSCRIPTION_EXPIRY}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                loading: false,
                // subscriptionActive: false,
                chatTokens:[],
                videoTokens:[],
                error: ''
            };
            break;
        case `${CHECK_SUBSCRIPTION_EXPIRY}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                // subscriptionActive: true,
                error: action.response,
                chatTokens:[],
                videoTokens:[],
            };
            break;
        //////////////////////////////
        // UPDATE_SUBSCRIPTION_DATA //
        //////////////////////////////
        case `${GET_SUBSCRIPTION_OFFERS}`:
            newState = {
                ...state,
                loading: false
            };
            break;
        case `${GET_SUBSCRIPTION_OFFERS}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                loading: false,
                error: ''
            };
            break;
        case `${GET_SUBSCRIPTION_OFFERS}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        //////////////////////////////
        // GET_SANDBOX_EMAILS //
        //////////////////////////////
        case `${GET_SANDBOX_EMAILS}`:
            newState = {
                ...state
            };
            break;
        case `${GET_SANDBOX_EMAILS}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                error: ''
            };
            break;
        case `${GET_SANDBOX_EMAILS}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        //////////////////////
        // USE_GIFT_CODE //
        //////////////////////
        case `${USE_GIFT_CODE}${CLEAR}`:
            newState = {
                ...state,
                error: '',
                redeemCodeRes: null,
                loading: false
            };
            break;
        case `${USE_GIFT_CODE}`:
            newState = {
                ...state,
                redeemCodeRes: null,
                loading: true
            };
            break;
        case `${USE_GIFT_CODE}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
                loading: false,
                error: ''
            };
            break;
        case `${USE_GIFT_CODE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                redeemCodeRes: false,
                error: action.response
            };
            break;

        case `${GET_WEIGHT_CURVES}${SUCCESS}`:
            newState = {
                ...state,
                ...(action.response || {}),
            };
            break;
    }
    return newState || state;
};

export default userStore;
