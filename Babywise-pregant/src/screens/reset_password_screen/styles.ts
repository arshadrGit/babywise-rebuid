import {Dimensions, ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ERROR_COLOR, PRIMARY_COLOR, GRAY, TEXT_COLOR_GRAY, MAIN_COLOR} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export interface Style {
    container: ViewStyle,
    logoContainer: ViewStyle,
    errorContainer: ViewStyle,
    error: TextStyle,
    logoText: TextStyle,
    logoImage: ImageStyle,
    formContainer: ViewStyle,
    inputField: TextStyle,
    forgotBtn: ViewStyle,
    forgotBtnText: TextStyle,
    inputTitle: TextStyle,
    createAccountContainer: ViewStyle,
    createAccountText1: TextStyle,
    createAccountTextBtn: TextStyle
}

const {width} = Dimensions.get('window')

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    logoContainer: {
        marginTop: 60,
        justifyContent: 'center',
        alignItems: 'center',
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
        height: 60,
        marginBottom: -20
    },
    logoText: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 36,
        marginTop: 49,
        letterSpacing: 1.36,
        color: 'black'
    },
    logoImage: {
        top: 0,
        height: 99,
        width: 99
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
        color: MAIN_COLOR,
    },
    inputTitle: {
        marginTop: 20,
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        paddingLeft: 8,
        color: TEXT_COLOR_GRAY,
        width: width - 48
    },
    createAccountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
        height: 20
    },
    createAccountText1: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: TEXT_COLOR_GRAY
    },
    createAccountTextBtn: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: MAIN_COLOR
    }
})

export default styles