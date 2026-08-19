import React from 'react';
import {
    View,
    SafeAreaView,
    Text,
    TouchableOpacity,
    Image,
    Linking,
    Alert,
    Platform,
    Keyboard,
    EmitterSubscription
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { SETTING_SCREEN } from '../registerScreens';
import i18n from '../../assets/localization/i18n';
import DeviceInfo from 'react-native-device-info';
// @ts-ignore
import CardView from 'react-native-cardview';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../assets/imgs/getImgByName';
import RedeemCodeScreen from '../profile_screen/redeem_code/RedeemCodeScreen';
import { UserInterface } from '../../network/data/UserInterface';
import {
    isSubscriptionActive,
    clearUser,
    getSubscriptionOffers,
    getAvailableTokens,
    changeBackLoadingState
} from '../../store/user/actions';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { showLogoutDialog } from '../../utils/AlertUtils';
import firebase from '@react-native-firebase/app';
import LaunchScreen from '../launch_screen/LaunchScreen';
import {
    ACTIVE_TINT,
    RED_BUTTON_COLOR,
    PRIMARY_COLOR
} from '../../appConstants';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { RedButton } from '../../components/buttons/RedButton';
import { SubscriptionOffer } from '../../network/data/SubscriptionOffer';
import FirebaseApi from '../../network/FirebaseApi';
import * as RNIap from 'react-native-iap';
import { getProductId } from '../../utils/IapCompat';
import { isDanishNow } from '../../utils/Utils';
import { TopBarComponent } from '../../components/TopBarComponent';
import ProfileScreen from '../profile_screen/ProfileScreen';
import CustomInputField from '../../components/CustomInputField';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import SubscribeModal from '../../components/modal/SubscribeModal';
const img = getImgByName('logo_no_bg');

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    loading: boolean;
    isOnline: boolean;
    subscriptionActive: boolean;
    isLoginOrSignup: boolean;
    initAvailableToken: boolean;
    subscriptionOffers: SubscriptionOffer[];
    error: string;
    availableChatTokens: boolean;
    availableVideoTokens: boolean;
    checkingSubscriptionStatus: boolean;
}

interface PropsFromDispatch {
    clearUser: typeof clearUser;
    isSubscriptionActive: typeof isSubscriptionActive;
    getSubscriptionOffers: typeof getSubscriptionOffers;
    getAvailableTokens: typeof getAvailableTokens;
    changeBackLoadingState: typeof changeBackLoadingState;
}

interface State {
    product: any;
    showSubscriptionPopup: boolean;
    activationCode: string;
    verifyActivationCode: boolean | null;
    haveCode: boolean;
    loading: boolean;
    keyboardVisible: boolean;
}

const initialState: State = {
    product: { price: 0, currency: 'KR' },
    showSubscriptionPopup: false,
    activationCode: '',
    verifyActivationCode: null,
    haveCode: true,
    loading: false,
    keyboardVisible: false
};

const defaultProps: Props = {
    componentId: ''
};

class SettingScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    private keyboardDidShowListener?: EmitterSubscription;
    private keyboardDidHideListener?: EmitterSubscription;
    static startSettingScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: SETTING_SCREEN
            }
        });
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        const { isSubscriptionActive, getSubscriptionOffers } = this.props;
        getSubscriptionOffers();
        // isSubscriptionActive();

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            this.setState({ keyboardVisible: true });
            Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null, false, true, { bottom: 0 }) as any);
        });
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
            this.setState({ keyboardVisible: false });
            Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null) as any);
        });
    }

    componentWillUnmount(): void {
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }

    componentDidUpdate(prevProps: PropsFromState): void {
        const {
            user,
            subscriptionOffers,
            componentId,
            isLoginOrSignup,
            subscriptionActive,
            initAvailableToken,
            availableChatTokens,
            availableVideoTokens
        } = this.props;
        const { showSubscriptionPopup, product } = this.state;

        if (
            !user.isMidwife &&
            subscriptionOffers &&
            subscriptionOffers.length > 0 &&
            showSubscriptionPopup &&
            !getProductId(product) &&
            prevProps.subscriptionOffers !== subscriptionOffers
        ) {
            RNIap.fetchProducts({
                skus: [subscriptionOffers[0].id],
                type: 'subs'
            })
                .then((d: any) => {
                    this.setState({
                        product: d?.[0] || initialState.product
                    });
                })
                .catch(console.log);
        }
        if (
            showSubscriptionPopup &&
            isLoginOrSignup &&
            getProductId(product) &&
            initAvailableToken
        ) {
            this.setState({
                showSubscriptionPopup: false
            });
            if (subscriptionActive !== true) {
                // if (availableChatTokens === 0 && availableVideoTokens === 0){
                if (!availableChatTokens  && !availableVideoTokens){
                    Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                        bottomTabs: {
                            currentTabIndex: 2
                        }
                    });
                    SubscriptionNewScreen.startSubscriptionScreen(componentId, user.email, false, undefined, undefined, false, (_subscriptionActive: boolean) => {
                        setTimeout(() => {
                            this.props.changeBackLoadingState(false);
                        }, 1000);
                    });
                }
            }
        }
    }

    checkAllowed() {
        const { subscriptionActive } = this.props;
        this.setState({ showSubscriptionPopup: !subscriptionActive });
        return subscriptionActive;
    }

    render() {
        const { user, componentId, isOnline, checkingSubscriptionStatus } = this.props;
        const { showSubscriptionPopup } = this.state;
        return (
            <SafeAreaView style={styles.container}>
                <Spinner
                    visible={this.state.loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <View style={{ height: 60, width: '100%' }}>
                    <TopBarComponent
                        logo={false}
                        user={user}
                        isOnline={isOnline}
                        onProfilePress={() => {
                            var _isAllowed = this.checkAllowed();
                            if (!_isAllowed) {
                                return;
                            }
                            ProfileScreen.startEditPaymentScreen(
                                componentId
                            );
                        }}
                    />
                </View>
                <KeyboardAwareScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.formContainer}>
                        <View style={styles.versionContainer}>
                            <Text style={styles.versionText}>{`${i18n.t(
                                'Version'
                            )}: `}</Text>
                            <Text
                                style={
                                    styles.versionValue
                                }>{`${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`}</Text>
                        </View>
                        <CardView
                            cardElevation={5}
                            cardMaxElevation={5}
                            cornerRadius={15}
                            style={styles.appIconContainer}>
                            <FastImage
                                source={img}
                                style={styles.appIcon}
                                resizeMode={FastImage.resizeMode.stretch}
                            />
                        </CardView>
                        {!user.isMidwife && this.subscribe()}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={styles.containerCard}
                            onPress={this.handleLogOut}>
                            <CardView
                                cardElevation={1}
                                cardMaxElevation={2}
                                cornerRadius={4}
                                style={styles.commonCard}>
                                <Text style={styles.commonTitleRed}>
                                    {i18n.t('Log out')}
                                </Text>
                            </CardView>
                        </TouchableOpacity>
                        <Text style={styles.contactDetail}>
                            {i18n.t('Are you experiencing technical problems')}
                            {'\n'}
                            {i18n.t('Write to')} teknik@babywise.dk
                        </Text>
                        <TouchableOpacity onPress={this.onTermsPress}>
                            <Text style={styles.termsHere}>
                                {i18n.t('Read your terms here')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAwareScrollView>
                <SubscribeModal
                    myKey={'SettingsSubscribeModal'}
                    isVisible={showSubscriptionPopup}
                    checkingSubscriptionStatus={checkingSubscriptionStatus}
                    onClose={() => {
                        this.setState({
                            showSubscriptionPopup: false
                        });
                        Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                            bottomTabs: {
                                currentTabIndex: 0
                            }
                        });
                    }}
                    onUpgrade={() => {
                        SubscriptionNewScreen.startSubscriptionScreen(
                            componentId,
                            user.email,
                            false,
                            undefined,
                            undefined,
                            false,
                            (_subscriptionActive: boolean) => {
                                setTimeout(() => {
                                    this.props.changeBackLoadingState(false);
                                    this.checkAllowed();
                                }, 1000);
                            }
                        );
                        this.setState({
                            showSubscriptionPopup: false
                        });
                    }}
                />
            </SafeAreaView>
        );
    }
    subscribe = () => {
        const {
            user,
            componentId,
            subscriptionActive,
            subscriptionOffers,
            availableChatTokens,
            availableVideoTokens
        } = this.props;
        const { product } = this.state;
        // const subscriptionOffer = subscriptionOffers.filter((offer) => offer.id === user?.subscription?.last_transaction?.productId)[0];
        const subscriptionOffer = subscriptionOffers.filter((offer) => offer.id === user?.subscription?.subscription_id)[0];
        const isDanish = isDanishNow();
        const isTrial = user.subscription?.is_trial_period;
        let _priceValue = '';
        let _priceCurrency = '';
        if (Platform.OS === 'ios') {
            // v14: `price` is now numeric; `displayPrice` holds the formatted string.
            _priceValue = product.displayPrice || product.price;
            _priceCurrency = product.currency;
        } else {
            // v14: `subscriptionOfferDetails` renamed to `subscriptionOfferDetailsAndroid`.
            const _offers =
                product?.subscriptionOfferDetailsAndroid ||
                product?.subscriptionOfferDetails;
            const _price = _offers?.[0];
            _priceValue = _price?.pricingPhases?.pricingPhaseList[0]?.formattedPrice;
            _priceCurrency = _price?.pricingPhases?.pricingPhaseList[0]?.priceCurrencyCode;
        }
        return (
            <>
                <View style={styles.containerCard}>
                    <CardView
                        cardElevation={1}
                        cardMaxElevation={2}
                        cornerRadius={4}
                        style={[styles.commonCard, styles.subscribeBtn]}>
                        {/* <Text style={styles.availableTokenTxt}>
                            {subscriptionOffer && subscriptionOffer
                                .availableTokens[isDanish ? 'da' : 'en']
                                .replace(
                                    '{chatTokenAmount}',
                                    availableChatTokens.toString()
                                )
                                .replace(
                                    '{videoTokenAmount}',
                                    availableVideoTokens.toString()
                                )}
                        </Text> */}
                        <Text style={styles.redeemBtnTxt}>
                            {i18n.t('Subscription Status')}:{' '}
                            <Text
                                style={{
                                    color: subscriptionActive
                                        ? ACTIVE_TINT
                                        : RED_BUTTON_COLOR
                                }}>
                                {subscriptionActive && !isTrial && subscriptionOffer?.details?.title[!isDanish? 'en': 'da'] + ' '}
                                {i18n.t(
                                    subscriptionActive ? (isTrial === true ? 'Trial period' : 'subscription') : 'Passive'
                                )}
                            </Text>
                        </Text>
                        {/* {subscriptionOffers.length > 0 && (
                            <Text style={styles.subscribeTxt}>
                                {subscriptionOffer && subscriptionOffer
                                    .subscriptionIncludes[isDanish ? 'da' : 'en']
                                    .replace(
                                        '{chatTokenAmount}',
                                        subscriptionOffers[0].chatTokenAmount.toString()
                                    )
                                    .replace(
                                        '{videoTokenAmount}',
                                        subscriptionOffers[0].videoTokenAmount.toString()
                                    )}
                            </Text>
                        )} */}
                        {subscriptionActive ? (
                            <RedButton
                                style={styles.subscribeRedBtn}
                                title={i18n.t('Change subscription')}
                                onPress={() => {
                                    SubscriptionNewScreen.startSubscriptionScreen(componentId, user.email, false, undefined, undefined, false, (_subscriptionActive: boolean) => {
                                        setTimeout(() => {
                                            this.props.changeBackLoadingState(false);
                                        }, 1000);
                                    });
                                }}
                            />
                        ) : (!subscriptionActive && !subscriptionOffer) ? (<View style={styles.noSubscribe} />) : (<View />)}

                        {!subscriptionActive && subscriptionOffer && (
                            <RedButton
                                style={styles.subscribeRedBtn}
                                title={i18n
                                    .t('Start subscription')
                                    .replace(
                                        '{subscriptionPrice}',
                                        _priceValue
                                    )
                                    .replace(
                                        '{subscriptionCurrency}',
                                        _priceCurrency
                                    )}
                                onPress={() => {
                                    SubscriptionNewScreen.startSubscriptionScreen(componentId, user.email, false, undefined, undefined, false, (_subscriptionActive: boolean) => {
                                        setTimeout(() => {
                                            this.props.changeBackLoadingState(false);
                                        }, 1000);
                                    });
                                }}
                            />
                        )}
                    </CardView>
                </View>
                {this.gifCode()}
                {/* {this.redeem()} */}
            </>
        );
    };

    gifCode = () => {
        const { activationCode, verifyActivationCode, haveCode} = this.state;
        return (
            <View style={styles.containerCard}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={2}
                    cornerRadius={4}
                    style={[styles.commonCard, styles.subscribeBtn]}>
                    <Text style={styles.redeemBtnTxt}>
                        {i18n.t('Activation code')}
                    </Text>
                    <View style={styles.activationCodeInputBox}>
                        {haveCode && <CustomInputField
                            style={styles.activationCodeInput}
                            placeholder={i18n.t('Enter activation code')}
                            initialText={activationCode}
                            onChangeText={this.handleActivationCodeText}
                        />}
                        <TouchableOpacity
                            style={[
                                styles.activationCodeBtn,
                                verifyActivationCode === false && { backgroundColor: '#FF7771' }
                            ]}
                            onPress={this.verifyGiftCode}>
                            <Image
                                source={getImgByName(verifyActivationCode === false ? 'x_white' : 'down_arrow_white')}
                                style={styles.activationCodeBtnIcon} />
                        </TouchableOpacity>
                    </View>
                </CardView>
            </View>
        );
    };

    redeem = () => {
        const { componentId } = this.props;
        return (
            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.containerCard}
                onPress={() => {
                    RedeemCodeScreen.startRedeemCodeScreen(componentId);
                }}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={2}
                    cornerRadius={4}
                    style={[styles.commonCard, styles.redeemBtn]}>
                    <Text style={styles.redeemBtnTxt}>
                        {i18n.t('Redeem discount code or gift card')}
                    </Text>
                    <Image
                        style={styles.rightArrow}
                        source={getImgByName('ic_add')}
                    />
                </CardView>
            </TouchableOpacity>
        );
    };

    onTermsPress = () => {
        FirebaseApi.instance.getTermsUrl().then(url => {
            try {
                Linking.openURL(url)
            } catch(e) {
                console.log(e)
            }
        });
    };

    verifyGiftCode = () => {
        const { activationCode, verifyActivationCode } = this.state;
        if (activationCode.trim().length > 0 && verifyActivationCode !== false) {
            this.setState({ loading: true });
            FirebaseApi.instance
                .verifyGiftCode(activationCode)
                .then((d) => {
                    console.log(d);
                    if (!d || !d.data) {
                        this.setState({ loading: false, verifyActivationCode: false });
                        setTimeout(() => Alert.alert('Error', i18n.t('Activation code is invalid'), [
                            {
                                text: i18n.t('OK'),
                                onPress: () => { }
                            }
                        ]), 1000);
                    } else {
                        this.setState({ verifyActivationCode: true });
                        FirebaseApi.instance
                            .useGiftCode(activationCode)
                            .then((d) => {
                                if (d && d.data) {
                                    console.log("RedeemGiftCode - Success");
                                    this.setState({
                                        loading:false, verifyActivationCode: null, activationCode: '', haveCode: false
                                    },
                                        () => this.setState({ haveCode: true })
                                    );
                                    const { isSubscriptionActive, getSubscriptionOffers, getAvailableTokens } = this.props;
                                    getSubscriptionOffers();
                                    isSubscriptionActive();
                                    getAvailableTokens()
                                    setTimeout(() => Alert.alert('Success', i18n.t('Activation code applied successfully'), [
                                        {
                                            text: i18n.t('OK'),
                                            onPress: () => { }
                                        }
                                    ]), 1000);
                                } else {
                                    this.setState({ loading: false, verifyActivationCode: false });
                                    setTimeout(() => Alert.alert('Error', i18n.t('Activation code is invalid'), [
                                        {
                                            text: i18n.t('OK'),
                                            onPress: () => { }
                                        }
                                    ]), 1000);
                                }
                            })
                            .catch((e) => {
                                // eslint-disable-next-line no-restricted-syntax
                                console.log(e);
                                this.setState({ loading: false, verifyActivationCode: false });
                                setTimeout(() => Alert.alert('Error', i18n.t('Activation code is invalid'), [
                                    {
                                        text: i18n.t('OK'),
                                        onPress: () => { }
                                    }
                                ]), 1000);
                            });
                    }
                })
                .catch((e) => {
                    console.log(e);
                    this.setState({ loading: false, verifyActivationCode: false });
                    setTimeout(() => Alert.alert('Error', i18n.t('Activation code is invalid'), [
                        {
                            text: i18n.t('OK'),
                            onPress: () => { }
                        }
                    ]), 1000);
                });
        } else {
            this.setState({
                loading: false, verifyActivationCode: null, activationCode: '', haveCode: false
            },
                () => this.setState({ haveCode: true })
            );
        }
    };

    handleActivationCodeText = (activationCode: string) => {
        this.setState({
            activationCode,
            verifyActivationCode: null
        });
    };

    handleLogOut = () => {
        showLogoutDialog(() => {
            firebase
                .auth()
                .signOut()
                .then(() => {
                    // @ts-ignore
                    LaunchScreen.startLaunchScreen();
                    setTimeout(() => {
                        this.props.clearUser();
                    }, 200);
                });
        });
    };
}
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        loading: appState.userStore.loading,
        // subscriptionActive: appState.userStore.subscriptionActive,
        subscriptionActive: appState.userStore.user.subscription?.active,
        subscriptionOffers: appState.userStore.subscriptionOffers || [],
        error: appState.userStore.error || '',
        isLoginOrSignup: appState.userStore.isLoginOrSignup || false,
        initAvailableToken: appState.userStore.initAvailableToken,
        // availableChatTokens: (appState.userStore.chatTokens || []).length,
        // availableVideoTokens:(appState.userStore.videoTokens || []).length,
        availableChatTokens: appState.userStore.user.subscription?.active,
        availableVideoTokens: appState.userStore.user.subscription?.active,
        isOnline: appState.userStore.isOnline || false,
        checkingSubscriptionStatus:
            appState.userStore.checkingSubscriptionStatus
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    clearUser,
    isSubscriptionActive,
    getSubscriptionOffers,
    getAvailableTokens,
    changeBackLoadingState
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(SettingScreen);
