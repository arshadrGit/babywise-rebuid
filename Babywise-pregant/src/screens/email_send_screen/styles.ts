import {Dimensions, ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ERROR_COLOR, PRIMARY_COLOR, GRAY} from '../../appConstants'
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
    textTitle: TextStyle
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
        width: width - 48,
        textAlign: 'center',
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
    textTitle: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 20,
        letterSpacing: 0.7,
        alignSelf: 'center',
        textAlign: 'center',
        marginTop: 36,
        marginHorizontal: 26,
        marginBottom: 16
    }
})

export default styles