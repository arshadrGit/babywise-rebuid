import React from 'react';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import {
    View,
    SafeAreaView,
    Text,
    Image,
    TouchableOpacity,
    Linking,
    Alert,
    Platform
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/src/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { MAIN_COLOR, PAY_MODE, PRIMARY_COLOR } from '../../appConstants';
import getImgByName from '../../assets/imgs/getImgByName';
import { Navigation } from 'react-native-navigation';
import { REGISTER_SCREEN } from '../registerScreens';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
// import EmailSendScreen, {
//     LinkType
// } from '../email_send_screen/EmailSendScreen';
import i18n from '../../assets/localization/i18n';
import FirebaseApi from '../../network/FirebaseApi';
import { RedButton } from '../../components/buttons/RedButton';
import CustomInputField from '../../components/CustomInputField';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
// @ts-ignore
import CheckBox from 'react-native-check-box';
import firebase from '@react-native-firebase/app';
import { connect } from 'react-redux';
import { UserInterface } from '../../network/data/UserInterface';
import {
    updateUser,
    getUser,
    updateSubscriptionData,
    useGiftCode,
    clearGiftCode,
    getSandboxEmails,
    changeBackLoadingState
} from '../../store/user/actions';
import { AppState } from '../../store/rootReducer';
import { startCallListener } from '../../network/CallService';
import { TopBarComponent } from '../../components/TopBarComponent';
import { SubscriptionOffer } from '../../network/data/SubscriptionOffer';
import * as RNIap from 'react-native-iap';
import {
    buildSubscriptionRequest,
    firstPurchase,
    getCurrency,
    getDisplayPrice,
    getOfferToken,
    getProductId,
    getTransactionReceipt
} from '../../utils/IapCompat';
import { isDanishNow } from '../../utils/Utils';
import {
    AppPlatform,
    SubscriptionTransaction
} from '../../network/data/SubscriptionTransaction';
import AsyncStorage from '@react-native-community/async-storage';
import { cancelledPurchaseError } from '../../utils/AlertUtils';
import AppsFlyerUtils from '../../utils/AppsFlyerUtils';

/// SETUP SCREEN ///
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
}

export interface PropsFromDispatch {
    updateUser: typeof updateUser;
    getUser: typeof getUser;
    useGiftCode: typeof useGiftCode;
    clearGiftCode: typeof clearGiftCode;
    getSandboxEmails: typeof getSandboxEmails;
    updateSubscriptionData: typeof updateSubscriptionData;
    changeBackLoadingState: typeof changeBackLoadingState;
}

export interface PropsFromState {
    user: UserInterface;
    sandboxEmails: string[];
    subscriptionOffers: SubscriptionOffer[];
    loading: boolean;
}

interface State {
    email: string;
    password: string;
    rePassword: string;
    activationCode: string;
    verifyActivationCode: boolean | null;
    haveCode: boolean;
    error: string;
    terms: boolean;
    loading: boolean;
    product: any;
}

const initialState: State = {
    email: '',
    password: '',
    rePassword: '',
    // email: 'chintan@erothin.com',
    // password: 'Apios1',
    // rePassword: 'Apios1',
    activationCode: '',
    haveCode: false,
    verifyActivationCode: null,
    error: '',
    terms: false,
    loading: false,
    product: { price: 0, currency: 'KR' }
};

const defaultProps: Props = {
    componentId: ''
};
/// ------ ------ ///

const bgsrc = getImgByName('background_image');

class RegisterScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    purchaseUpdateSubscription: any;
    purchaseErrorSubscription: any;
    static startRegisterScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: REGISTER_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null, undefined, undefined, { bottom: 0 });
    }

    componentDidMount() {
        const { subscriptionOffers } = this.props;
        const { product } = this.state;
        this.purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
            (purchase: RNIap.Purchase) => {
                console.log('purchase', JSON.stringify(purchase));
            }
        );
        // v14: requestPurchase() resolves instead of rejecting on failure, so
        // cancellations arrive here rather than in the catch below. Without
        // this the signup spinner stayed on forever after a cancelled sheet.
        this.purchaseErrorSubscription = RNIap.purchaseErrorListener(
            (error: RNIap.PurchaseError) => {
                // eslint-disable-next-line no-restricted-syntax
                console.log('purchaseError', JSON.stringify(error));
                this.setState({ loading: false });
                this.deleteUser();
                if (RNIap.isUserCancelledError(error)) {
                    // Deliberate dismissal - just stop the spinner.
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
                                onPress: () => {}
                            }
                        ]
                    );
                }, 250);
            }
        );
        console.log(subscriptionOffers);

        if ( subscriptionOffers && subscriptionOffers.length > 0 && !getProductId(product) ) {
            // RNIap.initConnection().then((d) => {
                RNIap.fetchProducts({skus: [subscriptionOffers[0].id], type: 'subs'})
                    .then((d: any) => {
                        this.setState({
                            product: d?.[0] || initialState.product
                        });
                    })
                    .catch((e) => console.log("Error :", e));
            // })
            // .catch((e) => console.log("Error : 111", e));
        }
    }
    componentWillUnmount() {
        if (this.purchaseUpdateSubscription) {
            this.purchaseUpdateSubscription.remove();
            this.purchaseUpdateSubscription = null;
        }
        if (this.purchaseErrorSubscription) {
            this.purchaseErrorSubscription.remove();
            this.purchaseErrorSubscription = null;
        }
    }

    componentDidUpdate(prevProps: PropsFromState) {
        const { subscriptionOffers } = this.props;
        const { product } = this.state;
        if (
            subscriptionOffers &&
            subscriptionOffers.length > 0 &&
            !getProductId(product) &&
            prevProps.subscriptionOffers !== subscriptionOffers
        ) {
            RNIap.fetchProducts({skus: [subscriptionOffers[0].id], type: 'subs'})
                .then((d: any) => {
                    this.setState({
                        product: d?.[0] || initialState.product
                    });
                })
                .catch(console.log);
        }
    }

    render() {
        const {
            loading,
            email,
            password,
            rePassword,
            activationCode,
            terms,
            product,
            haveCode,
            verifyActivationCode
        } = this.state;
        const { subscriptionOffers, clearGiftCode } = this.props;
        const isDanish = isDanishNow();
        const subscriptionOffer = subscriptionOffers[0] || {};
        return (
            <>
                <Image source={bgsrc} style={styles.bgContainer} />
                <KeyboardAwareScrollView style={styles.container}>
                    <SafeAreaView>
                        <Spinner
                            visible={loading}
                            color={PRIMARY_COLOR}
                            animation={'fade'}
                        />
                        <View style={{ height: 60 }}>
                            <TopBarComponent onPress={this.onBackPressed} />
                        </View>
                        <View style={styles.formContainer}>
                            <>
                                <View style={styles.logoContainer}>
                                    <Text style={styles.logoText}>
                                        {i18n.t('BabyWise')}
                                    </Text>
                                    <Text style={styles.descriptionText}>
                                        {subscriptionOffer.signup?.description[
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
                                </View>
                                <View style={styles.errorContainer}>
                                    <Text style={styles.error}>
                                        {this.state.error}
                                    </Text>
                                </View>
                                {/*//EMAIL*/}
                                <Text style={styles.inputTitle}>
                                    {i18n.t('E-mail')}
                                </Text>
                                <CustomInputField
                                    keyboardType={'email-address'}
                                    placeholder={i18n.t('E-mail')}
                                    autoCapitalize={'none'}
                                    initialText={email}
                                    onChangeText={this.handleEmailText}
                                />
                                {/*//PASSWORD*/}
                                <Text style={styles.inputTitle}>
                                    {i18n.t('Password')}
                                </Text>
                                <CustomInputField
                                    secureTextEntry
                                    placeholder={i18n.t('Password')}
                                    initialText={password}
                                    onChangeText={this.handlePasswordText}
                                />
                                {/*//REPEAT PASSWORD*/}
                                <Text style={styles.inputTitle}>
                                    {i18n.t('Repeat password')}
                                </Text>
                                <CustomInputField
                                    secureTextEntry
                                    placeholder={i18n.t('Repeat password')}
                                    initialText={rePassword}
                                    onChangeText={this.handleRePasswordText}
                                />
                                {verifyActivationCode === true && (
                                    <View style={[styles.activationCodeBox, styles.verifyActivationCodeBox]}>
                                        <Text style={styles.activationCodeTitle}>{i18n.t('Activation code approved')}</Text>
                                        <Image
                                            source={getImgByName('check_white')}
                                            style={{
                                                width: 20,
                                                height: 20,
                                                left: 5
                                            }} />
                                    </View>
                                )}
                                {verifyActivationCode !== true && (
                                <>
                                    <TouchableOpacity 
                                        activeOpacity={0.85} 
                                        style={styles.activationCodeBox} 
                                        onPress={() => this.setState({ haveCode: !haveCode, activationCode: '' }, clearGiftCode)}>
                                        <Text style={styles.activationCodeTitle}>{i18n.t('I have an activation code')}</Text>
                                        <Image 
                                            source={getImgByName('down_arrow_white')} 
                                            style={[
                                                !haveCode && { left: 5 } , 
                                                !haveCode && styles.activationCodeBtnIcon , 
                                                styles.activationCodeIcon
                                            ]} />
                                    </TouchableOpacity>
                                    {haveCode && (
                                        <View style={styles.activationCodeInputBox}>
                                            <CustomInputField
                                                style={styles.activationCodeInput}
                                                placeholder={i18n.t('Enter activation code')}
                                                initialText={activationCode}
                                                onChangeText={this.handleActivationCodeText}
                                            />
                                            <TouchableOpacity 
                                                style={[
                                                    styles.activationCodeBtn, 
                                                    verifyActivationCode === false && { backgroundColor: '#FF7771'}
                                                ]} 
                                                    onPress={this.verifyGiftCode}>
                                                    <Image source={getImgByName(verifyActivationCode === false ? 'x_white': 'down_arrow_white')} style={styles.activationCodeBtnIcon} />
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </>
                                )}
                                <View style={styles.termsView}>
                                    <CheckBox
                                        checkBoxColor={MAIN_COLOR}
                                        isChecked={terms}
                                        style={{
                                            width: 24,
                                            height: 24
                                        }}
                                        onClick={() => {
                                            this.setState({
                                                terms: !terms
                                            });
                                        }}
                                    />
                                    <View
                                        style={{
                                            marginLeft: 20
                                        }}>
                                        <Text style={styles.signInText1}>
                                            {i18n.t(
                                                'By signing up I agree with'
                                            )}
                                        </Text>
                                        <TouchableOpacity
                                            onPress={this.onTermsPress}>
                                            <Text
                                                style={[
                                                    styles.signInText1,
                                                    {
                                                        textDecorationLine:
                                                            'underline'
                                                    }
                                                ]}>
                                                {i18n.t('TermsConditions')}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                {verifyActivationCode !== true && <Text style={styles.aboveSubscriptionBtnTxt}>
                                    {subscriptionOffer.signup?.aboveSubscriptionBtnTxt[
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
                                </Text>}
                                {verifyActivationCode === true && <Text style={styles.aboveSubscriptionBtnTxt}>
                                    {i18n.t('Clicking below activates your gift card period')}
                                </Text>}
                                <RedButton
                                    title={verifyActivationCode === true ? [
                                        <Text style={styles.subscriptionBtnTxt}>
                                            {i18n.t('Activate gift cards now')}
                                        </Text>
                                    ] :[
                                         <Text style={styles.subscriptionBtnTxt}>
                                            {i18n.t('Try BabyWise today')}
                                        </Text>,
                                        // <Text style={styles.subscriptionBtnTxt}>
                                        //     {subscriptionOffer.signup?.subscriptionBtnTxt[
                                        //         isDanish ? 'da' : 'en'
                                        //     ]
                                        //         .replace(
                                        //             '{chatTokenAmount}',
                                        //             subscriptionOffer.chatTokenAmount.toString()
                                        //         )
                                        //         .replace(
                                        //             '{videoTokenAmount}',
                                        //             subscriptionOffer.videoTokenAmount.toString()
                                        //         )
                                        //         .replace(
                                        //             '{subscriptionPrice}',
                                        //             product.price
                                        //         )
                                        //         .replace(
                                        //             '{subscriptionCurrency}',
                                        //             product.currency
                                        //         )}
                                        // </Text>,
                                        // <Text
                                        //     style={
                                        //         styles.subscriptionBtnSmallTxt
                                        //     }>
                                        //     {'\n' +
                                        //         subscriptionOffer.signup?.subscriptionBtnSmallTxt[
                                        //             isDanish ? 'da' : 'en'
                                        //         ]
                                        //             .replace(
                                        //                 '{chatTokenAmount}',
                                        //                 subscriptionOffer.chatTokenAmount.toString()
                                        //             )
                                        //             .replace(
                                        //                 '{videoTokenAmount}',
                                        //                 subscriptionOffer.videoTokenAmount.toString()
                                        //             )
                                        //             .replace(
                                        //                 '{subscriptionPrice}',
                                        //                 product.price
                                        //             )
                                        //             .replace(
                                        //                 '{subscriptionCurrency}',
                                        //                 product.currency
                                        //             )}
                                        // </Text>
                                    ]}
                                    isEnable={terms}
                                    onPress={this.handleCreatePress}
                                />
                                <View style={styles.signInContainer}>
                                    <Text style={styles.signInText1}>
                                        {i18n.t('Already have an account')}
                                    </Text>
                                    <TouchableOpacity
                                        onPress={this.handleSignInPress}>
                                        <Text style={styles.signInTextBtn}>
                                            {i18n.t('Sign in')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        </View>
                    </SafeAreaView>
                </KeyboardAwareScrollView>
            </>
        );
    }

    onTermsPress = () => {
        FirebaseApi.instance.getTermsUrl().then(url => Linking.openURL(url));
    };

    verifyGiftCode = () => {
        const { activationCode, verifyActivationCode } = this.state;
        if (activationCode.trim().length > 0 && verifyActivationCode !== false){
            this.setState({ loading: true });
            FirebaseApi.instance
                .verifyGiftCode(activationCode)
                .then((d) => { 
                    console.log(d);
                    this.setState({ loading: false, verifyActivationCode: d && d.data !== false});
                    if (!d || !d.data) {
                        setTimeout(()=>Alert.alert('Error', i18n.t('Activation code is invalid'), [
                            {
                                text: i18n.t('OK'),
                                onPress: () => { }
                            }
                        ]), 1000);
                    }
                })
                .catch((e) => {
                    console.log(e);
                    this.setState({ loading: false, verifyActivationCode: false });
                    setTimeout(() =>Alert.alert('Error', i18n.t('Activation code is invalid'), [
                        {
                            text: i18n.t('OK'),
                            onPress: () => { }
                        }
                    ]), 1000);
                });
        } else {
            this.setState({ 
                verifyActivationCode: null, activationCode: '', haveCode: false }, 
                () => this.setState({ haveCode: true})
            );
        }
    };

    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.pop(componentId).catch();
    };

    handleEmailText = (email: string) => {
        this.setState({
            email
        });
    };
    handlePasswordText = (password: string) => {
        this.setState({
            password
        });
    };
    handleRePasswordText = (rePassword: string) => {
        this.setState({
            rePassword
        });
    };
    handleActivationCodeText = (activationCode: string) => {
        this.setState({
            activationCode,
            verifyActivationCode: null
        });
    };

    handleSignInPress = () => {
        Navigation.popToRoot(this.props.componentId).catch();
    };

    startLoading = () => {
        this.setState({
            loading: true,
            error: ''
        });
    };

    requestSubscription = async (sku: string, cb: any) => {
        try {
            const { updateSubscriptionData, sandboxEmails } = this.props;
            const { email } = this.state;
            // const init = await RNIap.initConnection();
            // // eslint-disable-next-line no-restricted-syntax
            // console.log(init);
            const { product } = this.state;
            var _offerToken = getOfferToken(product);
            let res: any = await RNIap.requestPurchase(
                buildSubscriptionRequest({ sku, offerToken: _offerToken })
            );
            res = firstPurchase(res);
            // // eslint-disable-next-line no-restricted-syntax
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
                setTimeout(() => {
                    const data: SubscriptionTransaction = {
                        transactionId: res.transactionId,
                        transactionDate: res.transactionDate,
                        transactionReceipt: _receipt,
                        productId: res.productId,
                        sandbox: PAY_MODE === 'SANDBOX' ? true : sandboxEmails.includes(email.toLowerCase()),
                        platform:
                            Platform.OS === 'ios'
                                ? AppPlatform.Apple
                                : AppPlatform.Google
                    };
                    // eslint-disable-next-line no-restricted-syntax
                    // console.log(JSON.stringify(data));
                    updateSubscriptionData(data, ()=>{
                        if (cb) cb(null);
                        this.successLogin();
                        AsyncStorage.setItem('@isSubscribeActive', 'true');
                        this.setState({ loading: false });
                    }, (message: string) => {
                        this.deleteUser();
                        setTimeout(
                            () =>
                                Alert.alert('Error', message, [
                                    {
                                        text: i18n.t('OK'),
                                        onPress: () => {}
                                    }
                                ]),
                            250
                        );
                    });
                }, 250);
            }
        } catch (error: any) {
            console.log(error);
            this.deleteUser();
            setTimeout(() => {
                const isCancel = error?.message?.includes(
                    'SKErrorDomain error 2'
                );
                Alert.alert(
                    'Error',
                    isCancel ? cancelledPurchaseError : error?.message,
                    [
                        {
                            text: i18n.t('OK'),
                            onPress: () => {}
                        }
                    ]
                );
            }, 250);
            // eslint-disable-next-line no-restricted-syntax
            console.log(error);
            if (cb) cb(error);
        }
    };

    doSubscription = (offerId: string, cb: any) => {
        try {
            this.setState({ loading: true });
            console.log(offerId);
            if (!offerId) {
                throw 'Something went wrong!!';
            }
            RNIap.fetchProducts({skus: [offerId], type: 'subs'})
                .then((products: any) => {
                    // eslint-disable-next-line no-restricted-syntax
                    console.log(JSON.stringify(products));
                    const productId: string = getProductId(products?.[0]);
                    if (Platform.OS === 'ios') {
                        RNIap.clearTransactionIOS()
                        .then(async () => {
                            // eslint-disable-next-line no-restricted-syntax
                            console.log('clearTransactionIOS');
                            this.requestSubscription(productId, cb);
                        })
                        .catch(async e => {
                            // eslint-disable-next-line no-restricted-syntax
                            console.log(e);
                            this.requestSubscription(productId, cb);
                        });
                    } else {
                        this.requestSubscription(productId, cb);
                    }
                })
                .catch(e => {
                    this.deleteUser();
                    // eslint-disable-next-line no-restricted-syntax
                    console.log(e);
                    Alert.alert('Error', 'Something went wrong!!', [
                        {
                            text: i18n.t('OK'),
                            onPress: () => { }
                        }
                    ])
                    if (cb) cb(e);
                });
        } catch (error) {
            // eslint-disable-next-line no-restricted-syntax
            console.log(error);
            this.deleteUser();
            Alert.alert('Error', 'Something went wrong!!', [
                {
                    text: i18n.t('OK'),
                    onPress: () => { }
                }
            ])
            if (cb) cb(error);
        }
    };
    doRedeemGiftCode = () => {
        const { verifyActivationCode, activationCode } = this.state;
        try {
            this.setState({ loading: true });
            if (verifyActivationCode !== true) {
                throw 'Something went wrong!!';
            }
            FirebaseApi.instance
                .useGiftCode(activationCode)
                .then((d) =>{
                    console.log(d);
                    if(d && d.data){
                        console.log("RedeemGiftCode - Success");

                        this.successLogin();
                        this.setState({ loading: false });
                    }else{
                        this.deleteUser();
                    }
                })
                .catch((e) =>{ 
                    // eslint-disable-next-line no-restricted-syntax
                    console.log(e);
                    this.deleteUser()
                });
        } catch (error) {
            // eslint-disable-next-line no-restricted-syntax
            console.log(error);
            this.deleteUser();
        }
    };

    deleteUser = () => {
        FirebaseApi.instance.deleteUser();
        this.setState({
            loading: false
        });
    };

    handleCreatePress = () => {
        const { email, password, rePassword, verifyActivationCode } = this.state;
        if (email === null || email === '') {
            this.setState({ error: i18n.t('Email field should not be empty') });
            return;
        } else if (password === null || password === '') {
            this.setState({
                error: i18n.t('Password field should not be empty')
            });
            return;
        } else if (rePassword === null || rePassword === '') {
            this.setState({
                error: i18n.t('Repeat password field should not be empty')
            });
            return;
        } else if (password !== rePassword) {
            this.setState({
                error: i18n.t('Passwords field should be the same')
            });
            return;
        }

        this.startLoading();
        FirebaseApi.instance
            .createUser(email, password)
            .then(() => {
                setTimeout(
                    () =>
                        firebase
                            .auth()
                            .signInWithEmailAndPassword(email, password)
                            .then(() => {
                                if (verifyActivationCode === true){
                                    this.doRedeemGiftCode();
                                } else {
                                    // @ts-ignore
                                    SubscriptionNewScreen.startSubscriptionScreen(this.props.componentId, email, false, this.deleteUser, this.successLogin, false, (_subscriptionActive: boolean) => {
                                        setTimeout(() => {
                                            this.props.changeBackLoadingState(false);
                                            AppsFlyerUtils.trackRegister(
                                                firebase.auth().currentUser?.uid,
                                                this.state.email
                                            );
                                        }, 1000);
                                    });
                                    // this.doSubscription();
                                    this.setState({
                                        loading: false
                                    });
                                }
                                
                            })
                            .catch((response: Error) => {
                                this.setState({
                                    error: response.message,
                                    loading: false
                                });
                            }),
                    250
                );
                // EmailSendScreen.startEmailSendScreen(this.props.componentId, LinkType.EmailVerify)
            })
            .catch(response => {
                this.setState({
                    error: response.message,
                    loading: false
                });
            });
    };

    successLogin = () => {
        this.props.getSandboxEmails();
        this.props.getUser(true);
        this.props.updateUser({}); //  UPDATE USER FIREBASE TOKEN FOR RECEIVE PUSH NOTIFICATIONS
        startCallListener();
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        sandboxEmails: appState.userStore.sandboxEmails,
        subscriptionOffers: appState.userStore.subscriptionOffers || [],
        loading: appState.userStore.loading
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUser: updateUser,
    getUser: getUser,
    useGiftCode: useGiftCode,
    clearGiftCode: clearGiftCode,
    getSandboxEmails: getSandboxEmails,
    updateSubscriptionData: updateSubscriptionData,
    changeBackLoadingState: changeBackLoadingState,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(RegisterScreen);
