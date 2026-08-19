import React, { ReactElement } from 'react';
import { Image, SafeAreaView, Text, View } from 'react-native';
// import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import styles from './styles';
import getImgByName from '../../assets/imgs/getImgByName';
import DeviceInfo from 'react-native-device-info';
import i18n from '../../assets/localization/i18n';
import firebase from '@react-native-firebase/app';
import messaging from '@react-native-firebase/messaging';
import LaunchScreen from '../launch_screen/LaunchScreen';
import { CONSULTATIONS_SCREEN, startBottomRoot } from '../registerScreens';
// import {getAuthOptions} from '../../utils/NavigationUtils'
import { connect } from 'react-redux';
import { AppState } from '../../store/rootReducer';
import {
    getUser,
    updateUser,
    isSubscriptionActive,
    getSandboxEmails,
    changeSubscriptionStatus,
    checkSubscriptionStatus
} from '../../store/user/actions';
import { startCallListener } from '../../network/CallService';
import { UserInterface } from '../../network/data/UserInterface';
import { Options } from 'react-native-navigation';
import { getAuthOptions } from '../../utils/NavigationUtils';
import FirebaseApi from '../../network/FirebaseApi';
import AsyncStorage from '@react-native-community/async-storage';

const SPLASH_DURATION: number = 3000;

export interface Props {
    componentId?: string;
}

export interface PropsFromDispatch {
    updateUser: typeof updateUser;
    getUser: typeof getUser;
    isSubscriptionActive: typeof isSubscriptionActive;
    changeSubscriptionStatus: typeof changeSubscriptionStatus;
    checkSubscriptionStatus: typeof checkSubscriptionStatus;
    getSandboxEmails: typeof getSandboxEmails;
}

export interface PropsFromState {
    user: UserInterface;
    loading: boolean;
    error: string;
}

export type AllProps = Props & PropsFromDispatch & PropsFromState;

interface State {}

const initialState: State = {};
const defaultProps: Props = {};

class SplashScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    timerHandle?: any;

    static options(): Options {
        return getAuthOptions();
    }

    componentDidMount() {
        this.props.getSandboxEmails();
        FirebaseApi.instance.checkUpdate().then(() => {
            const currentUser = firebase.auth().currentUser;
            if (currentUser === null) {
                this.setTimer();
            } else {
                const getAsyncValues = async () => {
                    const _asyncSub = await AsyncStorage.getItem(
                        '@isSubscribeActive'
                    );
                    if (_asyncSub === null || _asyncSub === 'false') {
                        // if (_asyncSub === null) {
                        //     this.props.checkSubscriptionStatus(true);
                        // }
                        this.props.changeSubscriptionStatus(false);
                    } else {
                        this.props.changeSubscriptionStatus(true);
                    }
                };
                getAsyncValues();
                this.props.getUser();
                this.props.updateUser({}); //  UPDATE USER FIREBASE TOKEN FOR RECEIVE PUSH NOTIFICATIONS
                startCallListener();
            }

            firebase.remoteConfig().setConfigSettings({
                isDeveloperModeEnabled: true
            });
            firebase.remoteConfig().setDefaults({
                charge_amount: 2000,
                terms_url: 'http://www.babywise.dk/vilkaar-og-betingelser/'
            });
            firebase
                .remoteConfig()
                .fetch(1)
                .then(() => {
                    firebase.remoteConfig().activate();
                });
        });

        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log(
                'Notification caused app to open from background state:',
                remoteMessage.notification
            );
            // navigation.navigate(remoteMessage.data.type);
        });

        // Check whether an initial notification is available
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log(
                        'Notification caused app to open from quit state:',
                        remoteMessage.notification
                    );
                    // setInitialRoute(remoteMessage.data.type); // e.g. "Settings"
                }
                // setLoading(false);
            });
    }

    componentWillUnmount() {
        this.clearTimer();
    }

    componentDidUpdate(): void {
        const { user } = this.props;
        if (user.id) {
            startBottomRoot(CONSULTATIONS_SCREEN, 0);
            // startBottomRoot(CONSULTATIONS_SCREEN);
            // user.isMidwife ? startBottomRoot() : startBottomRoot(CONSULTATIONS_SCREEN)
        }
    }

    setTimer = () => {
        this.timerHandle = setTimeout(() => {
            // @ts-ignore
            LaunchScreen.startLaunchScreen();
        }, SPLASH_DURATION);
    };

    clearTimer = () => {
        if (this.timerHandle) {
            clearTimeout(this.timerHandle);
        }
    };

    render(): ReactElement<any> {
        const logoImg: number = getImgByName('logo_no_bg');
        const version: string = `${i18n.t(
            'Version'
        )}: ${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`;

        return (
            <SafeAreaView style={styles.container}>
                <Image
                    source={logoImg}
                    resizeMode={'contain'}
                    style={styles.logoImg}
                />
                <View style={styles.versionContainer}>
                    <Text style={styles.versionText}>{version}</Text>
                </View>
            </SafeAreaView>
        );
    }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.userStore.error,
        loading: appState.userStore.loading
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUser: updateUser,
    getUser: getUser,
    isSubscriptionActive: isSubscriptionActive,
    changeSubscriptionStatus: changeSubscriptionStatus,
    checkSubscriptionStatus: checkSubscriptionStatus,
    getSandboxEmails: getSandboxEmails
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(SplashScreen);
