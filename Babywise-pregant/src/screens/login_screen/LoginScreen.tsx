import React from 'react';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import {
    View,
    SafeAreaView,
    Text,
    Image,
    TouchableOpacity
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/src/interfaces/Options';
import { getAuthOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { PRIMARY_COLOR } from '../../appConstants';
import getImgByName from '../../assets/imgs/getImgByName';
import RegisterScreen from '../register_screen/RegisterScreen';
import { Navigation } from 'react-native-navigation';
import { LOGIN_SCREEN } from '../registerScreens';
import firebase from '@react-native-firebase/app';
import dynamicLinks from '@react-native-firebase/dynamic-links';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import i18n from '../../assets/localization/i18n';
import { EventSubscription } from 'react-native-navigation/lib/src/interfaces/EventSubscription';
import FirebaseLinksModal from '../../components/modal/FirebaseLinksModal';
import ResetPasswordScreen from '../reset_password_screen/ResetPasswordScreen';
import CustomInputField from '../../components/CustomInputField';
import NavBarBack from '../../components/common/nav_bar_back/NavBarBack';
import { RedButton } from '../../components/buttons/RedButton';
import { startCallListener } from '../../network/CallService';
import { AppState } from '../../store/rootReducer';
import {
    getUser,
    updateUser,
    getSandboxEmails,
    checkSubscriptionStatus
} from '../../store/user/actions';
import { connect } from 'react-redux';
import { UserInterface } from '../../network/data/UserInterface';
import FirebaseApi from '../../network/FirebaseApi';
import AppsFlyerUtils from '../../utils/AppsFlyerUtils';
interface Props {
    componentId: string;
}

export interface PropsFromDispatch {
    updateUser: typeof updateUser;
    getSandboxEmails: typeof getSandboxEmails;
    getUser: typeof getUser;
    checkSubscriptionStatus: typeof checkSubscriptionStatus;
}

export interface PropsFromState {
    user: UserInterface;
    loading: boolean;
}

export type AllProps = Props & PropsFromDispatch & PropsFromState;

interface State {
    email: string;
    password: string;
    error: string | null;
    loading: boolean;
    emailLink?: string;
}

const initialState: State = {
    email: '',
    password: '',
    error: null,
    loading: false
};

const defaultProps: Props = {
    componentId: ''
};

const logoSrc = getImgByName('logo_no_bg');
const bgsrc = getImgByName('background_image');
class LoginScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    // @ts-ignore
    navigationEventListener: EventSubscription;

    static startLoginScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: LOGIN_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getAuthOptions(null, { bottom: 0 });
    }

    componentDidMount() {
        dynamicLinks().onLink((link: any) => {
            this.setState({
                emailLink: (link || { url: undefined }).url
            });
        });
        this.navigationEventListener = Navigation.events().bindComponent(this);
    }

    componentWillUnmount() {
        if (this.navigationEventListener) {
            this.navigationEventListener.remove();
        }
    }

    componentDidAppear() {
        dynamicLinks()
            .getInitialLink()
            .then((link: any) => {
                this.setState({
                    emailLink: (link || { url: undefined }).url
                });
            });
    }

    render() {
        const { loading, emailLink, email, password } = this.state;
        return (
            <>
                <Image source={bgsrc} style={styles.bgContainer} />
                <KeyboardAwareScrollView style={styles.container} key={'login'}>
                    <FirebaseLinksModal
                        emailLink={emailLink}
                        onDoneListener={this.onDoneLinkListener}
                    />
                    <Spinner
                        visible={loading}
                        color={PRIMARY_COLOR}
                        animation={'fade'}
                    />
                    <View style={{ height: 60 }}>
                        <NavBarBack onPress={this.onBackPressed} />
                    </View>
                    <SafeAreaView>
                        <View style={styles.logoContainer}>
                            <Image
                                source={logoSrc}
                                style={styles.logoImage}
                                resizeMode={'stretch'}
                            />
                            <Text style={styles.logoText}>
                                {i18n.t('Log in')}
                            </Text>
                        </View>
                        <View style={styles.formContainer}>
                            <View>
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
                                    initialText={password}
                                    placeholder={i18n.t('Password')}
                                    onChangeText={this.handlePasswordText}
                                />

                                <TouchableOpacity
                                    style={styles.forgotBtn}
                                    onPress={() => {
                                        ResetPasswordScreen.startResetPasswordScreen(
                                            this.props.componentId
                                        );
                                    }}>
                                    <Text style={styles.forgotBtnText}>
                                        {i18n.t('Forgot password?')}
                                    </Text>
                                </TouchableOpacity>

                                <RedButton
                                    title={i18n.t('Log in')}
                                    onPress={this.handleLogInScreen}
                                />

                                <View style={styles.createAccountContainer}>
                                    <Text style={styles.createAccountText1}>
                                        {i18n.t('Not registered yet')}
                                    </Text>
                                    <TouchableOpacity
                                        onPress={this.handleRegisterPress}>
                                        <Text
                                            style={styles.createAccountTextBtn}>
                                            {i18n.t('Create account')}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </SafeAreaView>
                </KeyboardAwareScrollView>
            </>
        );
    }

    handleEmailText = (email: string) => {
        this.setState({
            email: email
        });
    };

    handlePasswordText = (password: string) => {
        this.setState({
            password: password
        });
    };

    handleRegisterPress = () => {
        RegisterScreen.startRegisterScreen(this.props.componentId);
    };

    startLoading = () => {
        this.setState({
            loading: true,
            error: null
        });
    };

    onDoneLinkListener = () => {
        this.setState({ emailLink: undefined }, () => {
            if (firebase.auth().currentUser !== null) {
                // @ts-ignore
                firebase
                    .auth()
                    .currentUser.reload()
                    .then(() => {
                        if (FirebaseApi.instance.isEmailVarified()) {
                            this.successLogin();
                        }
                    });
            }
        });
    };

    successLogin = () => {
        this.props.checkSubscriptionStatus(true);
        this.props.getSandboxEmails();
        this.props.getUser(true);
        this.props.updateUser({}); //  UPDATE USER FIREBASE TOKEN FOR RECEIVE PUSH NOTIFICATIONS
        startCallListener();
        AppsFlyerUtils.trackLogin(
            firebase.auth().currentUser?.uid || '',
            this.state.email
        );
    };

    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.pop(componentId).catch();
    };

    handleLogInScreen = () => {
        const { email, password } = this.state;
        if (email === null || email === '') {
            this.setState({ error: i18n.t('Email field should not be empty') });
            return;
        } else if (password === null || password === '') {
            this.setState({
                error: i18n.t('Password field should not be empty')
            });
            return;
        }

        this.startLoading();
        firebase
            .auth()
            .signInWithEmailAndPassword(email, password)
            .then(() => {
                this.setState(
                    {
                        loading: false
                    },
                    () => {
                        // if (response.user.emailVerified) {
                        this.successLogin();
                        // } else {
                        //     this.setState({
                        //         error: i18n.t(
                        //             'Click on the link in the email to confirm your account'
                        //         )
                        //     });
                        // }
                    }
                );
            })
            .catch((response: Error) => {
                this.setState({
                    error: response.message,
                    loading: false
                });
            });
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        loading: appState.userStore.loading
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUser: updateUser,
    getSandboxEmails: getSandboxEmails,
    getUser: getUser,
    checkSubscriptionStatus: checkSubscriptionStatus
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(LoginScreen);
