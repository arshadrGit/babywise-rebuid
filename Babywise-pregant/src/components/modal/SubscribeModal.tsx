import React, { ReactElement } from 'react';
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { LIGHT_GRAY, PRIMARY_COLOR } from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
import {
    ActivityIndicator,
    Modal,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import i18n from '../../assets/localization/i18n';
import { store } from '../../store/configureStore';

export interface Props {
    isVisible: boolean;
    checkingSubscriptionStatus: boolean;
    onUpgrade?: () => void;
    onClose?: () => void;
    myKey: string;
}

interface State {}

const initialState: State = {};
const defaultProps: Props = {
    isVisible: false,
    checkingSubscriptionStatus: false,
    onUpgrade: () => {},
    onClose: () => {},
    myKey: 'myKey'
};

class SubscribeModal extends React.Component<Props, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    render(): ReactElement<any> {
        const {
            isVisible,
            checkingSubscriptionStatus,
            onUpgrade,
            onClose,
            myKey
        } = this.props;
        const { user } = store.getState().userStore;
        return (
            <Modal transparent key={myKey} visible={isVisible && !user.isMidwife}>
                {!checkingSubscriptionStatus ? (
                    <View style={styles.subscriptionPopupBg}>
                        <View style={styles.subscriptionPopup}>
                            <Text style={styles.subscriptionPopupTitle}>
                                {i18n.t('Sorry')}
                            </Text>
                            <Text style={styles.subscriptionPopupDesc}>
                                {i18n.t('dont have access')}
                            </Text>
                            <TouchableOpacity
                                style={styles.upgradeBtn}
                                onPress={() => {
                                    onUpgrade && onUpgrade();
                                }}>
                                <Text style={styles.upgradeBtnTxt}>
                                    {i18n.t('Upgrade subscription')}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.closeBtn}
                                onPress={() => {
                                    onClose && onClose();
                                }}>
                                <Text style={styles.closeBtnTxt}>
                                    {'X'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <View style={styles.loaderView}>
                        <ActivityIndicator size={'large'} color={'#FFF'} />
                    </View>
                )}
            </Modal>
        );
    }
}

export default SubscribeModal;

interface Style {
    subscriptionPopupBg: ViewStyle;
    subscriptionPopup: ViewStyle;
    subscriptionPopupTitle: TextStyle;
    subscriptionPopupDesc: TextStyle;
    upgradeBtn: ViewStyle;
    upgradeBtnTxt: TextStyle;
    loaderView: ViewStyle;
    closeBtn: ViewStyle;
    closeBtnTxt: TextStyle;
}

const styles = StyleSheet.create<Style>({
    subscriptionPopupBg: {
        backgroundColor: '#0003',
        width: '100%',
        height: '100%',
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center'
    },
    subscriptionPopup: {
        padding: 10,
        backgroundColor: PRIMARY_COLOR,
        borderRadius: 10,
        alignItems: 'center',
        paddingTop: 20,
        marginHorizontal: 40
    },
    subscriptionPopupTitle: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 20,
        paddingBottom: 10
    },
    subscriptionPopupDesc: {
        marginHorizontal: 20,
        textAlign: 'center',
        ...getPlatformFont('quicksand_regular'),
        fontSize: 13
    },
    upgradeBtn: {
        marginVertical: 20,
        backgroundColor: '#f1b3c9',
        borderRadius: 5
    },
    upgradeBtnTxt: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 12,
        color: 'white',
        paddingVertical: 5,
        paddingHorizontal: 10,
        textTransform: 'uppercase'
    },
    loaderView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#00000050'
    },
    closeBtn: {
        backgroundColor: LIGHT_GRAY,
        borderRadius: 50,
        height: 25,
        width: 25,
        position: 'absolute',
        right: 10,
        top: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    closeBtnTxt: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 14,
        color: 'white'
    }
});
