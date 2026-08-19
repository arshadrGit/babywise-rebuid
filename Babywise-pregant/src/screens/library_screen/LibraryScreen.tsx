import React from 'react';
import { connect } from 'react-redux';
import { Navigation } from 'react-native-navigation';
import VoipPushNotification from 'react-native-voip-push-notification';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { AppState } from '../../store/rootReducer';
import { UserInterface } from '../../network/data/UserInterface';
import { LibraryVideo, VideoCategory } from '../../network/data/LibraryVideo';
import { LIBRARY_SCREEN } from '../registerScreens';
import {
    TouchableOpacity,
    View,
    Text,
    Image,
    ImageBackground,
    Platform
} from 'react-native';
import { TopBarComponentV2 } from '../../components/TopBarComponentV2';
import ProfileScreen from '../profile_screen/ProfileScreen';
import getImgByName from '../../assets/imgs/getImgByName';
import { getAvailableSpecs } from '../../store/spec/actions';
import { getAvailableConsult } from '../../store/consultation/actions';
import { getVideoCategories, getVideos } from '../../store/library/actions';
import {
    checkIsOnline,
    getUser,
    changeBackLoadingState,
    getSubscriptionOffers
} from '../../store/user/actions';
import VideoLibraryScreen from './VideoLibraryScreen';
import ChildScreen from '../profile_screen/children/ChildScreen';
import i18n from '../../assets/localization/i18n';
import { isDanishNow } from '../../utils/Utils';
import Container from '../../components/Container';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import { checkSubscription } from '../../utils/SubscriptionUtils';
import SubscribeModal from '../../components/modal/SubscribeModal';
import Spinner from 'react-native-loading-spinner-overlay';
import { PRIMARY_COLOR } from '../../appConstants';
import AppsFlyerUtils from '../../utils/AppsFlyerUtils';
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    video: LibraryVideo;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    loading: boolean;
    backLoading: boolean;
    loaderForSubscription: boolean;
    subscriptionActive: boolean;
    checkingSubscriptionStatus: boolean;
    isOnline: boolean;
    error: string;
    videoCategories: { [key: string]: VideoCategory };
}

interface PropsFromDispatch {
    getUser: typeof getUser;
    getVideos: typeof getVideos;
    checkIsOnline: typeof checkIsOnline;
    getVideoCategories: typeof getVideoCategories;
    getAvailableSpecs: typeof getAvailableSpecs;
    getAvailableConsult: typeof getAvailableConsult;
    changeBackLoadingState: typeof changeBackLoadingState;
    getSubscriptionOffers: typeof getSubscriptionOffers;
}

interface State {
    loading: boolean;
    showSubscriptionPopup: boolean;
}

const initialState: State = {
    loading: false,
    showSubscriptionPopup: false
};

const defaultProps: Props = {
    componentId: '',
    video: {
        title: '',
        description: '',
        videoUrl: '',
        thumbnailImageUrl: '',
        minMonthAge: 0,
        maxMonthAge: 12,
        categories: []
    }
};

class LibraryScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    bottomTabEventListener: any;
    navigationEventListener: any;
    static startVideoDetailScreen(componentId: string, video: LibraryVideo) {
        Navigation.push(componentId, {
            component: {
                name: LIBRARY_SCREEN,
                passProps: {
                    video
                }
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        AppsFlyerUtils.initSDK();
        const {
            getVideos,
            checkIsOnline,
            getVideoCategories,
            getAvailableSpecs,
            getAvailableConsult,
            getSubscriptionOffers
        } = this.props;
        getVideoCategories();
        getVideos();
        checkIsOnline();
        getAvailableSpecs();
        getAvailableConsult();
        getSubscriptionOffers();
        if (Platform.OS === 'ios') {
            // VoipPushNotification.requestPermissions(); // --- optional, you can use another library to request permissions
            VoipPushNotification.registerVoipToken(); // --- required
        }
        if (!this.props.user?.isMidwife) {
            checkSubscription();
        }
        this.checkAllowed();
        // Subscribe
        this.bottomTabEventListener =
            Navigation.events().registerBottomTabSelectedListener(
                ({ selectedTabIndex }) => {
                    if (selectedTabIndex === 0) {
                        this.props.changeBackLoadingState(false);
                        this.checkAllowed();
                    }
                }
            );
    }

    checkAllowed() {
        const { subscriptionActive } = this.props;
        console.log('subscriptionActive', subscriptionActive);
        this.setState({ showSubscriptionPopup: !subscriptionActive });
        return subscriptionActive;
    }

    componentWillUnmount() {
        // Unregistering listeners bound to components isn't mandatory since RNN handles the unregistration for you
        if (this.bottomTabEventListener) {
            this.bottomTabEventListener.remove();
        }
        if (this.navigationEventListener) {
            this.navigationEventListener.remove();
        }
    }

    componentWillReceiveProps(nextProps: Readonly<AllProps>): void {
        const oldSubscriptionActive = this.props.subscriptionActive;
        const { subscriptionActive } = nextProps;
        if (oldSubscriptionActive !== subscriptionActive) {
            this.setState({ showSubscriptionPopup: !subscriptionActive });
        }
    }

    render() {
        const {
            user,
            videoCategories,
            componentId,
            isOnline,
            loaderForSubscription,
            checkingSubscriptionStatus,
            backLoading
        } = this.props;
        const categories: VideoCategory[] = Object.values(
            videoCategories
        ).filter(cat => cat.feature);
        categories.sort((a, b) => (a.index > b.index ? 1 : -1));
        const isDanish = isDanishNow();
        const { showSubscriptionPopup } = this.state;

        return (
            <Container containerStyle={styles.container}>
                <Spinner visible={backLoading} color={PRIMARY_COLOR} />
                <View style={{ height: 60, width: '100%' }}>
                    <TopBarComponentV2
                        user={user}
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
                <KeyboardAwareScrollView
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    style={{ backgroundColor: '#fff' }}>
                    <View style={styles.toolSection}>
                        <TouchableOpacity
                            style={styles.toolBtn}
                            onPress={() => {
                                var _isAllowed = this.checkAllowed();
                                if (!_isAllowed) {
                                    return;
                                }
                                this.onClickAddChild();
                            }}>
                            <ImageBackground
                                style={styles.toolImg}
                                source={getImgByName('progress')}>
                                <Text style={styles.toolTxt}>
                                    {i18n.t('TOOLS WEIGHT DEVELOPMENT')}
                                </Text>
                            </ImageBackground>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.videoCategorySection}>
                        <Text style={styles.videoCategoryTitle}>
                            {i18n.t('VIDEO CATEGORIES')}
                        </Text>
                        <View style={styles.videoCategoryList}>
                            {categories.map(category => {
                                const icon = category.icon
                                    ? { uri: category.icon }
                                    : getImgByName('default_category');
                                const title = isDanish
                                    ? category.da
                                    : category.en;
                                return (
                                    <TouchableOpacity
                                        key={`video_${category.en}`}
                                        style={styles.videoCategoryTab}
                                        onPress={() => {
                                            var _isAllowed =
                                                this.checkAllowed();
                                            if (!_isAllowed) {
                                                return;
                                            }
                                            this.onClickCategory(category.en);
                                        }}>
                                        <Image
                                            style={styles.videoCategoryImg}
                                            source={icon}
                                        />
                                        <Text style={styles.videoCategoryText}>
                                            {' '}
                                            {title}{' '}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                    <View style={styles.consultationSection}>
                        <TouchableOpacity
                            style={styles.consultationTab}
                            onPress={() => {
                                var _isAllowed = this.checkAllowed();
                                if (!_isAllowed) {
                                    return;
                                }
                                Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                                    bottomTabs: {
                                        currentTabIndex: 1
                                    }
                                });
                            }}>
                            <View style={styles.consultationDetail}>
                                <Text style={styles.consultationTitle}>
                                    {i18n.t('WE ARE READY TO HELP')}
                                </Text>
                                <Text style={styles.consultationDesc}>
                                    {i18n.t(
                                        'Chat with our health nurse or book video calls'
                                    )}
                                </Text>
                            </View>
                            <View style={styles.consultationImgBox}>
                                <Image
                                    style={styles.consultationImg}
                                    source={getImgByName('bg_img')}
                                />
                                <View style={styles.consultationSeparator} />
                            </View>
                        </TouchableOpacity>
                    </View>
                </KeyboardAwareScrollView>
                <SubscribeModal
                    myKey={'LibrarySubscribeModal'}
                    isVisible={
                        (!loaderForSubscription && showSubscriptionPopup) ||
                        checkingSubscriptionStatus
                    }
                    checkingSubscriptionStatus={checkingSubscriptionStatus}
                    onClose={() => {
                        this.setState({
                            showSubscriptionPopup: false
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
            </Container>
        );
    }

    onClickAddChild = () => {
        const { componentId } = this.props;
        // user?.children?.length > 0 ? ProfileScreen.startEditPaymentScreen(componentId) :
        ChildScreen.startChildScreen(componentId, false, 0);
    };
    onClickCategory = (category: string) => {
        const { componentId } = this.props;
        VideoLibraryScreen.startVideoLibraryScreen(componentId, category);
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    const user = appState.userStore.user;
    return {
        user: user,
        loading: appState.userStore.loading || false,
        backLoading: appState.userStore.backLoading,
        loaderForSubscription:
            appState.userStore.loaderForSubscription || false,
        // subscriptionActive: appState.userStore.subscriptionActive,
        subscriptionActive: appState.userStore.user?.subscription?.active,
        checkingSubscriptionStatus:
            appState.userStore.checkingSubscriptionStatus,
        error: appState.userStore.error || '',
        videoCategories: appState.libraryStore.videoCategories || {},
        isOnline: appState.userStore.isOnline || false
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getUser,
    getVideos,
    checkIsOnline,
    getVideoCategories,
    getAvailableSpecs,
    getAvailableConsult,
    changeBackLoadingState,
    getSubscriptionOffers
};

export default connect(mapStateToProps, mapDispatchToProps)(LibraryScreen);
