/* eslint-disable no-restricted-syntax */
import React from 'react';
import { Text, View, Platform, Alert, Linking } from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../../../utils/NavigationUtils';

import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { GET_SUBSCRIPTION_SCREEN } from '../../../registerScreens';
// @ts-ignore
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { UserInterface } from '../../../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../../../assets/imgs/getImgByName';
import i18n from '../../../../assets/localization/i18n';
import { RedButton } from '../../../../components/buttons/RedButton';
import NavBarBack from '../../../../components/common/nav_bar_back/NavBarBack';
import Container from '../../../../components/Container';
import * as RNIap from 'react-native-iap';
import {
    buildSubscriptionRequest,
    firstPurchase,
    getCurrency,
    getDisplayPrice,
    getOfferToken,
    getProductId,
    getTransactionReceipt
} from '../../../../utils/IapCompat';
import { PAY_MODE, PRIMARY_COLOR } from '../../../../appConstants';
import moment from 'moment';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import {
    getAvailableTokens,
    getUser,
    updateSubscriptionData
} from '../../../../store/user/actions';
import {
    AppPlatform,
    SubscriptionTransaction
} from '../../../../network/data/SubscriptionTransaction';
import { SubscriptionOffer } from '../../../../network/data/SubscriptionOffer';
import { isDanishNow } from '../../../../utils/Utils';
import FirebaseApi from '../../../../network/FirebaseApi';
import { GrayButton } from '../../../../components/buttons/GrayButton';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import SubscriptionNewScreen from './SubscriptionNewScreen';
import AsyncStorage from '@react-native-community/async-storage';
import { cancelledPurchaseError } from '../../../../utils/AlertUtils';
import AppsFlyerUtils from '../../../../utils/AppsFlyerUtils';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: string;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
    loading: boolean;
    subscriptionActive: boolean;
    isLoginOrSignup: boolean;
    chatTokens: any[];
    videoTokens: any[];
    subscriptionOffers: SubscriptionOffer[];
    sandboxEmails: string[];
}

interface PropsFromDispatch {
    getUser: typeof getUser;
    updateSubscriptionData: typeof updateSubscriptionData;
    getAvailableTokens: typeof getAvailableTokens;
}

interface State {
    localLoading: boolean;
    product: any;
}

const initialState: State = {
    localLoading: false,
    product: { price: 0, currency: 'KR' }
};

const defaultProps: Props = {
    componentId: ''
};

// const itemSkus: any = Platform.select({
//     ios: ['com.test.chat.subscription1'],
//     android: ['com.test.chat.video.subscription1']
// });

class GetSubscriptionScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    purchaseUpdateSubscription: any;
    purchaseErrorListener: any;
    static startGetSubscriptionScreen(componentId: string, showModal = false) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: GET_SUBSCRIPTION_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: GET_SUBSCRIPTION_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        this.purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
            (purchase: RNIap.Purchase) => {
                // console.log('purchase', JSON.stringify(purchase));
            }
        );
        this.purchaseErrorListener = RNIap.purchaseErrorListener(
            (error: RNIap.PurchaseError) => {
                console.log('error', JSON.stringify(error));
                this.setState({
                    localLoading: false
                });
                if (RNIap.isUserCancelledError(error)) {
                    // Deliberate dismissal - stop the spinner and leave the
                    // user here to choose again rather than alerting.
                    return;
                }
                Alert.alert('Error', error.message, [
                    {
                        text: i18n.t('OK'),
                        onPress: this.onBackPressed.bind(this)
                    }
                ]);
            }
        );
        const { subscriptionOffers } = this.props;
        if (subscriptionOffers.length > 0) {
            RNIap.fetchProducts({ skus: [subscriptionOffers[0].id], type: 'subs' })
                .then((d: any) =>
                    this.setState({
                        product: d?.[0] || initialState.product
                    })
                )
                .catch(console.log);
        }
    }

    componentDidUpdate(prevProps: PropsFromState): void {
        const { subscriptionOffers } = this.props;
        if (
            subscriptionOffers &&
            subscriptionOffers.length > 0 &&
            prevProps.subscriptionOffers !== subscriptionOffers
        ) {
            RNIap.fetchProducts({ skus: [subscriptionOffers[0].id], type: 'subs' })
                .then((d: any) =>
                    this.setState({
                        product: d?.[0] || initialState.product
                    })
                )
                .catch(console.log);
        }
    }

    componentWillUnmount() {
        if (this.purchaseUpdateSubscription) {
            this.purchaseUpdateSubscription.remove();
            this.purchaseUpdateSubscription = null;
        }
        if (this.purchaseErrorListener) {
            this.purchaseErrorListener.remove();
            this.purchaseErrorListener = null;
        }
        const { getAvailableTokens } = this.props;
        getAvailableTokens();
    }

    onPress() {
        const { getUser } = this.props;
        getUser();
    }

    async requestSubscription(sku: string, cb: any) {
        try {
            const { updateSubscriptionData, sandboxEmails, user } = this.props;
            const { product } = this.state;
            // const init = await RNIap.initConnection();
            // console.log(init);
            var _offerToken = getOfferToken(product);
            let res: any = await RNIap.requestPurchase(
                buildSubscriptionRequest({ sku, offerToken: _offerToken })
            );
            res = firstPurchase(res);
            // console.log(JSON.stringify(res));
            if (res) {
                await RNIap.finishTransaction({purchase: res});
                if (Platform.OS === 'android') {
                    // v14: acknowledgePurchaseAndroid now takes the token directly.
                    await RNIap.acknowledgePurchaseAndroid(
                        res?.purchaseToken || ''
                    );
                }
                const _receipt = await getTransactionReceipt(res);
                this.setState(
                    {
                        localLoading: false
                    },
                    () =>
                        setTimeout(() => {
                            const data: SubscriptionTransaction = {
                                transactionId: res.transactionId,
                                transactionDate: res.transactionDate,
                                transactionReceipt: _receipt,
                                productId: res.productId,
                                sandbox: PAY_MODE === 'SANDBOX' ? true : sandboxEmails.includes(
                                    user.email.toLowerCase()
                                ),
                                platform:
                                    Platform.OS === 'ios'
                                        ? AppPlatform.Apple
                                        : AppPlatform.Google
                            };
                            AppsFlyerUtils.trackSubscriptionStart(
                                data.transactionId,
                                data.productId
                            );
                            // console.log(JSON.stringify(data));
    
                            updateSubscriptionData(data);
                            AsyncStorage.setItem('@isSubscribeActive', 'true');
                            if (cb) {
                                cb(null);
                            }
                            setTimeout(() => this.onBackPressed(true), 1000);
                            // Alert.alert(
                            //     'Success',
                            //     `transactionID : ${res.transactionId}`,
                            //     [
                            //         {
                            //             text: i18n.t('OK'),
                            //             onPress: this.onPress.bind(this)
                            //         }
                            //     ]
                            // )
                        }, 250)
                );
            }
        } catch (error: any) {
            this.setState(
                {
                    localLoading: false
                },
                () =>
                    setTimeout(() => {
                        // `errorMess` was undefined here, so this threw a
                        // ReferenceError instead of showing the alert.
                        const isCancel = RNIap.isUserCancelledError(error);
                        Alert.alert(
                            'Error',
                            isCancel ? cancelledPurchaseError : error?.message,
                            [
                                {
                                    text: i18n.t('OK')
                                    // onPress: this.onBackPressed.bind(this)
                                }
                            ]
                        );
                    }, 250)
            );
            console.log(error);
            if (cb) {
                cb(error);
            }
        }
    }

    doSubscription(offerId: string, cb: any) {
        try {
            // console.log(offerId);
            if (!offerId) {
                throw 'Something went wrong!!';
            }
            this.setState({ localLoading: true });
            RNIap.fetchProducts({ skus: [offerId], type: 'subs' })
                .then((products: any) => {
                    // console.log(JSON.stringify(products));
                    const productId: string = getProductId(products?.[0]);
                    if (Platform.OS === 'ios') {
                        RNIap.clearTransactionIOS()
                        .then(async () => {
                            console.log('clearTransactionIOS');
                            this.requestSubscription(productId, cb);
                        })
                        .catch(async e => {
                            console.log(e);
                            this.requestSubscription(productId, cb);
                        });
                    } else {
                        this.requestSubscription(productId, cb);
                    }
                })
                .catch(e => {
                    this.setState({ localLoading: false });
                    console.log(e);
                    if (cb) {
                        cb(e);
                    }
                });
        } catch (error) {
            console.log(error);
            this.setState({
                localLoading: false
            });
            if (cb) {
                cb(error);
            }
        }
    }

    render() {
        const {
            componentId,
            loading,
            subscriptionActive,
            user,
            subscriptionOffers,
            isLoginOrSignup,
            showModal
        } = this.props;
        const { localLoading, product } = this.state;
        const { subscription } = user;
        const isDanish = isDanishNow();
        const subscriptionOffer = subscriptionOffers[0];
        let startDate = new Date().getTime();
        if (
            subscription &&
            subscription.last_transaction &&
            subscription.last_transaction.transactionDate
        ) {
            startDate = subscription.last_transaction.transactionDate;
        }
        const showCancel = subscriptionOffer && isLoginOrSignup && showModal;
        return (
            <Container containerStyle={styles.container}>
                <Spinner
                    visible={loading || localLoading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
                    <View>
                        <FastImage
                            source={getImgByName('logo_no_bg')}
                            style={styles.imgHeart}
                            resizeMode={FastImage.resizeMode.contain}
                        />
                        {subscriptionActive && (
                            <>
                                <Text style={styles.title}>
                                    {i18n.t('Your subscription is active')}
                                </Text>
                                <Text style={styles.description}>
                                    {i18n.t('Your subscription payment starts')}{' '}
                                    {moment(startDate).format('DD-MM-YYYY')}
                                </Text>
                            </>
                        )}
                        {!subscriptionActive && subscriptionOffer && (
                            <>
                                <Text style={styles.subscriptionTitle}>
                                    {subscriptionOffer.title[
                                        isDanish ? 'da' : 'en'
                                    ]
                                        .replace(
                                            '{chatTokenAmount}',
                                            subscriptionOffer.chatTokenAmount.toString()
                                        )
                                        .replace(
                                            '{videoTokenAmount}',
                                            subscriptionOffer.videoTokenAmount.toString()
                                        )
                                        .replace(
                                            '{subscriptionPrice}',
                                            getDisplayPrice(product)
                                        )
                                        .replace(
                                            '{subscriptionCurrency}',
                                            getCurrency(product)
                                        )}
                                </Text>
                                {subscriptionOffer.trial && (
                                    <Text style={styles.subscriptionTrial}>
                                        {
                                            subscriptionOffer.trial.description[
                                                isDanish ? 'da' : 'en'
                                            ]
                                        }
                                    </Text>
                                )}
                                <Text style={styles.subscriptionDescription}>
                                    {subscriptionOffer.description[
                                        isDanish ? 'da' : 'en'
                                    ]
                                        .replace(
                                            '{chatTokenAmount}',
                                            subscriptionOffer.chatTokenAmount.toString()
                                        )
                                        .replace(
                                            '{videoTokenAmount}',
                                            subscriptionOffer.videoTokenAmount.toString()
                                        )
                                        .replace(
                                            '{subscriptionPrice}',
                                            getDisplayPrice(product)
                                        )
                                        .replace(
                                            '{subscriptionCurrency}',
                                            getCurrency(product)
                                        )}
                                </Text>
                            </>
                        )}
                        {subscriptionActive && (
                            <RedButton
                                title={i18n.t('Make a change')}
                                onPress={() => {
                                    // @ts-ignore
                                    SubscriptionNewScreen.startSubscriptionScreen(
                                        componentId,
                                        false,
                                        this.doSubscription.bind(this)
                                    );
                                }}
                                // onPress={this.doSubscription.bind(this)}
                            />
                        )}
                        {!subscriptionActive && subscriptionOffer && (
                            <RedButton
                                textStyle={styles.subscriptionBtnTxt}
                                title={subscriptionOffer.subscriptionBtn[
                                    isDanish ? 'da' : 'en'
                                ]
                                    .replace(
                                        '{chatTokenAmount}',
                                        subscriptionOffer.chatTokenAmount.toString()
                                    )
                                    .replace(
                                        '{videoTokenAmount}',
                                        subscriptionOffer.videoTokenAmount.toString()
                                    )
                                    .replace(
                                        '{subscriptionPrice}',
                                        getDisplayPrice(product)
                                    )
                                    .replace(
                                        '{subscriptionCurrency}',
                                        getCurrency(product)
                                    )}
                                onPress={this.doSubscription.bind(this)}
                            />
                        )}
                        {showCancel && (
                            <GrayButton
                                style={styles.quitBtn}
                                title={subscriptionOffer.cancelBtn[
                                    isDanish ? 'da' : 'en'
                                ]
                                    .replace(
                                        '{chatTokenAmount}',
                                        subscriptionOffer.chatTokenAmount.toString()
                                    )
                                    .replace(
                                        '{videoTokenAmount}',
                                        subscriptionOffer.videoTokenAmount.toString()
                                    )
                                    .replace(
                                        '{subscriptionPrice}',
                                        getDisplayPrice(product)
                                    )
                                    .replace(
                                        '{subscriptionCurrency}',
                                        getCurrency(product)
                                    )}
                                onPress={this.onBackPressed}
                            />
                        )}
                    </View>
                    <Text style={styles.subscriptionTnC}>
                        <Text style={styles.tnc} onPress={this.onTermsPress}>
                            {i18n.t('Terms')}{' '}
                        </Text>
                        {i18n.t('and')}
                        <Text style={styles.tnc} onPress={this.onPrivacyPress}>
                            {' '}
                            {i18n.t('Privacy Policy')}
                        </Text>
                    </Text>
                </KeyboardAwareScrollView>
                <View style={styles.topbar}>
                    <NavBarBack onPress={this.onBackPressed} />
                </View>
            </Container>
        );
    }
    onTermsPress = () => {
        FirebaseApi.instance.getTermsUrl().then(url => Linking.openURL(url));
    };
    onPrivacyPress = () => {
        FirebaseApi.instance
            .getPrivacyPolicyUrl()
            .then(url => Linking.openURL(url));
    };

    onBackPressed = (isSuccess = false) => {
        const { componentId, showModal } = this.props;
        if (showModal) {
            if (isSuccess) {
                //If success navigate to home
                Navigation.dismissAllModals().catch(console.log);
            } else {
                Navigation.dismissModal(componentId).catch(console.log);
            }
        } else {
            if (isSuccess) {
                //If success navigate to home
                Navigation.pop(componentId).catch();
                Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                    bottomTabs: {
                        currentTabIndex: 0
                    }
                });
            } else {
                Navigation.pop(componentId).catch(console.log);
            }
        }
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        sandboxEmails: appState.userStore.sandboxEmails,
        error: appState.userStore.error || null,
        loading: appState.userStore.loading,
        // subscriptionActive: appState.userStore.subscriptionActive || false,
        subscriptionActive: appState.userStore.user?.subscription?.active|| false,
        chatTokens: appState.userStore.chatTokens || [],
        videoTokens: appState.userStore.videoTokens || [],
        subscriptionOffers: appState.userStore.subscriptionOffers || [],
        isLoginOrSignup: appState.userStore.isLoginOrSignup || false
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getUser,
    updateSubscriptionData,
    getAvailableTokens
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(GetSubscriptionScreen);
