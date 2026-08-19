import {
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle,
    Dimensions,
    Platform
} from 'react-native';

import {
    GRAY,
    PRIMARY_COLOR,
    TEXT_COLOR_BOTTOM_TABS_SELECT,
    LIGHT_GRAY,
    MID_GRAY
} from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    formContainer: ViewStyle;
    versionContainer: ViewStyle;
    versionText: TextStyle;
    versionValue: TextStyle;
    logoImage: ImageStyle;
    appIconContainer: ViewStyle;
    appIcon: ImageStyle;
    containerCard: ViewStyle;
    redeemBtn: ViewStyle;
    subscribeBtn: ViewStyle;
    subscribeRedBtn: ViewStyle;
    noSubscribe: ViewStyle;
    commonCard: ViewStyle;
    subscribeTxt: TextStyle;
    redeemBtnTxt: TextStyle;
    rightArrow: ImageStyle;
    commonTitleRed: TextStyle;
    contactDetail: TextStyle;
    termsHere: TextStyle;
    availableTokenTxt: TextStyle;
    activationCodeInputBox: ViewStyle;
    activationCodeInput: ViewStyle;
    activationCodeBtn: ViewStyle;
    activationCodeBtnIcon: ImageStyle;
}
const { width } = Dimensions.get('window');

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    formContainer: {
        flex: 1,
        paddingTop: 10,
        alignItems: 'center',
        marginBottom: 50
        // justifyContent: 'center'
    },
    versionContainer: {
        flexDirection: 'row',
        marginBottom: 10
    },
    versionText: {
        ...getPlatformFont('roboto_regular'),
        textAlign: 'center',
        height: 'auto',
        fontSize: 20,
        marginTop: 5,
        color: GRAY
    },
    versionValue: {
        ...getPlatformFont('roboto_bold'),
        textAlign: 'center',
        height: 'auto',
        fontSize: 22,
        marginTop: 5,
        color: GRAY
    },
    logoImage: {
        top: 0,
        marginLeft: -18,
        height: 55,
        width: 55
    },
    appIconContainer: {
        height: 170,
        width: 170,
        backgroundColor: 'white',
        padding: 15,
        alignSelf: 'center',
        marginBottom: 30
    },
    appIcon: {
        width: '100%',
        height: '100%'
    },
    containerCard: {
        height: 'auto',
        width: width - 30
    },
    subscribeBtn: {
        height: undefined
        // flexDirection: 'row',
        // justifyContent: 'space-between'
    },
    noSubscribe: {
        marginTop: 25
    },
    subscribeRedBtn: {
        marginTop: 10,
        height: 35,
        width: Platform.OS === 'ios' ? 240 : 260
    },
    redeemBtn: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    commonCard: {
        backgroundColor: 'white',
        height: 64,
        marginBottom: 15
    },
    subscribeTxt: {
        marginHorizontal: 24,
        marginVertical: 10,
        color: LIGHT_GRAY,
        ...getPlatformFont('roboto_regular'),
        fontSize: 13,
        textAlign: 'center'
    },
    redeemBtnTxt: {
        textAlign: 'center',
        marginLeft: 12,
        marginRight: 12,
        marginTop: 24,
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 14
    },
    rightArrow: {
        height: 20,
        width: 20,
        marginRight: 20,
        alignSelf: 'center'
    },
    commonTitleRed: {
        position: 'absolute',
        left: 24,
        top: 24,
        color: TEXT_COLOR_BOTTOM_TABS_SELECT,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16
    },
    contactDetail: {
        ...getPlatformFont('roboto_regular'),
        textAlign: 'center',
        lineHeight: 22,
        fontSize: 16,
        marginTop: 20
    },
    termsHere: {
        color: TEXT_COLOR_BOTTOM_TABS_SELECT,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        marginTop: 10,
        marginBottom: 50
    },
    availableTokenTxt: {
        ...getPlatformFont('roboto_regular'),
        textAlign: 'center',
        fontSize: 16,
        marginTop: 25,
        marginBottom: -5
    },
    activationCodeInputBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 8,
        paddingTop: 0,
        marginHorizontal: 15,
        marginVertical: 5
    },
    activationCodeInput: {
        width: width - 125,
        height: 40,
        backgroundColor: PRIMARY_COLOR
    },
    activationCodeBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: MID_GRAY,
        width: 38,
        height: 38,
        marginTop: 8,
        borderRadius: 5
    },
    activationCodeBtnIcon: {
        width: 24,
        height: 20,
        resizeMode: 'stretch',
        transform: [{ rotate: '270deg' }]
    }
});

export default styles;
