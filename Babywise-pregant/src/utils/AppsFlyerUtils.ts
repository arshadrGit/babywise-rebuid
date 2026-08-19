import appsFlyer from 'react-native-appsflyer';
import { Platform } from 'react-native';
import { AppPlatform } from '../network/data/SubscriptionTransaction';

// Event Names
export const AF_EVENTS = {
    // User Events
    LOGIN: 'af_login',
    REGISTER: 'af_register',
    LOGOUT: 'af_logout',
    
    // Subscription Events
    SUBSCRIPTION_START: 'af_subscription_start',
    SUBSCRIPTION_RENEW: 'af_subscription_renew',
    SUBSCRIPTION_CANCEL: 'af_subscription_cancel',
    SUBSCRIPTION_EXPIRE: 'af_subscription_expire',
    
    // Video Consultation Events
    VIDEO_CALL_START: 'af_video_call_start',
    VIDEO_CALL_END: 'af_video_call_end',
    VIDEO_CALL_CANCEL: 'af_video_call_cancel',
    VIDEO_CALL_FAIL: 'af_video_call_fail',
    
    // Content Events
    LIBRARY_VIDEO_VIEW: 'af_library_video_view',
    LIBRARY_VIDEO_COMPLETE: 'af_library_video_complete',
    LIBRARY_CATEGORY_VIEW: 'af_library_category_view',
    
    // Profile Events
    PROFILE_UPDATE: 'af_profile_update',
    PAYMENT_METHOD_UPDATE: 'af_payment_method_update',
    
    // App Events
    APP_OPEN: 'af_app_open',
    APP_BACKGROUND: 'af_app_background',
    APP_FOREGROUND: 'af_app_foreground'
};

// Event Parameters
export const AF_PARAMS = {
    // User Parameters
    USER_ID: 'af_user_id',
    USER_TYPE: 'af_user_type', // 'pregnant' or 'midwife'
    USER_EMAIL: 'af_user_email',
    
    // Subscription Parameters
    SUBSCRIPTION_ID: 'af_subscription_id',
    SUBSCRIPTION_TYPE: 'af_subscription_type',
    SUBSCRIPTION_PRICE: 'af_subscription_price',
    SUBSCRIPTION_CURRENCY: 'af_subscription_currency',
    SUBSCRIPTION_PLATFORM: 'af_subscription_platform',
    
    // Video Call Parameters
    CALL_DURATION: 'af_call_duration',
    CALL_TYPE: 'af_call_type',
    CALL_PARTICIPANT_ID: 'af_call_participant_id',
    
    // Content Parameters
    VIDEO_ID: 'af_video_id',
    VIDEO_TITLE: 'af_video_title',
    VIDEO_CATEGORY: 'af_video_category',
    VIDEO_DURATION: 'af_video_duration',
    
    // General Parameters
    TIMESTAMP: 'af_timestamp',
    PLATFORM: 'af_platform',
    APP_VERSION: 'af_app_version'
};

class AppsFlyerUtils {
    private static instance: AppsFlyerUtils;
    
    private constructor() {
        // Private constructor to enforce singleton
    }
    
    public static getInstance(): AppsFlyerUtils {
        if (!AppsFlyerUtils.instance) {
            AppsFlyerUtils.instance = new AppsFlyerUtils();
        }
        return AppsFlyerUtils.instance;
    }

    // Initialize AppsFlyer SDK
    public initSDK(userId?: string) {
        if (userId) {
            appsFlyer.setCustomerUserId(userId, res => {
                console.log('Customer ID response --> ', res);
            });
        }

        appsFlyer.initSdk(
            {
                devKey: '8b6ifQEwLRhqULxq9GLsyB',
                isDebug: false,
                appId: Platform.OS === 'android' 
                    ? 'com.babywise.pregnant.android' 
                    : 'id1466089314',
                onInstallConversionDataListener: true,
                onDeepLinkListener: true,
                timeToWaitForATTUserAuthorization: 10
            },
            result => {
                console.log('AppsFlyer result  ---> ', result);
            },
            error => {
                console.log('AppsFlyer error  ---> ', error);
            }
        );
    }

