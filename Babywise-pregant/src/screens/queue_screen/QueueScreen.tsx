import React from 'react';
import {
    FlatList,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    Image
} from 'react-native';
import Modal from 'react-native-modal';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';

import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { QUEUE_SCREEN } from '../registerScreens';
// @ts-ignore
import CardView from 'react-native-cardview';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { UserInterface } from '../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../assets/imgs/getImgByName';
import i18n from '../../assets/localization/i18n';
import { RedButton } from '../../components/buttons/RedButton';
import MidwifeDetailScreen from '../midwife_detail/MidwifeDetailScreen';
import TermsScreen from '../terms_screen/TermsScreen';
import { getAvailableMidwifes } from '../../store/midwifes/actions';
import { getAvailableTokens } from '../../store/user/actions';
import {
    addUserToQueue,
    getQueue,
    removeUserFromQueue,
    subscribeOnQueueChange
} from '../../store/queue/actions';
import FirebaseApi from '../../network/FirebaseApi';
import { TopBarComponent } from '../../components/TopBarComponent';
import { Specialization } from '../../network/data/Specialization';
import { arrayDiff, isDanishNow } from '../../utils/Utils';
import NavBarBack from '../../components/common/nav_bar_back/NavBarBack';
import { RedCornersButton } from '../../components/buttons/RedCorenersButton';
// import AddCartScreen from '../profile_screen/add_cart/AddCartScreen'
import SubscriptionScreen from '../profile_screen/subscription_screen/SubscriptionScreen';
import { PaymentSourceInterface } from '../../network/data/PaymentSourceInterface';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    midwifes: UserInterface[];
    specs: Specialization[];
    currentSpec: Specialization;
    currentSpecId: string;
    error: string;
    loading: boolean;
    queue: any[];
    isOnline: boolean;
    source: PaymentSourceInterface;
    videoTokens: any[] | undefined;
    subscriptionActive: boolean
}

interface PropsFromDispatch {
    getAvailableMidwifes: typeof getAvailableMidwifes;
    addUserToQueue: typeof addUserToQueue;
    removeUserFromQueue: typeof removeUserFromQueue;
    getQueue: typeof getQueue;
    subscribeOnQueueChange: typeof subscribeOnQueueChange;
    getAvailableTokens: typeof getAvailableTokens;
}

interface State {
    leaveModalVisible: boolean;
    mounted: boolean;
    checkMidwifes: boolean;
}

const initialState: State = {
    leaveModalVisible: false,
    mounted: false,
    checkMidwifes: false
};

const defaultProps: Props = {
    componentId: ''
};

class QueueScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    static startQueueScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: QUEUE_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentWillMount(): void {
        const {
            currentSpecId,
            getAvailableMidwifes,
            getAvailableTokens,
            componentId
        } = this.props;
        getAvailableTokens();
        this.props.getAvailableMidwifes(currentSpecId, componentId);
        this.props.getQueue();
        this.props.subscribeOnQueueChange();
        FirebaseApi.instance.subscribeOnAvailableMidwives(() =>
            getAvailableMidwifes(currentSpecId, componentId)
        );
    }

    componentDidUpdate(): void {
        const { user, loading, midwifes} = this.props;
        const { checkMidwifes} = this.state;
        if (!loading) this.setState({ mounted: true });
        if (!user.isMidwife && !checkMidwifes && midwifes.length === 1) {
            this.setState({ checkMidwifes: true });
            // @ts-ignore
            MidwifeDetailScreen.startMidwifeDetailScreen(midwifes[0].id);
        }
    }

    componentWillUnmount(): void {
        FirebaseApi.instance.unSubscribeOnAvailableMidwives();
    }

    shouldComponentUpdate(
        nextProps: Readonly<Props & PropsFromState & PropsFromDispatch>,
        nextState: Readonly<State>
    ): boolean {
        const { user, queue, midwifes } = this.props;
        const { leaveModalVisible, mounted } = this.state;
        if (user.isMidwife) {
            return arrayDiff(queue, nextProps.queue).length > 0 || !mounted;
        } else {
            return (
                arrayDiff(queue, nextProps.queue).length > 0 ||
                nextProps.midwifes !== midwifes ||
                nextState.leaveModalVisible !== leaveModalVisible
            );
        }
    }

    render() {
        const { user, loading } = this.props;
        return (
            <SafeAreaView style={styles.container}>
                {loading ? (
                    <View />
                ) : user.isMidwife ? (
                    this.getMidwifeFlow()
                ) : (
                    this.getPregnantFlow()
                )}
            </SafeAreaView>
        );
    }

    getMidwifeFlow = () => {
        const { queue /*isOnline*/ } = this.props;
        let content = null;
        // if (!isOnline)
        //     content = this.renderStatusOffline()
        // else {
        content =
            queue.length > 0
                ? this.renderCountQueue()
                : this.renderEmptyQueue();
        // }
        return content;
    };

    getPregnantFlow = () => {
        const position = this.getUserPosition();
        if (position > 0) return this.renderQueuePosition(position);

        const { midwifes } = this.props;
        return midwifes.length !== 0
            ? this.renderAvailableMidwives()
            : this.renderNoAvailableMidwives();
    };

    renderAvailableMidwives = () => {
        const { currentSpec, midwifes } = this.props;
        const isDanish = isDanishNow();
        return (
            <>
                <View style={{ height: 60, width: '100%' }}>
                    <TopBarComponent onPress={this.onBackPressed} />
                </View>
                <ScrollView>
                    <Text style={styles.pageTitle}>
                        {isDanish
                            ? currentSpec.header_da
                            : currentSpec.header_en}
                    </Text>
                    <FlatList
                        data={midwifes}
                        keyExtractor={user => user.id}
                        renderItem={this.getItem}
                    />
                </ScrollView>
            </>
        );
    };

    renderNoAvailableMidwives = () => {
        const { videoTokens } = this.props;
        return (
            <>
                <View style={{ height: 60, width: '100%' }}>
                    <NavBarBack onPress={this.onBackPressed} />
                </View>
                <ScrollView>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={[styles.imgHeart, { marginTop: 0 }]}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {i18n.t('There are no available midwives')}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t('Do you want to be connected')}
                    </Text>
                    <Text style={styles.termsText}>
                        {i18n.t('By starting a video consultation queue').replace('#', videoTokens?.length)}
                    </Text>
                    <RedButton
                        title={i18n.t('Accept and enter the queue')}
                        onPress={this.handleAcceptEnterPress}
                    />
                </ScrollView>
            </>
        );
    };

    handleAcceptEnterPress = () => {
        const {user, addUserToQueue, subscriptionActive } = this.props;
        
        // if (videoTokens && videoTokens.length > 0) addUserToQueue(user.id);
        if (subscriptionActive) addUserToQueue(user.id);
        // @ts-ignore
        else SubscriptionScreen.startSubscriptionScreen(this.props.componentId);
        // AddCartScreen.startAddCartScreenScreen(this.props.componentId, () => {
        //     addUserToQueue(user.id)
        // }, false)
    };

    renderStatusOffline = () => {
        return (
            <View style={styles.contentContainer}>
                <FastImage
                    source={getImgByName('logo_no_bg')}
                    style={styles.imgHeart}
                    resizeMode={FastImage.resizeMode.contain}
                />
                <Text style={styles.titleEmpty}>
                    {i18n.t('Your status is offline')}
                </Text>
                <Text style={styles.descriptionEmpty}>
                    {i18n.t(
                        'Change your status in Profile to start consultation with patients'
                    )}
                </Text>
            </View>
        );
    };

    renderEmptyQueue = () => {
        return (
            <>
                <View style={{ height: 60, width: '100%' }}>
                    <NavBarBack onPress={this.onBackPressed} />
                </View>
                <ScrollView style={styles.contentContainer}>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {i18n.t('Queue is empty')}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t('There are no users in queue')}
                    </Text>
                    <RedButton
                        title={i18n.t('Start consultation')}
                        isEnable={false}
                        onPress={() => {
                            // @ts-ignore
                            TermsScreen.startTermsScreen();
                        }}
                    />
                </ScrollView>
            </>
        );
    };

    renderCountQueue = () => {
        const { queue } = this.props;
        const userCount = queue.length;
        return (
            <>
                <View style={{ height: 60, width: '100%' }}>
                    <NavBarBack onPress={this.onBackPressed} />
                </View>
                <ScrollView style={styles.contentContainer}>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {`${i18n.t(
                            userCount > 1 ? 'there are ' : 'there is '
                        )}${userCount}${
                            userCount > 1
                                ? i18n.t(' users in queue')
                                : i18n.t(' user in queue')
                        }`}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t('Next patient is waiting for you')}
                    </Text>
                    <RedButton
                        title={i18n.t('Start consultation')}
                        onPress={() => {
                            // @ts-ignore
                            MidwifeDetailScreen.startMidwifeDetailScreen(
                                queue[0].userID
                            );
                        }}
                    />
                </ScrollView>
            </>
        );
    };
    renderQueuePosition = (position: number) => {
        const { leaveModalVisible } = this.state;
        return (
            <View style={styles.contentContainer}>
                <View>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {i18n.t('You are the', { position: position })}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t('Please wait while the specialist')}
                    </Text>
                    <RedCornersButton
                        style={{ borderWidth: 0 }}
                        title={i18n.t('Leave the queue')}
                        onPress={() =>
                            this.setState({ leaveModalVisible: true })
                        }
                    />

                    <Modal
                        isVisible={leaveModalVisible}
                        animationIn={'fadeIn'}
                        animationOut={'fadeOut'}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitleText}>
                                    {i18n.t(
                                        'Are you sure you want to leave the queue'
                                    )}
                                </Text>
                                <Text style={styles.modalDescriptionText}>
                                    {i18n.t('If you leave the queue')}
                                </Text>
                                <View style={styles.modalButtonsContainer}>
                                    <RedCornersButton
                                        style={{
                                            width: 138,
                                            marginTop: 0,
                                            marginBottom: 0,
                                            marginRight: 19
                                        }}
                                        title={i18n.t('Leave the queue')}
                                        onPress={() => {
                                            this.setState(
                                                { leaveModalVisible: false },
                                                () => {
                                                    Navigation.popToRoot(
                                                        this.props.componentId
                                                    );
                                                    FirebaseApi.instance.removeCurrentUserFromQueue();
                                                }
                                            );
                                        }}
                                    />
                                    <RedButton
                                        style={{
                                            width: 138,
                                            marginTop: 0,
                                            marginBottom: 0
                                        }}
                                        title={i18n.t('Stay in queue')}
                                        onPress={() => {
                                            this.setState({
                                                leaveModalVisible: false
                                            });
                                        }}
                                    />
                                </View>
                            </View>
                        </View>
                    </Modal>
                </View>
            </View>
        );
    };

    getItem = (obj: any) => {
        const { currentSpec } = this.props;
        const isDanish = isDanishNow();
        const user: UserInterface = obj.item;

        const noPhotePlaceholder = getImgByName('ic_profile_picture');
        let source = {};
        if (user.photoUrl && user.photoUrl !== '') {
            source = {
                uri: user.photoUrl,
                priority: FastImage.priority.high
            };
        } else {
            source = noPhotePlaceholder;
        }

        return (
            <TouchableOpacity
                onPress={() => {
                    // @ts-ignore
                    MidwifeDetailScreen.startMidwifeDetailScreen(user.id);
                }}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={5}
                    cornerRadius={4}
                    style={styles.cardColor}>
                    <View style={styles.containerCard}>
                        <Image
                            source={source}
                            style={styles.avatar}
                            resizeMode={'cover'}
                        />
                        <Text style={styles.userName}>
                            {user.name + ' ' + user.surname}
                        </Text>
                        <Text style={styles.userRole}>
                            {isDanish
                                ? currentSpec.title_da
                                : currentSpec.title_en}
                        </Text>
                        <FastImage
                            source={getImgByName('right_arrow')}
                            style={styles.rightArrow}
                            resizeMode={FastImage.resizeMode.cover}
                        />
                    </View>
                </CardView>
            </TouchableOpacity>
        );
    };

    getUserPosition = () => {
        const { queue, user } = this.props;
        let position = 0;
        queue.forEach((queueUser: any, index: number) => {
            if (queueUser.userID === user.id) position = index + 1;
        });
        return position;
    };

    onBackPressed = () => {
        const { componentId } = this.props;
         Navigation.popToRoot(componentId)
             .then(() => {
                 Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                     bottomTabs: {
                         currentTabIndex: 1
                     }
                 });
             })
             .catch();
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    const specs = appState.specStore.specs;
    const currentSpecId = appState.specStore.currentSpecId;
    const currentSpec: any = specs.find(spec => spec.id === currentSpecId);
    const user = appState.userStore.user;
    let queue: any = [];
    if (user.isMidwife)
        appState.queueStore.queue.forEach(
            queueItem =>
                queueItem.specId === user.specId && queue.push(queueItem)
        );
    else
        appState.queueStore.queue.forEach(
            queueItem =>
                queueItem.specId === currentSpecId && queue.push(queueItem)
        );

    return {
        user: appState.userStore.user,
        videoTokens: appState.userStore.videoTokens,
        subscriptionActive: appState.userStore.user.subscription?.active,
        midwifes: appState.availableMidwifeStore.midwifes,
        error: appState.availableMidwifeStore.error || '',
        loading: appState.availableMidwifeStore.loading,
        queue: queue,
        isOnline: appState.userStore.isOnline || false,
        specs: specs,
        currentSpecId: currentSpecId,
        currentSpec: currentSpec,
        source: appState.userStore.sources[0]
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getAvailableMidwifes: getAvailableMidwifes,
    addUserToQueue: addUserToQueue,
    removeUserFromQueue: removeUserFromQueue,
    getQueue: getQueue,
    subscribeOnQueueChange: subscribeOnQueueChange,
    getAvailableTokens: getAvailableTokens
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(QueueScreen);
