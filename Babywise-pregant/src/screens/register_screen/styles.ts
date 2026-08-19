import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';
import {
    ERROR_COLOR,
    PRIMARY_COLOR,
    GRAY,
    TEXT_COLOR_GRAY,
    MAIN_COLOR,
    MID_GRAY,
    LIGHT_PRIMARY_COLOR,
    LIGHT_GRAY,
    ACTIVE_TINT,
    ACTIVE_TRACK
} from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';

export interface Style {
    bgContainer: ImageStyle;
    container: ViewStyle;
    logoContainer: ViewStyle;
    errorContainer: ViewStyle;
    error: TextStyle;
    logoText: TextStyle;
    descriptionText: TextStyle;
    aboveSubscriptionBtnTxt: TextStyle;
    subscriptionBtnSmallTxt: TextStyle;
    subscriptionBtnTxt: TextStyle;
    logoImage: ImageStyle;
    formContainer: ViewStyle;
    inputField: TextStyle;
    forgotBtn: ViewStyle;
    forgotBtnText: TextStyle;
    inputTitle: TextStyle;
    signInContainer: ViewStyle;
    signInText1: TextStyle;
    signInTextBtn: TextStyle;
    termsView: ViewStyle;
    activationCodeBox: ViewStyle;
    verifyActivationCodeBox: ViewStyle;
    activationCodeInputBox: ViewStyle;
    activationCodeInput: ViewStyle;
    activationCodeTitle: TextStyle;
    activationCodeIcon: ImageStyle;
    activationCodeBtn: ViewStyle;
    activationCodeBtnIcon: ImageStyle;
}
const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const styles = StyleSheet.create<Style>({
    bgContainer: {
        position: 'absolute',
        backgroundColor: PRIMARY_COLOR,
        width: '100%',
        height: '100%',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
    },
    container: {
        flex: 1
    },
    logoContainer: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    error: {
        ...getPlatformFont('jellee_roman'),
        position: 'absolute',
        bottom: 0,
        right: 0,
        fontSize: 13,
        textAlign: 'right',
        textAlignVertical: 'bottom',
        color: ERROR_COLOR
    },
    errorContainer: {
        width: width - 48,
        height: isSmallScreen ? 20 : 30,
        marginBottom: -20
    },
    logoText: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: isSmallScreen ? 32 : 36,
        marginTop: isSmallScreen ? 10 : 20,
        letterSpacing: 1,
        color: 'black'
    },
    descriptionText: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: isSmallScreen ? 12 : 15,
        textAlign: 'center',
        marginTop: isSmallScreen ? 10 : 15,
        marginHorizontal: isSmallScreen ? 20 : 30,
        letterSpacing: 1,
        color: 'black'
    },
    aboveSubscriptionBtnTxt: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: isSmallScreen ? 10 : 12,
        textAlign: 'center',
        marginTop: isSmallScreen ? 15 : 20,
        marginBottom: isSmallScreen ? -5 : -10,
        marginHorizontal: isSmallScreen ? 30 : 50,
        letterSpacing: 0.5,
        color: 'black'
    },
    subscriptionBtnSmallTxt: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: isSmallScreen ? 10 : 12,
        textAlign: 'center',
        letterSpacing: 0.5,
        color: 'white'
    },
    subscriptionBtnTxt: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: isSmallScreen ? 13 : 16,
        textAlign: 'center',
        color: 'white'
    },
    logoImage: {
        top: 0,
        height: isSmallScreen ? 79 : 99,
        width: isSmallScreen ? 79 : 99
    },
    formContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    inputField: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 20,
        marginTop: 25,
        color: GRAY,
        height: 50,
        width: 300,
        borderRadius: 25,
        paddingLeft: 20,
        backgroundColor: 'white'
    },
    forgotBtn: {
        marginTop: 16
    },
    forgotBtnText: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: MAIN_COLOR
    },
    inputTitle: {
        marginTop: isSmallScreen ? 10 : 20,
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        paddingLeft: 8,
        color: TEXT_COLOR_GRAY,
        width: width - 48
    },
    signInContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        height: 20,
        marginBottom: 20
    },
    signInText1: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        lineHeight: 20,
        color: TEXT_COLOR_GRAY
    },
    signInTextBtn: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: MAIN_COLOR
    },
    termsView: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: isSmallScreen ? 10 : 20,
        width: width - 48
    },
    activationCodeBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 8,
        paddingHorizontal: 16,
        backgroundColor: MID_GRAY,
        margin: 24,
        marginBottom: 0,
        width: width - 48
    },
    verifyActivationCodeBox: {
        backgroundColor: ACTIVE_TRACK
    },
    activationCodeTitle: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: LIGHT_PRIMARY_COLOR
    },
    activationCodeIcon: {
        width: 20,
        height: 16,
    },
    activationCodeInputBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: width - 48,
        padding: 8,
        paddingTop: 0,
        marginHorizontal: 24,
        backgroundColor: LIGHT_GRAY
    },
    activationCodeInput: {
        width: width - 120
    },
    activationCodeBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: MID_GRAY,
        width: 50,
        height: 50,
        marginTop: 8,
        borderRadius: 5
    },
    activationCodeBtnIcon: {
        width: 40,
        height: 30,
        resizeMode: 'stretch',
        transform: [{ rotate: '270deg' }]
    }
});

export default styles;
