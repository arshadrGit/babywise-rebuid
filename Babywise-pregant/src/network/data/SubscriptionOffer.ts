export interface SubscriptionOffer {
    id: string;
    title: {
        en: string;
        da: string;
    };
    description: {
        en: string;
        da: string;
    };
    subscriptionBtn: {
        en: string;
        da: string;
    };
    cancelBtn: {
        en: string;
        da: string;
    };
    availableTokens: {
        en: string;
        da: string;
    };
    subscriptionIncludes: {
        en: string;
        da: string;
    };
    chatTokenAmount: number;
    videoTokenAmount: number;
    isActive: boolean;
    signup: {
        description: {
            en: string;
            da: string;
        };
        subscriptionBtnTxt: {
            en: string;
            da: string;
        };
        subscriptionBtnSmallTxt: {
            en: string;
            da: string;
        };
        aboveSubscriptionBtnTxt: {
            en: string;
            da: string;
        };
    };
    trial: {
        description: {
            en: string;
            da: string;
        };
        trialChatTokens: number;
        trialVideoTokens: number;
    };
}

export interface SubscriptionOfferV2 extends SubscriptionOffer {
    details: {
        title: {
            en: string;
            da: string;
        };
        description: {
            en: string;
            da: string;
        };
    };
    index: number;
}
