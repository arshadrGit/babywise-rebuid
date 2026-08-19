import { Platform } from 'react-native';
import * as RNIap from 'react-native-iap';
import {
    AppPlatform,
    SubscriptionTransaction
} from '../network/data/SubscriptionTransaction';
import {
    changeSubscriptionStatus,
    checkSubscriptionExpiry,
    checkSubscriptionStatus,
    getUser,
    updateUser
} from '../store/user/actions';
import { store } from '../store/configureStore';
import { getTransactionReceipt } from './IapCompat';
import { PAY_MODE } from '../appConstants';
import moment from 'moment';
import FirebaseApi from '../network/FirebaseApi';

export function checkSubscription(): any {
    const { sandboxEmails, user, checkingSubscriptionStatus } =
        store.getState().userStore;
    console.log('checkSubscription called --------->');

    try {
        const myCheck = async () => {
            const init = await RNIap.initConnection();
            // v14: flushFailedPurchasesCachedAsPendingAndroid() was removed;
            // the billing client handles pending purchases automatically.
            console.log('Init --> ', init);
            if (init) {
                try {
                    let availablePurchase: (
                        | RNIap.Purchase
                    )[] = [];
                    // v14: getPurchaseHistory() was removed and folded into
                    // getAvailablePurchases(), so both platforms use it now.
                    try {
                        const purchases = await RNIap.getAvailablePurchases();
                        availablePurchase = Array.isArray(purchases)
                            ? purchases
                            : [];
                    } catch (historyError) {
                        console.error(
                            'Error fetching available purchases:',
                            historyError
                        );
                        availablePurchase = [];
                    }
                    const validPurchases = availablePurchase;
                    console.log(
                        '<----- VALID PURCHASES ----> ',
                        validPurchases
                    );
                    console.log(
                        '<----- AVAILABLE PURCHASES ----> ',
                        availablePurchase
                    );

                    if (validPurchases?.length === 0 || !validPurchases) {
                        console.log(
                            'No valid available purchases found for this device account.'
                        );

                        console.log('<----- USER ----> ', user)
                        if (user && user.id && user.subscription && Platform.OS === 'android') {
                            try {
                                const cancelResult =
                                    await FirebaseApi.instance.cancelSubscriptionV2(
                                        {
                                            expiryCheck: true
                                        }
                                    );
                                console.log(
                                    `Backend cancellation requested for user: ${user.id}. Result:`,
                                    cancelResult
                                );
                                store.dispatch(changeSubscriptionStatus(false));
                                if (checkingSubscriptionStatus) {
                                    store.dispatch(
                                        checkSubscriptionStatus(false)
                                    );
                                }
                                store.dispatch(getUser());
                            } catch (backendError) {
                                console.error(
                                    'Failed to call backend cancellation function:',
                                    backendError
                                );
                                store.dispatch(changeSubscriptionStatus(false));
                                if (checkingSubscriptionStatus) {
                                    store.dispatch(
                                        checkSubscriptionStatus(false)
                                    );
                                }
                            }
                        } else {
                            store.dispatch(changeSubscriptionStatus(false));
                            if (checkingSubscriptionStatus) {
                                store.dispatch(checkSubscriptionStatus(false));
                            }
                            user.subscription.active = false;
                            store.dispatch(updateUser(user));
                            return;
                        }
                    }
                    console.log(
                        `Found ${validPurchases.length} valid purchases for this device account.`
                    );
                    if (!user?.subscription?.active) {
                        console.log(
                            'Valid purchases found, but local state was inactive. Setting local state to active pending backend verification.'
                        );
                        store.dispatch(changeSubscriptionStatus(true));
                    }

                    const sortedAvailablePurchases = validPurchases.sort(
                        (a, b) =>
                            (b.transactionDate || 0) - (a.transactionDate || 0)
                    );
                    const latestAvailablePurchase = sortedAvailablePurchases[0];
                    const data: SubscriptionTransaction = {
                        transactionId:
                            latestAvailablePurchase?.transactionId || undefined,
                        transactionDate:
                            latestAvailablePurchase?.transactionDate,
                        transactionReceipt: await getTransactionReceipt(
                            latestAvailablePurchase
                        ),
                        productId: latestAvailablePurchase?.productId,
                        sandbox:
                            PAY_MODE === 'SANDBOX'
                                ? true
                                : sandboxEmails?.includes(
                                    user?.email?.toLowerCase() || ''
                                ),
                        platform:
                            Platform.OS === 'ios'
                                ? AppPlatform.Apple
                                : AppPlatform.Google
                    };
                    console.log(
                        'Latest purchase found, checking expiry with backend:',
                        data.productId,
                        data.transactionId
                    );
                    store.dispatch(
                        checkSubscriptionExpiry(data, () => {
                            console.log(
                                'checkSubscriptionExpiry callback: getting user details'
                            );
                            store.dispatch(getUser());
                        })
                    );
                } catch (e) {
                    console.log('<----- USER ----> ', user)
                    console.error('Error during purchase check logic:', e);
                    if (checkingSubscriptionStatus) {
                        store.dispatch(checkSubscriptionStatus(false));
                    }
                    store.dispatch(changeSubscriptionStatus(false));
                    user.subscription.active = false;
                    store.dispatch(updateUser(user));
                }
            } else {
                console.error('RNIap.initConnection failed');
                if (checkingSubscriptionStatus) {
                    store.dispatch(checkSubscriptionStatus(false));
                }
                store.dispatch(changeSubscriptionStatus(false));
                user.subscription.active = false;
                store.dispatch(updateUser(user));
            }
        };
        myCheck().catch(e => {
            console.error('Unhandled error in myCheck promise:', e);
            if (checkingSubscriptionStatus) {
                store.dispatch(checkSubscriptionStatus(false));
            }
            store.dispatch(changeSubscriptionStatus(false));
            user.subscription.active = false;
            store.dispatch(updateUser(user));
        });
    } catch (e) {
        console.error('Outer error in checkSubscription:', e);
        if (checkingSubscriptionStatus) {
            store.dispatch(checkSubscriptionStatus(false));
        }
        store.dispatch(changeSubscriptionStatus(false));
        user.subscription.active = false;
        store.dispatch(updateUser(user));
    }
    return;
}
