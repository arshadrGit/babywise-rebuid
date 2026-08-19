/* eslint-disable indent */
import React from 'react';
import {
    FlatList,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { CONSULTATIONS_SCREEN } from '../registerScreens';
// @ts-ignore
import CardView from 'react-native-cardview';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import i18n from '../../assets/localization/i18n';
import { TopBarComponent } from '../../components/TopBarComponent';
import { ConsultationForm } from '../../network/data/ConsultationForm';
import {
    getAvailableConsult,
    selectConsult
} from '../../store/consultation/actions';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
import QueueScreen from '../queue_screen/QueueScreen';
import ChatHistoryScreen from '../chat_screen/ChatHistoryScreen';
import SpecializationsScreen from '../specializatons/SpecializationsScreen';
import getImgByName from '../../assets/imgs/getImgByName';
import FastImage from 'react-native-fast-image';
import { isDanishNow } from '../../utils/Utils';
import { emptyUser, UserInterface } from '../../network/data/UserInterface';
import {
    getUser,
    getAvailableTokens,
    changeBackLoadingState
} from '../../store/user/actions';
import FirebaseApi from '../../network/FirebaseApi';
import ProfileScreen from '../profile_screen/ProfileScreen';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import SubscribeModal from '../../components/modal/SubscribeModal';
import Spinner from 'react-native-loading-spinner-overlay';
import { PRIMARY_COLOR } from '../../appConstants';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    consults: ConsultationForm[];
    error: string | null;
    loading: boolean;
    isOnline: boolean;
    backLoading: boolean;
    currentUser: UserInterface;
    loaderForSubscription: boolean;
    subscriptionActive: boolean;
    checkingSubscriptionStatus: boolean;
}

interface PropsFromDispatch {
    getAvailableConsult: typeof getAvailableConsult;
    selectConsult: typeof selectConsult;
    getUser: typeof getUser;
    getAvailableTokens: typeof getAvailableTokens;
    changeBackLoadingState: typeof changeBackLoadingState;
}

interface State {
    showSubscriptionPopup: boolean;
}

const initialState: State = {
    showSubscriptionPopup: false
};

const defaultProps: Props = {
    componentId: ''
};

class ConsultationsScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    bottomTabEventListener: any;
    navigationEventListener: any;

    static startConsultationsScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: CONSULTATIONS_SCREEN
            }
        }).catch(console.log);
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        const { getUser, getAvailableConsult, getAvailableTokens } = this.props;
        getAvailableConsult();
        getUser();
        getAvailableTokens();
        FirebaseApi.instance.getToken(FirebaseApi.instance.updateToken);
        this.checkAllowed();
        // Subscribe
        this.bottomTabEventListener = Navigation.events().registerBottomTabSelectedListener(
            ({ selectedTabIndex }) => {
                if (selectedTabIndex === 1) {
                    this.props.changeBackLoadingState(false);
                    this.setState({
                        showSubscriptionPopup: !this.props.subscriptionActive
                    });
                }
            }
        );
    }

    componentWillUnmount(): void {
        if (this.navigationEventListener) {
            this.navigationEventListener.remove();
        }
    }

    checkAllowed() {
        const { subscriptionActive } = this.props;
        this.setState({ showSubscriptionPopup: !subscriptionActive });
        return subscriptionActive;
    }

    componentWillReceiveProps(nextProps: Readonly<AllProps>): void {
        const oldSubscriptionActive = this.props.subscriptionActive;
        const { subscriptionActive } = nextProps;
        if (oldSubscriptionActive !== subscriptionActive) {
            this.setState({ showSubscriptionPopup: !subscriptionActive });
        }
    }

    // shouldComponentUpdate(
    //     nextProps: Readonly<Props & PropsFromState & PropsFromDispatch>
    // ): boolean {
    //     return (
    //         (this.props.consults.length > 0 &&
    //             this.props.consults !== nextProps.consults) ||
    //         this.props.currentUser.isMidwife !== nextProps.currentUser.isMidwife
    //     );
    // }

    render() {
        const {
            consults,
            currentUser,
            componentId,
            isOnline,
            checkingSubscriptionStatus,
            backLoading
        } = this.props;
        const { showSubscriptionPopup } = this.state;
        return (
            <SafeAreaView style={styles.container}>
                <Spinner visible={backLoading} color={PRIMARY_COLOR} />
                <View style={{ height: 60, width: '100%' }}>
                    <TopBarComponent
                        user={currentUser}
                        isOnline={isOnline}
                        onProfilePress={() => {
                            var _isAllowed = this.checkAllowed();
                            if (!_isAllowed) {
                                return;
                            }

                            ProfileScreen.startEditPaymentScreen(componentId);
                        }}
                    />
                </View>
                <ScrollView
                bounces={false}
                    style={{
                        paddingBottom: 100
                    }}>
                    <View>
                        {!currentUser.isMidwife && (
                            <>
                                <Text
                                    style={{
                                        ...getPlatformFont('roboto_regular'),
                                        textAlign: 'center',
                                        fontSize: 15,
                                        color: 'black',
                                        marginTop: 7,
                                        marginHorizontal: 24,
                                        opacity: 0.6
                                    }}>
                                    {i18n.t(
                                        'Get advice from a healthcare professional'
                                    )}
                                </Text>
                                <Text
                                    style={{
                                        ...getPlatformFont('roboto_regular'),
                                        textAlign: 'center',
                                        fontSize: 15,
                                        color: 'black',
                                        marginTop: 7,
                                        marginHorizontal: 24,
                                        opacity: 0.6,
                                        marginBottom: 24
                                    }}>
                                    {i18n.t(
                                        'The health care provider can advise'
                                    )}
                                </Text>
                            </>
                        )}
                        <Text style={styles.pageTitle}>
                            {i18n.t('Choose Consultation Form')}
                        </Text>
                        <FlatList
                            bounces={false}
                            keyExtractor={spec => spec.id}
                            data={consults}
                            renderItem={this.getItem}
                        />
                        {/* <View style={{ height: 155 }} /> */}
                    </View>
                </ScrollView>
                <SubscribeModal
                    myKey={'ConsultationSubscribeModal'}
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
                            currentUser.email,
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

    getItem = (obj: any) => {
        const spec: ConsultationForm = obj.item;
        const isDanish = isDanishNow();
        const { currentUser } = this.props;
        return (
            <TouchableOpacity
                onPress={() => {
                    var _isAllowed = this.checkAllowed();
                    if (!_isAllowed) {
                        return;
                    }
                    const {
                        currentUser,
                        selectConsult,
                        componentId
                    } = this.props;
                    selectConsult(spec.id);
                    if (!spec.is_chat) {
                        if (currentUser.isMidwife) {
                            // @ts-ignore
                            QueueScreen.startQueueScreen(componentId);
                        } else {
                            // @ts-ignore
                            SpecializationsScreen.startSpecializationsScreen(
                                componentId
                            );
                        }
                    } else {
                        // @ts-ignore
                        ChatHistoryScreen.startChatHistoryScreen(componentId);
                    }
                }}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={5}
                    cornerRadius={4}
                    style={styles.cardColor}>
                    <View style={styles.containerCard}>
                        <Text
                            style={{
                                ...getPlatformFont('roboto_bold'),
                                fontSize: 16,
                                color: 'black',
                                letterSpacing: 0.62,
                                marginTop: 24,
                                marginRight: 42,
                                marginLeft: 16
                            }}>
                            {isDanish ? spec.title_da : spec.title_en}
                        </Text>
                        <Text
                            style={{
                                ...getPlatformFont('roboto_regular'),
                                fontSize: 12,
                                color: 'black',
                                marginTop: 7,
                                marginLeft: 16,
                                opacity: 0.8,
                                marginBottom: 24,
                                marginRight: 42
                            }}>
                            {isDanish
                                ? currentUser.isMidwife
                                    ? spec.spec_description_da
                                    : spec.description_da
                                : currentUser.isMidwife
                                ? spec.spec_description_en
                                : spec.description_en}
                        </Text>

                        <View
                            style={{
                                position: 'absolute',
                                right: 0,
                                height: '100%',
                                width: 42,
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                            <FastImage
                                source={getImgByName('right_arrow')}
                                style={{
                                    width: 11,
                                    height: 20
                                }}
                                resizeMode={FastImage.resizeMode.contain}
                            />
                        </View>
                    </View>
                </CardView>
            </TouchableOpacity>
        );
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        consults: appState.consultStore.consults,
        error: appState.consultStore.error || null,
        loading: appState.consultStore.loading,
        backLoading: appState.userStore.backLoading,
        currentUser: appState.userStore.loading
            ? {
                  ...emptyUser,
                  photoUrl: appState.userStore.user.photoUrl
              }
            : appState.userStore.user,
        isOnline: appState.userStore.isOnline || false,
        loaderForSubscription:
            appState.userStore.loaderForSubscription || false,
        // subscriptionActive: appState.userStore.subscriptionActive,
        subscriptionActive: appState.userStore.user?.subscription?.active,
        checkingSubscriptionStatus:
            appState.userStore.checkingSubscriptionStatus
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getAvailableConsult: getAvailableConsult,
    selectConsult: selectConsult,
    getUser: getUser,
    getAvailableTokens: getAvailableTokens,
    changeBackLoadingState: changeBackLoadingState
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(ConsultationsScreen);
