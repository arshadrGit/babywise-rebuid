import React from 'react';
import {
    Alert,
    Platform,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    BackHandler
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../../../utils/NavigationUtils';

import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { SUBSCRIPTION_NEW_SCREEN } from '../../../registerScreens';
// @ts-ignore
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { UserInterface } from '../../../../network/data/UserInterface';
import { SubscriptionOfferV2 } from '../../../../network/data/SubscriptionOffer';
import NavBarBack from '../../../../components/common/nav_bar_back/NavBarBack';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../../../assets/imgs/getImgByName';
import i18n from '../../../../assets/localization/i18n';
import { isDanishNow } from '../../../../utils/Utils';
import * as RNIap from 'react-native-iap';
import {
    PAY_MODE,
    PRIMARY_COLOR,
    SUBSCRIPTION_PACKAGES
} from '../../../../appConstants';
import Spinner from 'react-native-loading-spinner-overlay';
import moment from 'moment';
import {
    isSubscriptionActive,
    updateSubscriptionData,
    getUser,
    changeBackLoadingState,
    changeSubscriptionStatus
} from '../../../../store/user/actions';
import AsyncStorage from '@react-native-community/async-storage';
import {
    buildSubscriptionRequest,
    firstPurchase,
    getCurrency,
    getDisplayPrice,
    getOfferToken,
    getProductId,
    getTransactionReceipt
} from '../../../../utils/IapCompat';
import { cancelledPurchaseError } from '../../../../utils/AlertUtils';
import AppsFlyerUtils from '../../../../utils/AppsFlyerUtils';
import {
    AppPlatform,
    SubscriptionTransaction
} from '../../../../network/data/SubscriptionTransaction';
import { deleteUser } from '@react-native-firebase/auth';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: boolean;
    deleteUser: any;
    successLogin: any;
    email: string;
    fromVideoConsultation?: boolean;
    onBackPress?: (isActive: boolean) => void;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
    sandboxEmails: string[];
    subscriptionOffers: SubscriptionOfferV2[];
    subscriptionActive: boolean;
    loading: boolean;
}

interface PropsFromDispatch {
    updateSubscriptionData: typeof updateSubscriptionData;
    isSubscriptionActive: typeof isSubscriptionActive;
    getUser: typeof getUser;
    changeSubscriptionStatus: typeof changeSubscriptionStatus;
    changeBackLoadingState: typeof changeBackLoadingState;
}

interface State {
    selectedOffer?: SubscriptionOfferV2;
    prices?: any;
    loading: boolean;
}

const initialState: State = {
    loading: false
};

const defaultProps: Props = {
    componentId: '',
    deleteUser: undefined,
    successLogin: undefined,
    email: ''
};

class SubscriptionNewScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    purchaseUpdateSubscription: any;
    purchaseErrorSubscription: any;
    screenPoppedListener: any;
    goingBack: boolean = false;
    backHandler: any;
    lastTransactionRecipe: any = null;
    static startSubscriptionScreen(
        componentId: string,
        email: string,
        showModal = false,
        deleteUser = undefined,
        successLogin = undefined,
        fromVideoConsultation = true,
        onBackPress?: (isActive: boolean) => void
    ) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: SUBSCRIPTION_NEW_SCREEN,
                    passProps: {
                        email,
                        showModal,
                        deleteUser,
                        successLogin,
                        fromVideoConsultation,
                        onBackPress
                    }
                    // options: {
                    //     bottomTabs: {
                    //       visible: false
                    //     }
                    // }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: SUBSCRIPTION_NEW_SCREEN,
                    passProps: {
                        email,
                        showModal,
                        deleteUser,
                        successLogin,
                        fromVideoConsultation,
                        onBackPress
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    backAction(onBackPressed: any) {
        onBackPressed();
        return true;
    }

    async componentDidMount() {
        try {
            const connectionResult = await RNIap.initConnection();
            if (!connectionResult) {
                Alert.alert(
                    'Billing Error',
                    'Could not connect to the Play Store billing service.'
                );
                this.setState({ loading: false });
                return;
            }
        } catch (error: any) {
            console.error('RNIap.initConnection failed:', error);
            Alert.alert(
                'Billing Error',
                `Failed to connect to billing service: ${error.message}`
            );
            this.setState({ loading: false });
            return; // Stop further setup on error
        }

        const {
            subscriptionOffers,
            sandboxEmails,
            email,
            user,
            successLogin,
            subscriptionActive,
            deleteUser,
            updateSubscriptionData,
            isSubscriptionActive,
            changeSubscriptionStatus
        } = this.props;
        const { prices } = this.state;
        this.purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
            async (purchase: RNIap.Purchase) => {
                // v14: `transactionReceipt` was removed from Purchase; the
                // backend-compatible receipt is resolved per platform.
                const receipt = await getTransactionReceipt(purchase);
                var _email = email || user?.email;
                if (receipt) {
                    try {
                        if (this.lastTransactionRecipe === receipt) return;
                        // Acknowledge on Android
                        if (
                            Platform.OS === 'android' &&
                            !(purchase as RNIap.PurchaseAndroid)
                                .isAcknowledgedAndroid
                        ) {
                            console.log(
                                'Acknowledging Android purchase...',
                                purchase
                            );
                            // v14: acknowledgePurchaseAndroid takes the token directly.
                            await RNIap.acknowledgePurchaseAndroid(
                                purchase.purchaseToken!
                            );
                            console.log('Android purchase acknowledged.');
                        }
                        this.setState({ loading: true });
                        setTimeout(() => {
                            const data: SubscriptionTransaction = {
                                transactionId:
                                    purchase?.transactionId || undefined,
                                transactionDate: purchase?.transactionDate,
                                transactionReceipt: receipt,
                                productId: purchase?.productId,
                                sandbox:
                                    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                                    // @ts-ignore: PAY_MODE comparison is intentional for build types
                                    PAY_MODE === 'SANDBOX'
                                        ? true
                                        : sandboxEmails.includes(
                                              _email?.toLowerCase() || ''
                                          ),
                                platform:
                                    Platform.OS === 'ios'
                                        ? AppPlatform.Apple
                                        : AppPlatform.Google
                            };
                            // Call backend update function
                            updateSubscriptionData(
                                data,
                                () => {
                                    if (successLogin) successLogin();
                                    this.setState({ loading: false });

                                    const { subscription } = user || {};
                                    var _activeProductId =
                                        subscription?.subscription_id;
                                    let isUpgrade = false;
                                    // Determine if it was an upgrade/downgrade
                                    if (
                                        subscriptionActive &&
                                        _activeProductId
                                    ) {
                                        if (
                                            _activeProductId ===
                                                SUBSCRIPTION_PACKAGES[0] &&
                                            (purchase.productId ===
                                                SUBSCRIPTION_PACKAGES[1] ||
                                                purchase.productId ===
                                                    SUBSCRIPTION_PACKAGES[2])
                                        ) {
                                            isUpgrade = true;
                                        } else if (
                                            _activeProductId ===
                                                SUBSCRIPTION_PACKAGES[1] &&
                                            purchase.productId ===
                                                SUBSCRIPTION_PACKAGES[2]
                                        ) {
                                            isUpgrade = true;
                                        }
                                    }

                                    // Track event
                                    AppsFlyerUtils.trackSubscriptionStart(
                                        data.transactionId || '',
                                        data.productId || ''
                                    );
                                    // Show appropriate alert and navigate back
                                    if (
                                        subscriptionActive &&
                                        _activeProductId
                                    ) {
                                        setTimeout(
                                            () =>
                                                Alert.alert(
                                                    isUpgrade
                                                        ? i18n.t('upgrade')
                                                        : i18n.t('downgrade'),
                                                    isUpgrade
                                                        ? i18n.t('upgradeMsg')
                                                        : Platform.OS === 'ios'
                                                        ? i18n.t('downgradeMsg')
                                                        : i18n.t(
                                                              'downgradeMsgAnd'
                                                          ),
                                                    [
                                                        {
                                                            text: i18n.t('OK'),
                                                            onPress: () =>
                                                                this.onBackPressed(
                                                                    true
                                                                )
                                                        }
                                                    ]
                                                ),
                                            300
                                        );
                                    } else {
                                        setTimeout(() => {
                                            this.onBackPressed(true);
                                        }, 300);
                                    }

                                    // Update local state
                                    isSubscriptionActive();
                                    changeSubscriptionStatus(true);
                                    AsyncStorage.setItem(
                                        '@isSubscribeActive',
                                        'true'
                                    );
                                },
                                (message: string) => {
                                    this.setState({ loading: false });
                                    setTimeout(() => {
                                        Alert.alert('Error', message, [
                                            {
                                                text: i18n.t('OK'),
                                                onPress: () =>
                                                    this.onBackPressed()
                                            }
                                        ]);
                                    }, 250);
                                }
                            );
                        }, 250);
                        this.lastTransactionRecipe = receipt;
                        await RNIap.finishTransaction({
                            purchase,
                            isConsumable: false
                        });
                    } catch (error) {
                        this.setState({ loading: false });
                        const errorMess = error;

                        const isServiceUnreachableError =
                            Platform.OS === 'android' &&
                            errorMess?.message?.includes(
                                'The service is unreachable'
                            );

                        if (isServiceUnreachableError) {
                            console.warn(
                                'Ignoring potential transient issue acknowledging purchase:',
                                errorMess?.message
                            );
                            // We do nothing further - no alert, no deleteUser
                            // The purchase state remains uncertain from the app's perspective.
                            // User might need to check status or retry later.
                        } else {
                            // Handle other errors (cancellation, item unavailable, etc.) as before
                            if (deleteUser) deleteUser();
                            setTimeout(() => {
                                const isCancel =
                                    errorMess?.message?.includes(
                                        'SKErrorDomain error 2'
                                    ) || errorMess?.code === 'E_USER_CANCELLED';
                                Alert.alert(
                                    'Error',
                                    isCancel
                                        ? cancelledPurchaseError
                                        : errorMess?.message ||
                                              'An unknown error occurred processing your purchase.',
                                    [
                                        {
                                            text: i18n.t('OK'),
                                            onPress: () => this.onBackPressed()
                                        }
                                    ]
                                );
                            }, 250);
                        }
                    }
                } else {
                    this.setState({ loading: false });
                    // Potentially show an error message to the user based on the state
                    Alert.alert(
                        'Purchase Issue',
                        'Your purchase could not be completed at this time. Please try again later.',
                        [
                            {
                                text: i18n.t('OK'),
                                onPress: () => this.onBackPressed()
                            }
                        ]
                    );
                }
            }
        );
        // v14: requestPurchase() no longer rejects on failure - it resolves and
        // routes every outcome through the listeners. Without this listener a
        // cancelled payment sheet left `loading` stuck on forever.
        this.purchaseErrorSubscription = RNIap.purchaseErrorListener(
            (error: RNIap.PurchaseError) => {
                // eslint-disable-next-line no-restricted-syntax
                console.log('purchaseError', JSON.stringify(error));
                this.setState({ loading: false });
                if (deleteUser) {
                    deleteUser();
                }
                if (RNIap.isUserCancelledError(error)) {
                    // The user dismissed the sheet deliberately; just stop the
                    // spinner and leave them on the screen to pick again.
                    return;
                }
                setTimeout(() => {
                    Alert.alert(
                        'Error',
                        error?.message ||
                            'An unknown error occurred processing your purchase.',
                        [
                            {
                                text: i18n.t('OK'),
                                onPress: () => this.onBackPressed()
                            }
                        ]
                    );
                }, 250);
            }
        );
        // console.log(subscriptionOffers);
        if (subscriptionOffers && subscriptionOffers.length > 0 && !prices) {
            // RNIap.initConnection().then((d) => {
            const ids = subscriptionOffers.map(offer => offer.id);
            // console.log(ids);

            RNIap.fetchProducts({ skus: ids, type: 'subs' })
                .then((d: any) => {
                    console.log('d: ',d);
                    this.setState({
                        prices: d
                    });
                })
                .catch((e: any) => console.log('Error :', e));
            // })
            console.log('ids >>>>>>>>> ', ids);
            //     .catch((e) => console.log("Error : 111", e));
        }

        if (Platform.OS === 'android') {
            try {
                this.backHandler = BackHandler.addEventListener(
                    'hardwareBackPress',
                    () => {
                        this?.backAction(this.onBackPressed);
                    }
                );
            } catch (e) {
                console.log(e);
            }
        }
        try {
            this.screenPoppedListener =
                Navigation.events().registerScreenPoppedListener(
                    ({ componentId }) => {
                        const {
                            onBackPress,
                            subscriptionActive,
                            changeBackLoadingState
                        } = this.props;
                        if (!this.goingBack) {
                            changeBackLoadingState(true);
                            setTimeout(() => {
                                onBackPress && onBackPress(subscriptionActive);
                            }, 1000);
                        }
                    }
                );
        } catch (e) {
            console.log(e);
        }
    }

    componentWillUnmount() {
        if (Platform.OS === 'android') {
            this.backHandler?.remove();
        }
        this.screenPoppedListener?.remove();
        // These were never removed, so each visit to this screen left another
        // listener attached that fired again on subsequent purchases.
        this.purchaseUpdateSubscription?.remove();
        this.purchaseUpdateSubscription = null;
        this.purchaseErrorSubscription?.remove();
        this.purchaseErrorSubscription = null;
    }

    render() {
        const { subscriptionOffers, user, subscriptionActive } = this.props;
        const { selectedOffer, prices, loading } = this.state;
        const isDanish = isDanishNow();
        const { subscription } = user || {};
        let startDate = new Date().getTime();
        let activeProductId: any = null;
        let subActiveProductId: any = null;
        if (
            subscription &&
            subscription.last_transaction &&
            subscription.last_transaction.transactionDate
        ) {
            startDate = subscription.last_transaction.transactionDate;
            activeProductId = subscription.last_transaction.productId;
            subActiveProductId = subscription.subscription_id;
        }
        console.log(subscriptionOffers);
        return (
            <SafeAreaView style={styles.container}>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <ScrollView
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.subContainer}>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={[styles.imgHeart, { marginTop: 0 }]}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    {subscriptionActive ? (
                        <>
                            <Text style={styles.title}>
                                {i18n.t('Your subscription is active')}
                            </Text>
                            <Text style={styles.description}>
                                {i18n.t('Your subscription payment starts')}{' '}
                                {moment(startDate).format('DD-MM-YYYY')}
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.subscriptionTitleNew}>
                                {i18n.t('CHOOSE YOUR SUBSCRIPTION')}
                            </Text>
                            <Text style={styles.subscriptionDescNew}>
                                {i18n.t('Start your subscription today')}
                            </Text>
                        </>
                    )}
                    {(subscriptionOffers || []).map(
                        (offer: SubscriptionOfferV2, i: number) => {
                            const isSelected =
                                selectedOffer?.details.title.en ===
                                offer.details.title.en;
                            const price = prices?.filter(
                                (p: any) => getProductId(p) === offer.id
                            )[0] || { price: 0, currency: 'KR' };
                            // const isActive = activeProductId === offer.id && subscriptionActive;
                            const isActive =
                                subActiveProductId === offer.id &&
                                subscriptionActive;
                            // v14: `price` is numeric and the Android offer
                            // details moved to `subscriptionOfferDetailsAndroid`.
                            const _priceValue = getDisplayPrice(price);
                            const _priceCurrency = getCurrency(price);
                            return (
                                <TouchableOpacity
                                    activeOpacity={isActive ? 1 : 0.5}
                                    key={`${offer.details.title.en}_${i}_${
                                        isSelected ? 'selected' : ''
                                    }`}
                                    style={[
                                        styles.subscriptionTab,
                                        isSelected &&
                                            styles.subscriptionSelectedTab,
                                        isActive && styles.subscriptionActiveTab
                                    ]}
                                    onPress={() =>
                                        this.setState({
                                            selectedOffer: isActive
                                                ? undefined
                                                : offer
                                        })
                                    }>
                                    <View style={styles.subscriptionDetail}>
                                        <Text
                                            style={
                                                styles.subscriptionDetailTitle
                                            }>
                                            {isDanish
                                                ? offer.details.title.da
                                                : offer.details.title.en}
                                        </Text>
                                        <Text
                                            style={
                                                styles.subscriptionDetailDesc
                                            }>
                                            {isDanish
                                                ? offer.details.description.da
                                                : offer.details.description.en}
                                        </Text>
                                    </View>
                                    <View style={styles.subscriptionPrice}>
                                        <Text style={styles.subscriptionAmt}>
                                            {_priceValue} {_priceCurrency}
                                        </Text>
                                        <Text style={styles.subscriptionPer}>
                                            {i18n.t('PR MONTH')}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        }
                    )}
                    {/* {!subscriptionActive && <Text style={styles.subscriptionNote}>
                        {i18n.t('Your subscription starts')}
                    </Text>} */}
                    <TouchableOpacity
                        activeOpacity={selectedOffer ? 0.5 : 1}
                        onPress={() => selectedOffer && this.doSubscription()}
                        style={[
                            styles.subscriptionBtn,
                            selectedOffer && styles.subscriptionActiveBtn
                        ]}>
                        <Text
                            style={[
                                styles.subscriptionBtnLabel,
                                selectedOffer &&
                                    styles.subscriptionActiveBtnLabel
                            ]}>
                            {i18n.t(
                                subscriptionActive
                                    ? 'Make a change'
                                    : 'START TEST PERIOD'
                            )}
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
                {user && (
                    <View style={[styles.topbar, { marginTop: 30 }]}>
                        <NavBarBack
                            onPress={() => {
                                const { deleteUser } = this.props;
                                if (deleteUser) deleteUser();
                                this.onBackPressed();
                            }}
                        />
                    </View>
                )}
            </SafeAreaView>
        );
    }

    requestSubscription = async (sku: any) => {
        const {
            updateSubscriptionData,
            sandboxEmails,
            email,
            deleteUser,
            successLogin,
            isSubscriptionActive,
            user,
            changeSubscriptionStatus,
            subscriptionActive
        } = this.props;
        const { prices } = this.state;
        const { subscription } = user || {};
        try {
            // const init = await RNIap.initConnection();
            // eslint-disable-next-line no-restricted-syntax
            // console.log(init);
            var _email = email || user?.email;
            // console.log(user?.subscription?.last_transaction);
            const _price = prices?.filter(
                (p: any) => getProductId(p) === sku
            )[0] || { price: 0, currency: 'KR' };
            var _offerToken = getOfferToken(_price);
            let _upgradeToken = undefined;
            var _activeProductId = subscription?.subscription_id;
            let isUpgrade = false;
            if (subscriptionActive && _activeProductId) {
                if (
                    _activeProductId === SUBSCRIPTION_PACKAGES[0] &&
                    (sku === SUBSCRIPTION_PACKAGES[1] ||
                        sku === SUBSCRIPTION_PACKAGES[2])
                ) {
                    isUpgrade = true;
                } else if (
                    _activeProductId === SUBSCRIPTION_PACKAGES[1] &&
                    sku === SUBSCRIPTION_PACKAGES[2]
                ) {
                    isUpgrade = true;
                }
            }
            if (Platform.OS === 'android' && subscriptionActive) {
                console.log('user--> ', user);
                try {
                    const receipt =
                        user?.subscription?.last_transaction
                            ?.transactionReceipt;
                    if (receipt) {
                        // Check if the receipt starts with '{' indicating it's JSON
                        if (receipt.trim().startsWith('{')) {
                            _upgradeToken = JSON.parse(receipt)?.purchaseToken;
                        } else {
                            // If not JSON, use the receipt directly as it might be the purchase token
                            _upgradeToken = receipt;
                        }
                    }
                } catch (error) {
                    console.log('Error parsing transaction receipt:', error);
                    _upgradeToken = undefined;
                }
            }
            console.log(
                '_upgradeToken',
                _upgradeToken,
                'IS-UPGRADE -->',
                isUpgrade
            );
            // v14: ReplacementModesAndroid (numeric enum) was replaced by the
            // SubscriptionReplacementModeAndroid string union, and the
            // replacement params moved under the per-platform `google` request.
            let res: any = await RNIap.requestPurchase(
                buildSubscriptionRequest({
                    sku,
                    offerToken: _offerToken,
                    upgradeToken: _upgradeToken,
                    replacementMode: _upgradeToken
                        ? isUpgrade
                            ? 'charge-prorated-price'
                            : 'without-proration'
                        : undefined,
                    oldProductId: _activeProductId
                })
            );
            res = firstPurchase(res);
            // // eslint-disable-next-line no-restricted-syntax
            // console.log('res', JSON.stringify(res));
            if (res) {
                if (Platform.OS === 'ios') {
                    await RNIap.finishTransaction({
                        purchase: res,
                        isConsumable: false
                    });
                }
                // if (Platform.OS === 'android') {
                //     await RNIap.acknowledgePurchaseAndroid(
                //         res?.purchaseToken || ''
                //     );
                // }
                const _receipt = await getTransactionReceipt(res);
                setTimeout(() => {
                    const data: SubscriptionTransaction = {
                        transactionId: res?.transactionId,
                        transactionDate: res?.transactionDate,
                        transactionReceipt: _receipt,
                        productId: res?.productId,
                        sandbox:
                            PAY_MODE === 'SANDBOX'
                                ? true
                                : sandboxEmails.includes(_email?.toLowerCase()),
                        platform:
                            Platform.OS === 'ios'
                                ? AppPlatform.Apple
                                : AppPlatform.Google
                    };
                    // // eslint-disable-next-line no-restricted-syntax
                    // console.log(JSON.stringify(data));

                    updateSubscriptionData(
                        data,
                        () => {
                            console.log('updateSubscriptionData - Success');
                            if (successLogin) successLogin();
                            this.setState({ loading: false });
                            console.log(
                                'activeProductId',
                                _activeProductId,
                                'subscriptionActive',
                                subscriptionActive,
                                'res?.productId',
                                res?.productId
                            );
                            console.log(
                                'EVENT TRACKING',
                                data.transactionId,
                                data.productId
                            );
                            AppsFlyerUtils.trackSubscriptionStart(
                                data.transactionId,
                                data.productId
                            );
                            if (subscriptionActive && _activeProductId) {
                                setTimeout(
                                    () =>
                                        Alert.alert(
                                            isUpgrade
                                                ? i18n.t('upgrade')
                                                : i18n.t('downgrade'),
                                            isUpgrade
                                                ? i18n.t('upgradeMsg')
                                                : Platform.OS === 'ios'
                                                ? i18n.t('downgradeMsg')
                                                : i18n.t('downgradeMsgAnd'),
                                            [
                                                {
                                                    text: i18n.t('OK'),
                                                    onPress: () =>
                                                        this.onBackPressed(true)
                                                }
                                            ]
                                        ),
                                    300
                                );
                            } else {
                                setTimeout(() => {
                                    this.onBackPressed(true);
                                }, 300);
                            }
                            isSubscriptionActive();
                            changeSubscriptionStatus(true);
                            AsyncStorage.setItem('@isSubscribeActive', 'true');
                        },
                        (message: string) => {
                            if (deleteUser) deleteUser();
                            setTimeout(() => {
                                Alert.alert('Error', message, [
                                    {
                                        text: i18n.t('OK'),
                                        onPress: () => this.onBackPressed()
                                    }
                                ]);
                            }, 250);
                        }
                    );
                }, 250);
            }
        } catch (error: any) {
            const errorMess = error;
            console.log(error);
            if (deleteUser) deleteUser();
            setTimeout(() => {
                const isCancel = errorMess?.message?.includes(
                    'SKErrorDomain error 2'
                );
                Alert.alert(
                    'Error',
                    isCancel ? cancelledPurchaseError : errorMess?.message,
                    [
                        {
                            text: i18n.t('OK'),
                            onPress: () => this.onBackPressed()
                        }
                    ]
                );
            }, 250);
        }
    };

    doSubscription = () => {
        const { selectedOffer } = this.state;
        const { deleteUser } = this.props;
        try {
            if (!selectedOffer) {
                return;
            }
            this.setState({ loading: true });
            RNIap.fetchProducts({ skus: [selectedOffer.id], type: 'subs' })
                .then((products: any) => {
                    // eslint-disable-next-line no-restricted-syntax
                    // console.log(JSON.stringify(products));
                    const productId: string = getProductId(products?.[0]);
                    if (Platform.OS === 'ios') {
                        RNIap.clearTransactionIOS()
                            .then(async () => {
                                // // eslint-disable-next-line no-restricted-syntax
                                // console.log('clearTransactionIOS');
                                this.requestSubscription(productId);
                            })
                            .catch(async e => {
                                // eslint-disable-next-line no-restricted-syntax
                                console.log(e);
                                this.requestSubscription(productId);
                            });
                    } else {
                        this.requestSubscription(productId);
                    }
                })
                .catch(e => {
                    if (deleteUser) deleteUser();
                    // eslint-disable-next-line no-restricted-syntax
                    console.log(e);
                    Alert.alert('Error', 'Something went wrong!!', [
                        {
                            text: i18n.t('OK'),
                            onPress: () => this.onBackPressed()
                        }
                    ]);
                });
        } catch (error) {
            // eslint-disable-next-line no-restricted-syntax
            console.log(error);
            if (deleteUser) deleteUser();
            Alert.alert('Error', 'Something went wrong!!', [
                {
                    text: i18n.t('OK'),
                    onPress: () => this.onBackPressed()
                }
            ]);
        }
    };

    onBackPressed = (isSuccess = false) => {
        if (this.goingBack) {
            return;
        }
        this.goingBack = true;
        const {
            componentId,
            showModal,
            subscriptionActive,
            onBackPress,
            getUser,
            changeBackLoadingState
        } = this.props;
        getUser();
        setTimeout(() => {
            if (showModal) {
                setTimeout(() => {
                    onBackPress && onBackPress(subscriptionActive);
                    if (isSuccess) {
                        //If success navigate to home
                        Navigation.dismissAllModals().catch();
                    } else {
                        Navigation.dismissModal(componentId).catch();
                    }
                }, 1000);
            } else {
                changeBackLoadingState(true);
                setTimeout(() => {
                    onBackPress && onBackPress(subscriptionActive);
                    if (isSuccess) {
                        //If success navigate to home
                        Navigation.pop(componentId).catch();
                        Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                            bottomTabs: {
                                currentTabIndex: 0
                            }
                        });
                    } else {
                        Navigation.pop(componentId).catch();
                    }
                }, 1000);
            }
        }, 300);
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        // email: appState.userStore.email,
        error: appState.availableMidwifeStore.error || null,
        subscriptionOffers: appState.userStore.subscriptionOffers || [],
        // subscriptionActive: appState.userStore.subscriptionActive || false,
        subscriptionActive:
            appState.userStore.user.subscription?.active || false,
        loading: appState.userStore.loading,
        sandboxEmails: appState.userStore.sandboxEmails
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateSubscriptionData: updateSubscriptionData,
    isSubscriptionActive: isSubscriptionActive,
    getUser: getUser,
    changeSubscriptionStatus: changeSubscriptionStatus,
    changeBackLoadingState: changeBackLoadingState
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(SubscriptionNewScreen);
