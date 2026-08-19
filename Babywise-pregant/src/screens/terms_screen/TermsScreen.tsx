import React, { ReactElement } from 'react';
import { Navigation, Options } from 'react-native-navigation';
import { connect } from 'react-redux';
import { SafeAreaView, Text, View } from 'react-native';
import getImgByName from '../../assets/imgs/getImgByName';
import i18n from '../../assets/localization/i18n';
import { RedButton } from '../../components/buttons/RedButton';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { TERMS_SCREEN } from '../registerScreens';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import { AppState } from '../../store/rootReducer';
import { PaymentSourceInterface } from '../../network/data/PaymentSourceInterface';
import CallScreen from '../call_screen/CallScreen';
import SubscriptionScreen from '../profile_screen/subscription_screen/SubscriptionScreen';
import { UserInterface } from '../../network/data/UserInterface';
import FirebaseApi from '../../network/FirebaseApi';
import { PRIMARY_COLOR } from '../../appConstants';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import NavBarBack from '../../components/common/nav_bar_back/NavBarBack';
import { addUserToQueue } from '../../store/queue/actions';
import { getAvailableTokens } from '../../store/user/actions';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    isCallToMidwife?: boolean;
    user?: UserInterface;
}

interface PropsFromState {
    source: PaymentSourceInterface;
    currentUser: UserInterface;
    videoTokens?: any[] | null;
    subscriptionActive?: boolean;
}

interface PropsFromDispatch {
    addUserToQueue: typeof addUserToQueue;
    getAvailableTokens: typeof getAvailableTokens;
}

interface State {
    loading: boolean;
    isUserOnline: boolean;
}

const defaultProps: Props = {
    componentId: ''
};

class TermsScreen extends React.Component<AllProps, State> {
    static defaultProps: Props = defaultProps;

    static startTermsScreen(isCallToMidwife?: boolean, user?: UserInterface) {
        Navigation.showModal({
            component: {
                name: TERMS_SCREEN,
                passProps: {
                    isCallToMidwife: isCallToMidwife,
                    user: user
                }
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(' ');
    }

    constructor(props: AllProps) {
        super(props);
        this.state = {
            loading: false,
            isUserOnline: props.user ? props.user.status === 'Online' : false
        };
    }

    componentDidMount(): void {
        const { user, getAvailableTokens } = this.props;
        getAvailableTokens();
        if (user) {
            FirebaseApi.instance.subscribeOnUserStatusChange(
                user.id,
                snapshot => {
                    this.setState({
                        isUserOnline: snapshot.val() === 'Online'
                    });
                }
            );
        }
    }

    componentWillUnmount(): void {
        const { user, getAvailableTokens } = this.props;
        getAvailableTokens();
        if (user) {
            FirebaseApi.instance.unsubscribeOnUserStatusChange(user.id);
        }
    }

    render(): ReactElement<any> {
        const { loading } = this.state;
        const { videoTokens, isCallToMidwife } = this.props;
        const { isUserOnline } = this.state;
        return (
            <SafeAreaView style={styles.container}>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <View>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {isCallToMidwife
                            ? i18n.t('You are about to start consultation')
                            : i18n.t('You are about to enter the queue')}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {isCallToMidwife
                            ? i18n.t('By starting a video consultation').replace( '#', videoTokens?.length)
                            : i18n.t('By starting a consultation')}
                    </Text>
                    <RedButton
                        title={
                            isUserOnline || !isCallToMidwife
                                ? i18n.t('Start consultation')
                                : i18n.t('User is busy now')
                        }
                        isEnable={!isCallToMidwife || isUserOnline}
                        onPress={this.handleStartPress}
                    />
                </View>
                <NavBarBack onPress={this.onBackPressed} />
            </SafeAreaView>
        );
    }

    handleStartPress = (): void => {
        const { subscriptionActive} = this.props;

        // if (videoTokens && videoTokens.length > 0) {
        if (subscriptionActive) {
            this.pushNext();
        }
        // @ts-ignore
        else {
            SubscriptionScreen.startSubscriptionScreen(
                this.props.componentId,
                true,
                undefined
            );
        }
        // AddCartScreen.startAddCartScreenScreen(this.props.componentId, () => {
        //     this.pushNext()
        // }, true)
    };

    startLoading = () => {
        this.setState({ loading: true });
    };

    stopLoading = () => {
        this.setState({ loading: false });
    };

    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.dismissModal(componentId).catch();
    };

    pushNext = () => {
        this.startLoading();
        const {
            isCallToMidwife,
            user,
            currentUser,
            addUserToQueue
        } = this.props;
        Navigation.dismissAllModals().then(() => {
            if (isCallToMidwife) {
                // @ts-ignore
                CallScreen.startCallScreen(currentUser, user);
            } else {
                addUserToQueue(currentUser.id);
            }
        });
    };
}

// @ts-ignore
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        source: appState.userStore.sources[0],
        currentUser: appState.userStore.user,
        videoTokens: appState.userStore.videoTokens,
        subscriptionActive: appState.userStore.user.subscription?.active,
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    addUserToQueue: addUserToQueue,
    getAvailableTokens: getAvailableTokens
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(TermsScreen);
