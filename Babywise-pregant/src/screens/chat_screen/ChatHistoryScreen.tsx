/* eslint-disable react-native/no-inline-styles */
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
import { CHAT_HISTORY_SCREEN } from '../registerScreens';
import ChatScreen from './ChatScreen';
import SubscriptionScreen from '../profile_screen/subscription_screen/SubscriptionScreen';
// @ts-ignore
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import i18n from '../../assets/localization/i18n';
import { TopBarComponent } from '../../components/TopBarComponent';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../assets/imgs/getImgByName';
import { UserInterface } from '../../network/data/UserInterface';
// @ts-ignore
import CardView from 'react-native-cardview';
import { RedButton } from '../../components/buttons/RedButton';
// import moment from 'moment';
import { selectChatHistory } from '../../store/chatHistory/actions';
import { getAvailableTokens, changeBackLoadingState } from '../../store/user/actions';
import { ChatHistory } from '../../network/data/ChatHistory';
import FirebaseApi from '../../network/FirebaseApi';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import SubscribeModal from '../../components/modal/SubscribeModal';
import { PRIMARY_COLOR, SUBSCRIPTION_PACKAGES } from '../../appConstants';
import Spinner from 'react-native-loading-spinner-overlay';
import { timeDiff } from '../../utils/Utils';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    chatHistory: ChatHistory | null | undefined;
    chatTokens: any[] | undefined;
    error: string | null | undefined;
    loading: boolean;
    backLoading: boolean;
    currentUser: UserInterface;
    loaderForSubscription: boolean;
    subscriptionActive: boolean;
    checkingSubscriptionStatus: boolean;
}

interface PropsFromDispatch {
    selectChatHistory: typeof selectChatHistory;
    getAvailableTokens: typeof getAvailableTokens;
    changeBackLoadingState: typeof changeBackLoadingState;
}

interface State {
    activeChatHistories: ChatHistory[];
    inActiveChatHistories: ChatHistory[];
    refreshId: number;
    query: string;
    showSubscriptionPopup: boolean;
}

const initialState: State = {
    activeChatHistories: [],
    inActiveChatHistories: [],
    refreshId: new Date().getTime(),
    query: '',
    showSubscriptionPopup: false
};