    // User Events
    public trackLogin(userId: string, email: string) {
        this.logEvent(AF_EVENTS.LOGIN, {
            [AF_PARAMS.USER_ID]: userId,
            [AF_PARAMS.USER_EMAIL]: email,
            [AF_PARAMS.TIMESTAMP]: Date.now(),
            [AF_PARAMS.PLATFORM]: Platform.OS
        });
    }

    public trackRegister(userId: string, email: string) {
        this.logEvent(AF_EVENTS.REGISTER, {
            [AF_PARAMS.USER_ID]: userId,
            [AF_PARAMS.USER_EMAIL]: email,
            [AF_PARAMS.TIMESTAMP]: Date.now(),
            [AF_PARAMS.PLATFORM]: Platform.OS
        });
    }

    // Subscription Events
    public trackSubscriptionStart(
        subscriptionId: string,
        subscriptionType: string,
        // price: number,
        // currency: string
    ) {
        this.logEvent(AF_EVENTS.SUBSCRIPTION_START, {
            [AF_PARAMS.SUBSCRIPTION_ID]: subscriptionId,
            [AF_PARAMS.SUBSCRIPTION_TYPE]: subscriptionType,
            // [AF_PARAMS.SUBSCRIPTION_PRICE]: price,
            // [AF_PARAMS.SUBSCRIPTION_CURRENCY]: currency,
            [AF_PARAMS.SUBSCRIPTION_PLATFORM]: Platform.OS === 'ios' ? AppPlatform.Apple : AppPlatform.Google,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    public trackSubscriptionRenew(
        subscriptionId: string,
        subscriptionType: string,
        price: number,
        currency: string
    ) {
        this.logEvent(AF_EVENTS.SUBSCRIPTION_RENEW, {
            [AF_PARAMS.SUBSCRIPTION_ID]: subscriptionId,
            [AF_PARAMS.SUBSCRIPTION_TYPE]: subscriptionType,
            [AF_PARAMS.SUBSCRIPTION_PRICE]: price,
            [AF_PARAMS.SUBSCRIPTION_CURRENCY]: currency,
            [AF_PARAMS.SUBSCRIPTION_PLATFORM]: Platform.OS === 'ios' ? AppPlatform.Apple : AppPlatform.Google,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    // Video Call Events
    public trackVideoCallStart(
        callType: string,
        participantId: string,
        duration: number
    ) {
        this.logEvent(AF_EVENTS.VIDEO_CALL_START, {
            [AF_PARAMS.CALL_TYPE]: callType,
            [AF_PARAMS.CALL_PARTICIPANT_ID]: participantId,
            [AF_PARAMS.CALL_DURATION]: duration,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    public trackVideoCallEnd(
        callType: string,
        participantId: string,
        duration: number
    ) {
        this.logEvent(AF_EVENTS.VIDEO_CALL_END, {
            [AF_PARAMS.CALL_TYPE]: callType,
            [AF_PARAMS.CALL_PARTICIPANT_ID]: participantId,
            [AF_PARAMS.CALL_DURATION]: duration,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    // Library Content Events
    public trackVideoView(
        videoId: string,
        videoTitle: string,
        videoCategory: string,
        duration: number
    ) {
        this.logEvent(AF_EVENTS.LIBRARY_VIDEO_VIEW, {
            [AF_PARAMS.VIDEO_ID]: videoId,
            [AF_PARAMS.VIDEO_TITLE]: videoTitle,
            [AF_PARAMS.VIDEO_CATEGORY]: videoCategory,
            [AF_PARAMS.VIDEO_DURATION]: duration,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    public trackVideoComplete(
        videoId: string,
        videoTitle: string,
        videoCategory: string,
        duration: number
    ) {
        this.logEvent(AF_EVENTS.LIBRARY_VIDEO_COMPLETE, {
            [AF_PARAMS.VIDEO_ID]: videoId,
            [AF_PARAMS.VIDEO_TITLE]: videoTitle,
            [AF_PARAMS.VIDEO_CATEGORY]: videoCategory,
            [AF_PARAMS.VIDEO_DURATION]: duration,
            [AF_PARAMS.TIMESTAMP]: Date.now()
        });
    }

    // Private helper method to log events
    private logEvent(eventName: string, eventValues: any) {
        appsFlyer.logEvent(
            eventName,
            eventValues,
            res => {
                console.log('Event occurred:', res);
            },
            err => {
                console.error('Event error:', err);
            }
        );
    }
}

export default AppsFlyerUtils.getInstance(); 