import React, { ReactElement } from 'react';
import { Image, SafeAreaView, Text, View } from 'react-native';
import styles from './styles';
import getImgByName from '../../assets/imgs/getImgByName';
import i18n from '../../assets/localization/i18n';
import { connect } from 'react-redux';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Navigation, Options } from 'react-native-navigation';
import { getAuthOptions } from '../../utils/NavigationUtils';
import {
    LAUNCH_SCREEN,
    CONSULTATIONS_SCREEN,
    startBottomRoot,
    LIBRARY_SCREEN
} from '../registerScreens';
import { RedButton } from '../../components/buttons/RedButton';
import RegisterScreen from '../register_screen/RegisterScreen';
import LoginScreen from '../login_screen/LoginScreen';
import {
    getSubscriptionOffers,
    getSandboxEmails
} from '../../store/user/actions';
import { AppState } from '../../store/rootReducer';
import { UserInterface } from '../../network/data/UserInterface';
import FirebaseApi from '../../network/FirebaseApi';
import AppsFlyerUtils from '../../utils/AppsFlyerUtils';
export interface Props {
    componentId: string;
}

export interface PropsFromDispatch {
    getSubscriptionOffers: typeof getSubscriptionOffers;
    getSandboxEmails: typeof getSandboxEmails;
}

export interface PropsFromState {
    user: UserInterface;
}

export type AllProps = Props & PropsFromDispatch & PropsFromState;

interface State {}

const initialState: State = {};
const defaultProps: Props = {
    componentId: ''
};

class LaunchScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    timerHandle?: any;

    static options(): Options {
        return getAuthOptions(undefined);
    }

    static startLaunchScreen() {
        Navigation.setRoot({
            root: {
                stack: {
                    children: [
                        {
                            component: {
                                name: LAUNCH_SCREEN
                            }
                        }
                    ]
                }
            }
        });
    }

    componentDidMount() {
        this.props.getSandboxEmails();
        this.props.getSubscriptionOffers();
        AppsFlyerUtils.initSDK();
    }

    componentDidUpdate(): void {
        const { user } = this.props;
        if (user.id) {
            startBottomRoot(CONSULTATIONS_SCREEN, 0);
            // startBottomRoot(
            //     CONSULTATIONS_SCREEN,
            //     FirebaseApi.instance.isEmailVarified() ? 1 : 0
            // );
        }
        // user.isMidwife ? startBottomRoot() : startBottomRoot(CONSULTATIONS_SCREEN)
    }

    render(): ReactElement<any> {
        const logoImg = getImgByName('logo_no_bg');
        const bgsrc = getImgByName('background_image');
        const { componentId } = this.props;
        return (
            <>
                <Image source={bgsrc} style={styles.bgContainer} />
                <KeyboardAwareScrollView
                    contentContainerStyle={styles.container}
                    key={'launch'}>
                    <SafeAreaView style={styles.mainContainer}>
                        <Image
                            source={logoImg}
                            resizeMode={'contain'}
                            style={styles.logoImg}
                        />
                        <Text style={styles.logoText}>
                            {i18n.t('BabyWise')}
                        </Text>
                        <Text style={styles.descriptionText}>
                            {i18n.t('Your online health nurses')}
                        </Text>
                        <RedButton
                            title={i18n.t('Get access now')}
                            onPress={() =>
                                RegisterScreen.startRegisterScreen(componentId)
                            }
                        />
                        <View style={styles.hrView}>
                            <View style={styles.hr} />
                            <Text style={styles.hrText}>{i18n.t('or')}</Text>
                            <View style={styles.hr} />
                        </View>
                        <RedButton
                            title={i18n.t('Log in')}
                            style={styles.loginBtn}
                            onPress={() =>
                                LoginScreen.startLoginScreen(componentId)
                            }
                        />
                    </SafeAreaView>
                </KeyboardAwareScrollView>
            </>
        );
    }
}

const mapStateToProps = ({ userStore }: AppState): PropsFromState => {
    return {
        user: userStore.user
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getSubscriptionOffers: getSubscriptionOffers,
    getSandboxEmails: getSandboxEmails
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(LaunchScreen);