const defaultProps: Props = {
    componentId: ''
};
const firebaseApi = FirebaseApi.instance;
const noUserImg = getImgByName('ic_profile_picture');
class ChatHistoryScreen extends React.PureComponent<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    chatBackPressed: any = null;
    static startChatHistoryScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: CHAT_HISTORY_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        const { currentUser, getAvailableTokens } = this.props;
        getAvailableTokens();
        this.checkAllowed();
        let chatHistories = [];
        firebaseApi.openChatHistory(currentUser.isMidwife, (data: any) => {
            const { activeChatHistories } = data;
            const filterNewChats = (i:any)=>timeDiff(i?.msg?.ct)

            // Here we're filtering & updating the chat which has passed specific date.
            const updatedData ={
                activeChatHistories:activeChatHistories.filter(filterNewChats),
                inActiveChatHistories:data.inActiveChatHistories?.filter(filterNewChats) 
            }
            if (chatHistories.length !== (activeChatHistories || []).length) {
                getAvailableTokens();
            }
            this.setState({ ...updatedData, refreshId: new Date().getTime() });
            // this.setState({ ...data, refreshId: new Date().getTime() });
            const { chatHistory, selectChatHistory } = this.props;
            if (chatHistory) {
                const { activeChatHistories, inActiveChatHistories } = updatedData;
                let updatedChatHistory =
                    activeChatHistories.filter(
                        (a: ChatHistory) => a.id === chatHistory.id
                    )[0] || null;
                if (!updatedChatHistory) {
                    updatedChatHistory =
                        inActiveChatHistories.filter(
                            (a: ChatHistory) => a.id === chatHistory.id
                        )[0] || null;
                }
                if (updatedChatHistory) {
                    selectChatHistory(updatedChatHistory);
                } else if (chatHistory && this.chatBackPressed !== null) {
                    this.chatBackPressed();
                    setTimeout(() => {
                        this.chatBackPressed = null;
                    }, 100);
                }
            }
        });
    }

    checkAllowed() {
        const { currentUser, subscriptionActive, changeBackLoadingState } = this.props;
        console.log(currentUser?.subscription?.subscription_id, currentUser?.subscription?.last_transaction?.productId);
        changeBackLoadingState(false);
        // if ((subscriptionActive && (currentUser?.subscription?.last_transaction?.productId === SUBSCRIPTION_PACKAGES[1] || currentUser?.subscription?.last_transaction?.productId === SUBSCRIPTION_PACKAGES[2]))) {
        if ((subscriptionActive && (currentUser?.subscription?.subscription_id === SUBSCRIPTION_PACKAGES[1] || currentUser?.subscription?.subscription_id === SUBSCRIPTION_PACKAGES[2]))) {
            return true;
        } else {
            this.setState({
                showSubscriptionPopup: true
            });
            return false;
        }
    }

    componentWillMount(): void {
        firebaseApi.closeChat();
    }

    // shouldComponentUpdate(nextProps: Readonly<Props & PropsFromState & PropsFromDispatch>): boolean {
    //     return this.props.consults !== [] && this.props.consults !== nextProps.consults || this.props.currentUser.isMidwife !== nextProps.currentUser.isMidwife
    // }

    render() {
        const {
            currentUser,
            componentId,
            loaderForSubscription,
            checkingSubscriptionStatus,
            backLoading
        } = this.props;
        const { showSubscriptionPopup } = this.state;
        return (
            <SafeAreaView style={styles.container}>
                <Spinner visible={backLoading} color={PRIMARY_COLOR} />
                <View style={{ height: 60, width: '100%' }}>
                    <TopBarComponent onPress={this.onBackPressed} />
                </View>
                {currentUser.isMidwife
                    ? this.getMidwifeFlow()
                    : this.getPregnantFlow()}
                <SubscribeModal
                    myKey={'ChatHistorySubscribeModal'}
                    isVisible={
                        (!loaderForSubscription && showSubscriptionPopup) ||
                        checkingSubscriptionStatus
                    }
                    onClose={() => {
                        this.setState({
                            showSubscriptionPopup: false
                        });
                        Navigation.pop(componentId);
                        // Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                        //     bottomTabs: {
                        //         currentTabIndex: 0
                        //     }
                        // });
                    }}
                    checkingSubscriptionStatus={checkingSubscriptionStatus}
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

    getMidwifeFlow = () => {
        const {
            refreshId,
            activeChatHistories,
            inActiveChatHistories,
            query
        } = this.state;
        const regex = new RegExp(`${query.trim()}`, 'i');

        activeChatHistories.sort(
            (a: ChatHistory, b: ChatHistory): number =>
                !b.msg || (a.msg && a.msg.ct < b.msg.ct) ? 1 : -1
        );
        const newChatHistories: ChatHistory[] = activeChatHistories.filter(
            (a: ChatHistory) => {
                let status = !a.mid;

                if (!status || !query) {
                    return status;
                }
                if (a.title.search(regex) >= 0) {
                    return status;
                }
                if (
                    a.users.filter(
                        u =>
                            u.name.search(regex) >= 0 ||
                            u.surname.search(regex) >= 0
                    ).length > 0
                ) {
                    return status;
                }
            }
        );
        const onGoingChatHistories: ChatHistory[] = activeChatHistories.filter(
            (a: ChatHistory) => {
                let status = !!a.mid;

                if (!status || !query) {
                    return status;
                }
                if (a.title.search(regex) >= 0) {
                    return status;
                }
                if (
                    a.users.filter(
                        u =>
                            u.name.search(regex) >= 0 ||
                            u.surname.search(regex) >= 0
                    ).length > 0
                ) {
                    return status;
                }
                return false;
            }
        );

        inActiveChatHistories.sort(
            (a: ChatHistory, b: ChatHistory): number =>
                !b.msg || (a.msg && a.msg.ct < b.msg.ct) ? 1 : -1
        );

        const inActiveChatHistoriesFilter = inActiveChatHistories.filter(
            (a: ChatHistory) => {
                let status = true;
                if (!query) {
                    return status;
                }
                if (a.title.search(regex) >= 0) {
                    return status;
                }
                if (
                    a.users.filter(
                        u =>
                            u.name.search(regex) >= 0 ||
                            u.surname.search(regex) >= 0
                    ).length > 0
                ) {
                    return status;
                }
                return false;
            }
        );
        return (
            <ScrollView
                showsVerticalScrollIndicator={false}
                key={'_midwife_' + refreshId}>
                {/* <CardView
                    cardElevation={1}
                    cardMaxElevation={5}
                    cornerRadius={4}
                    style={styles.filterChatBox}>
                    <TextInput
                        style={styles.filterChatInput}
                        value={query}
                        placeholder={i18n.t('Filter in health nurses')}
                        placeholderTextColor={'rgb(255, 255, 255)'}
                        onChangeText={query => this.setState({ query })}
                    />
                    <FastImage
                        source={getImgByName('down_arrow_white')}
                        style={styles.downArrowWhite}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                </CardView> */}
                <Text style={styles.pageTitle}>{i18n.t('New chats')}</Text>
                <FlatList
                    data={newChatHistories}
                    keyExtractor={(item, _index) => _index.toString()}
                    renderItem={({ item }) => this.getItem(item, 'newChats')}
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyList}>
                            {i18n.t(
                                'Woohoo You have replied to all the messages'
                            )}
                        </Text>
                    )}
                />
                <Text style={styles.pageTitle}>{i18n.t('Ongoing chats')}</Text>
                <FlatList
                    data={onGoingChatHistories}
                    keyExtractor={(item, _index) => _index.toString()}
                    renderItem={({ item }) =>
                        this.getItem(item, 'onGoingChats')
                    }
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyList}>
                            {i18n.t('No awaiting response here')}
                        </Text>
                    )}
                />
                <Text style={styles.pageTitle}>
                    {i18n.t('Completed chats')}
                </Text>
                <FlatList
                    data={inActiveChatHistoriesFilter}
                    keyExtractor={(item, _index) => _index.toString()}
                    renderItem={({ item }) =>
                        this.getItem(item, 'completedChats')
                    }
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyList}>
                            {i18n.t('No completed chats found')}
                        </Text>
                    )}
                />
            </ScrollView>
        );
    };

    getPregnantFlow = () => {
        const {
            activeChatHistories,
            inActiveChatHistories,
            refreshId
        } = this.state;
        const { componentId, selectChatHistory, subscriptionActive, chatTokens } = this.props;
        activeChatHistories.sort(
            (a: ChatHistory, b: ChatHistory): number =>
                !b.msg || (a.msg && a.msg.ct < b.msg.ct) ? 1 : -1
        );
        inActiveChatHistories.sort(
            (a: ChatHistory, b: ChatHistory): number =>
                !b.msg || (a.msg && a.msg.ct < b.msg.ct) ? 1 : -1
        );
        return (
            <ScrollView
                showsVerticalScrollIndicator={false}
                key={'_user_' + refreshId}>
                <RedButton
                    style={styles.newChatBtn}
                    title={i18n.t('Ask a question')}
                    onPress={() => {
                        var _isAllowed = this.checkAllowed();
                        if (!_isAllowed) {
                            return;
                        }
                        selectChatHistory(null);
                        // if (chatTokens && chatTokens.length) {
                        if(subscriptionActive) {
                            this.chatBackPressed = null;
                            ChatScreen.startChatScreen(
                                componentId,
                                (onBackPressed: any) => {
                                    this.chatBackPressed = onBackPressed;
                                }
                            );
                        } else {
                            SubscriptionScreen.startSubscriptionScreen(
                                componentId,
                                false,
                                false
                            );
                        }
                    }}
                />
                <Text style={styles.pageTitle}>
                    {i18n.t('Active consultations')}
                </Text>
                <FlatList
                    data={activeChatHistories}
                    keyExtractor={(item: any) => item.id}
                    renderItem={({ item }) => this.getItem(item, 'activeChats')}
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyList}>
                            {i18n.t('No active chats found')}
                        </Text>
                    )}
                />
                <Text style={styles.pageTitle}>
                    {i18n.t('Closed consultations')}
                </Text>
                <FlatList
                    data={inActiveChatHistories}
                    keyExtractor={(user: any) => user.id}
                    renderItem={({ item }) =>
                        this.getItem(item, 'inActiveChats')
                    }
                    ListEmptyComponent={() => (
                        <Text style={styles.emptyList}>
                            {i18n.t('No completed chats found')}
                        </Text>
                    )}
                />
            </ScrollView>
        );
    };

    getLeadView = (history: any, subType: any) => {
        let resView: any = <View />;
        const user =
            history.users.filter((u: UserInterface) => !u.isMidwife)[0] || {};

        switch (subType) {
            // case 'activeChats':
            // case 'inActiveChats':
            // case 'newChats':
            //     if (!remainingHrs || remainingHrs <= 0) {
            //         resView = (
            //             <>
            //                 <Text style={styles.dayColor}>
            //                     {history.msg &&
            //                         moment(history.msg.ct).format('DD')}
            //                 </Text>
            //                 <View style={styles.separator} />
            //                 <Text style={styles.monthColor}>
            //                     {history.msg &&
            //                         moment(history.msg.ct).format('MM')}
            //                 </Text>
            //             </>
            //         );
            //     } else {
            //         resView = (
            //             <>
            //                 <Text style={styles.remainingHrs}>
            //                     {remainingHrs}
            //                     <Text style={{ fontSize: 24 }}>t</Text>
            //                 </Text>
            //             </>
            //         );
            //     }
            //     break;
            // case 'onGoingChats':
            //     resView = (
            //         <FastImage
            //             source={getImgByName('timer_grey')}
            //             style={styles.sandTimerImg}
            //             resizeMode={FastImage.resizeMode.cover}
            //         />
            //     );
            //     break;
            // case 'completedChats':
            //     resView = (
            //         <FastImage
            //             source={getImgByName('correct_grey')}
            //             style={styles.correctImg}
            //             resizeMode={FastImage.resizeMode.cover}
            //         />
            //     );
            //     break;
            default:
                resView = (
                    <FastImage
                        source={
                            user.photoUrl ? { uri: user.photoUrl } : noUserImg
                        }
                        style={styles.avatar}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                );
                break;
        }
        return resView;
    };

    getItem = (item: any, subType?: any) => {
        const { componentId, currentUser, selectChatHistory } = this.props;
        const showMsg: boolean = !currentUser.isMidwife;
        const isPregnant: boolean = !currentUser.isMidwife;
        const history: any = item;
        let remainingHrs = 24;
        let statusStyle = styles.inActiveStatus;
        if (history.is_active) {
            if (currentUser.isMidwife) {
                if (history.mid && history.mid !== currentUser.id) {
                    return;
                }
                if (!(history.msg && currentUser.id === history.msg.sid)) {
                    if (history.msg) {
                        let mHr = 1000 * 60 * 60;
                        remainingHrs = Math.round(
                            24 + (history.msg.ct - new Date().getTime()) / mHr
                        );
                    }
                    statusStyle = styles.responseStatus;
                    if (remainingHrs <= 12 && remainingHrs > 6) {
                        statusStyle = styles.pendingStatus;
                    } else if (remainingHrs <= 6) {
                        statusStyle = styles.awaitingStatus;
                    }
                }
            } else {
                statusStyle =
                    history.msg && currentUser.id === history.msg.sid
                        ? styles.pendingStatus
                        : styles.responseStatus;
            }
        }
        return (
            <TouchableOpacity
                onPress={() => {
                    var _isAllowed = this.checkAllowed();
                    if (!_isAllowed) {
                        return;
                    }
                    selectChatHistory(history);
                    ChatScreen.startChatScreen(
                        componentId,
                        (onBackPressed: any) => {
                            this.chatBackPressed = onBackPressed;
                        }
                    );
                }}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={5}
                    cornerRadius={4}
                    style={styles.cardColor}>
                    <View style={styles.containerCard}>
                        <View style={statusStyle} />
                        {this.getLeadView(history, subType)}
                        <Text
                            numberOfLines={isPregnant ? 1 : 2}
                            style={
                                isPregnant
                                    ? styles.chatTitle
                                    : styles.chatMidwifeTitle
                            }>
                            {history.title}
                        </Text>
                        {showMsg && (
                            <Text numberOfLines={1} style={styles.chatDesc}>
                                {history.msg && history.msg.txt}
                            </Text>
                        )}
                        {!isPregnant && (
                            <View style={styles.midwivesView}>
                                <FlatList
                                    data={
                                        (history.users &&
                                            history.users
                                                .filter((i: any) => i.isMidwife)
                                                .slice(0, 4)) ||
                                        []
                                    }
                                    renderItem={({ item }: any) => (
                                        <FastImage
                                            style={styles.midwifeUserImg}
                                            source={
                                                item.photoUrl
                                                    ? { uri: item.photoUrl }
                                                    : noUserImg
                                            }
                                        />
                                    )}
                                    //Setting the number of column
                                    numColumns={2}
                                    keyExtractor={(item, index) =>
                                        index.toString()
                                    }
                                />
                            </View>
                        )}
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

    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.pop(componentId).catch();
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        chatHistory: appState.chatHistoryStore.chatHistory,
        chatTokens: appState.userStore.chatTokens,
        error: appState.chatHistoryStore.error,
        loading: appState.chatHistoryStore.loading,
        currentUser: appState.userStore.user,
        backLoading: appState.userStore.backLoading,
        loaderForSubscription:
            appState.userStore.loaderForSubscription || false,
        // subscriptionActive: appState.userStore.subscriptionActive,
        subscriptionActive: appState.userStore.user?.subscription?.active,
        checkingSubscriptionStatus:
            appState.userStore.checkingSubscriptionStatus
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    selectChatHistory: selectChatHistory,
    getAvailableTokens: getAvailableTokens,
    changeBackLoadingState: changeBackLoadingState
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(ChatHistoryScreen);
