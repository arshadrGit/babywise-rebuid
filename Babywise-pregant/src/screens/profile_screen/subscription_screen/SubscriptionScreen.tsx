import React from 'react';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../../utils/NavigationUtils';

import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { SUBSCRIPTION_SCREEN } from '../../registerScreens';
// @ts-ignore
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { UserInterface } from '../../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../../assets/imgs/getImgByName';
import i18n from '../../../assets/localization/i18n';
import { RedButton } from '../../../components/buttons/RedButton';
import NavBarBack from '../../../components/common/nav_bar_back/NavBarBack';
import { GrayButton } from '../../../components/buttons/GrayButton';
import RedeemCodeScreen from '../redeem_code/RedeemCodeScreen';
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: boolean;
    fromVideoConsultation?: boolean;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
    loading: boolean;
    chatTokens: any[];
    videoTokens: any[];
}

interface PropsFromDispatch {}

interface State {}

const initialState: State = {};

const defaultProps: Props = {
    componentId: ''
};

class SubscriptionScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    static startSubscriptionScreen(
        componentId: string,
        showModal = false,
        fromVideoConsultation = true
    ) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: SUBSCRIPTION_SCREEN,
                    passProps: {
                        showModal,
                        fromVideoConsultation
                    }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: SUBSCRIPTION_SCREEN,
                    passProps: {
                        showModal,
                        fromVideoConsultation
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    render() {
        const { componentId, showModal, fromVideoConsultation } = this.props;
        return (
            <SafeAreaView style={styles.container}>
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
                        {i18n.t(
                            `Oops, you've run out of ${
                                fromVideoConsultation ? 'video' : 'chat'
                            } consultations`
                        )}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t(
                            'Unfortunately, you have used your consultations'
                        )}
                    </Text>
                    {/* <RedButton
                        title={i18n.t('Redeem discount gift card')}
                        onPress={() =>
                            RedeemCodeScreen.startRedeemCodeScreen(
                                componentId,
                                showModal
                            )
                        }
                    /> */}
                    <GrayButton
                        style={styles.quitBtn}
                        title={i18n.t('Quit')}
                        onPress={this.onBackPressed}
                    />
                </ScrollView>
            </SafeAreaView>
        );
    }

    onBackPressed = () => {
        const { componentId, showModal } = this.props;
        if (showModal) {
            Navigation.dismissModal(componentId).catch();
        } else {
            Navigation.popToRoot(componentId).then(() => {
                Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                    bottomTabs: {
                        currentTabIndex: 1
                    }
                });
            }).catch();
        }
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.availableMidwifeStore.error || null,
        loading: appState.availableMidwifeStore.loading,
        chatTokens: appState.userStore.chatTokens || [],
        videoTokens: appState.userStore.videoTokens || []
    };
};

const mapDispatchToProps: PropsFromDispatch = {};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(SubscriptionScreen);
