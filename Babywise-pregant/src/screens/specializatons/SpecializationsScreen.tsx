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
import { SPECIALIZATIONS_SCREEN } from '../registerScreens';
// @ts-ignore
import CardView from 'react-native-cardview';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import i18n from '../../assets/localization/i18n';
import { TopBarComponent } from '../../components/TopBarComponent';
import { Specialization } from '../../network/data/Specialization';
import { getAvailableSpecs, selectSpec } from '../../store/spec/actions';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
// @ts-ignore
import QueueScreen, { startQueueScreen } from '../queue_screen/QueueScreen';
import getImgByName from '../../assets/imgs/getImgByName';
import FastImage from 'react-native-fast-image';
import { isDanishNow } from '../../utils/Utils';
import { UserInterface } from '../../network/data/UserInterface';
import { getUser, changeBackLoadingState } from '../../store/user/actions';
import { PRIMARY_COLOR, SUBSCRIPTION_PACKAGES } from '../../appConstants';
import SubscriptionNewScreen from '../profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import SubscribeModal from '../../components/modal/SubscribeModal';
import Spinner from 'react-native-loading-spinner-overlay';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    specs: Specialization[];
    error: string | null | undefined;
    loading: boolean;
    backLoading: boolean;
    currentUser: UserInterface;
    loaderForSubscription: boolean;
    subscriptionActive: boolean;
    checkingSubscriptionStatus: boolean;
}

interface PropsFromDispatch {
    getAvailableSpecs: typeof getAvailableSpecs;
    selectSpec: typeof selectSpec;
    getUser: typeof getUser;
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

class SpecializationsScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    static startSpecializationsScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: SPECIALIZATIONS_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount(): void {
        const { getUser, getAvailableSpecs } = this.props;
        getAvailableSpecs();
        getUser();
        this.checkAllowed();
    }

    checkAllowed() {
        const { currentUser, componentId, specs, subscriptionActive, changeBackLoadingState } = this.props;
        changeBackLoadingState(false);
        // if ((subscriptionActive && currentUser?.subscription?.last_transaction?.productId === SUBSCRIPTION_PACKAGES[2])) {
        if ((subscriptionActive && currentUser?.subscription?.subscription_id === SUBSCRIPTION_PACKAGES[2])) {
            if (currentUser.isMidwife) {
                startQueueScreen(componentId);
            } else if (specs.length === 1) {
                const { selectSpec, componentId } = this.props;
                const spec = specs[0];
                selectSpec(spec.id);
                // @ts-ignore
                QueueScreen.startQueueScreen(componentId);
            }
            return true;
        } else {
            this.setState({
                showSubscriptionPopup: true
            });
            return false;
        }
    }

    // shouldComponentUpdate(
    //     nextProps: Readonly<Props & PropsFromState & PropsFromDispatch>
    // ): boolean {
    //     return (
    //         (this.props.specs !== [] && this.props.specs !== nextProps.specs) ||
    //         this.props.currentUser.isMidwife !== nextProps.currentUser.isMidwife
    //     );
    // }

    componentDidUpdate(): void {
        this.props.changeBackLoadingState(false)
        // const { currentUser, componentId, specs } = this.props;
        // if (currentUser.isMidwife) {
        //     startQueueScreen(componentId);
        // } else if (specs.length === 1) {
        //     const { selectSpec, componentId } = this.props;
        //     const spec = specs[0];
        //     selectSpec(spec.id);
        //     // @ts-ignore
        //     QueueScreen.startQueueScreen(componentId);
        // }
    }

    render() {
        const { specs, currentUser, componentId, loaderForSubscription,
            checkingSubscriptionStatus, backLoading } = this.props;
        const { showSubscriptionPopup } = this.state;
        return (
            <SafeAreaView style={styles.container}>
                <ScrollView
                    style={{
                        marginTop: -50,
                        paddingTop: 50,
                        paddingBottom: 100
                    }}>
                    <View>
                        <Spinner visible={backLoading} color={PRIMARY_COLOR} />
                        <View style={{ height: 60 }}>
                            <TopBarComponent onPress={this.onBackPressed} />
                        </View>
                        <Text style={styles.pageTitle}>
                            {i18n.t('Choose a specialist to connect with')}
                        </Text>
                        <FlatList
                            keyExtractor={spec => spec.id}
                            data={specs}
                            renderItem={this.getItem}
                        />
                        <View style={{ height: 155 }} />
                    </View>
                </ScrollView>
                <SubscribeModal
                    myKey={'SpecializationSubscribeModal'}
                    isVisible={this.state.showSubscriptionPopup}
                    checkingSubscriptionStatus={checkingSubscriptionStatus}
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
        const spec: Specialization = obj.item;
        const isDanish = isDanishNow();
        return (
            <TouchableOpacity
                onPress={() => {
                    var _isAllowed = this.checkAllowed();
                    if (!_isAllowed) {
                        return;
                    }
                    const { selectSpec, componentId } = this.props;
                    selectSpec(spec.id);
                    // @ts-ignore
                    QueueScreen.startQueueScreen(componentId);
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
                                ? spec.description_da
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
    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.pop(componentId).catch();
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        specs: appState.specStore.specs,
        error: appState.specStore.error,
        loading: appState.specStore.loading,
        backLoading: appState.userStore.backLoading,
        currentUser: appState.userStore.user,
        loaderForSubscription:
            appState.userStore.loaderForSubscription || false,
        // subscriptionActive: appState.userStore.subscriptionActive,
        subscriptionActive: appState.userStore?.user?.subscription?.active,
        checkingSubscriptionStatus:
            appState.userStore.checkingSubscriptionStatus,
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getAvailableSpecs: getAvailableSpecs,
    selectSpec: selectSpec,
    getUser: getUser,
    changeBackLoadingState: changeBackLoadingState
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(SpecializationsScreen);
