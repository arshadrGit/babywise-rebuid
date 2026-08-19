/* eslint-disable no-restricted-syntax */
import React from 'react';
import { Text, View, TextInput } from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../../utils/NavigationUtils';

import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { REDEEM_CODE_SCREEN } from '../../registerScreens';
// @ts-ignore
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { UserInterface } from '../../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../../assets/imgs/getImgByName';
import i18n from '../../../assets/localization/i18n';
import { RedButton } from '../../../components/buttons/RedButton';
import NavBarBack from '../../../components/common/nav_bar_back/NavBarBack';
import Container from '../../../components/Container';
import { PRIMARY_COLOR, TEXT_COLOR_HINT } from '../../../appConstants';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import {
    getUser,
    useGiftCode,
    clearGiftCode
} from '../../../store/user/actions';
// @ts-ignore
import CardView from 'react-native-cardview';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: string;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
    loading: boolean;
    redeemCodeRes: any;
    chatTokens: any[];
    videoTokens: any[];
}

interface PropsFromDispatch {
    getUser: typeof getUser;
    useGiftCode: typeof useGiftCode;
    clearGiftCode: typeof clearGiftCode;
}

interface State {
    showError: boolean;
    redeemCode: string;
}

const initialState: State = {
    showError: false,
    redeemCode: ''
};

const defaultProps: Props = {
    componentId: ''
};

class RedeemCodeScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    purchaseUpdateSubscription: any;
    purchaseErrorListener: any;
    static startRedeemCodeScreen(componentId: string, showModal = false) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: REDEEM_CODE_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: REDEEM_CODE_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentDidMount() {
        const { clearGiftCode } = this.props;
        clearGiftCode();
    }

    onPress() {
        const { redeemCode } = this.state;
        const { redeemCodeRes, clearGiftCode } = this.props;
        if (redeemCodeRes !== false && redeemCodeRes !== null) {
            this.setState({ showError: false, redeemCode: '' }, clearGiftCode);
        } else if (!redeemCode.trim()) {
            this.setState({ showError: true });
        } else {
            const { useGiftCode } = this.props;
            this.setState({ showError: false }, () =>
                useGiftCode(redeemCode.trim())
            );
        }
    }

    render() {
        const { loading, redeemCodeRes } = this.props;
        const { redeemCode, showError } = this.state;
        return (
            <Container containerStyle={styles.container}>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <View style={styles.topbar}>
                    <NavBarBack onPress={this.onBackPressed} />
                </View>
                <View>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={[styles.imgHeart, { marginTop: 0 }]}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    {(showError || redeemCodeRes === false) && (
                        <Text style={styles.errorMsg}>
                            {i18n.t('DISCOUNT CODE REJECTED TRY AGAIN')}
                        </Text>
                    )}
                    {(redeemCodeRes === null || redeemCodeRes === false) && (
                        <CardView
                            key={'card'}
                            cardElevation={1}
                            cardMaxElevation={2}
                            cornerRadius={4}
                            style={styles.sourceCard}>
                            <Text style={styles.inputTitle}>
                                {i18n.t('Enter discount code or gift card')}
                            </Text>
                            <TextInput
                                placeholder={'XXXX XXXX XXXX XXXX'}
                                placeholderTextColor={TEXT_COLOR_HINT}
                                // keyboardType={'numeric'}
                                value={redeemCode}
                                style={styles.inputField}
                                onChangeText={txt =>
                                    this.setState({ redeemCode: txt })
                                }
                            />
                        </CardView>
                    )}
                    {redeemCodeRes !== null && redeemCodeRes !== false && (
                        <>
                            <Text style={styles.successMsg}>
                                {i18n.t('CONGRATULATIONS')}
                            </Text>
                            <Text style={styles.successMsgDesc}>
                                {i18n.t('Your discount code is approved')}
                            </Text>
                        </>
                    )}
                    <RedButton
                        title={i18n.t('Redeem code')}
                        onPress={this.onPress.bind(this)}
                    />
                </View>
            </Container>
        );
    }

    onBackPressed = () => {
        const { componentId, showModal } = this.props;
        if (showModal) {
            Navigation.dismissModal(componentId).catch();
        } else {
            Navigation.pop(componentId).catch();
        }
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.userStore.error || null,
        redeemCodeRes: appState.userStore.redeemCodeRes,
        loading: appState.userStore.loading,
        chatTokens: appState.userStore.chatTokens || [],
        videoTokens: appState.userStore.videoTokens || []
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getUser: getUser,
    useGiftCode: useGiftCode,
    clearGiftCode: clearGiftCode
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(RedeemCodeScreen);
