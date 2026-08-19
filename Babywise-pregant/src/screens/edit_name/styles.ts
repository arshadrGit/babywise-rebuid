import {ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ERROR_COLOR, PRIMARY_COLOR, GRAY} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export interface Style {
    container: ViewStyle,
    logoContainer: ViewStyle,
    textTitle: TextStyle,
    textSubTitle: TextStyle,
    errorContainer: ViewStyle,
    error: TextStyle,
    logoImage: ImageStyle,
    formContainer: ViewStyle,
    inputField: TextStyle,
    uploadText: TextStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    uploadText: {
        color: PRIMARY_COLOR,
        fontSize: 13,
        position: 'absolute',
        bottom: 15,
        ...getPlatformFont('jellee_roman'),
        alignSelf: 'center'
    },
    logoContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: 100,
        marginTop: 40,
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
        width: 300,
        height: 60,
        marginBottom: -20
    },
    textTitle: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 24,
        marginTop: 50,
        width: 300,
        textAlign: 'center',
        color: GRAY
    },
    textSubTitle: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 19,
        marginTop: 30,
        paddingLeft: 20,
        width: 300,
        color: GRAY
    },
    logoImage: {
        top: 0,
        marginLeft: -18,
        height: 55,
        width: 55
    },
    formContainer: {
        flex: 1,
        paddingTop: 50,
        alignItems: 'center',
        justifyContent: 'center'
    },
    inputField: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 19,
        marginTop: 5,
        color: GRAY,
        height: 50,
        width: 300,
        borderRadius: 25,
        paddingLeft: 20,
        backgroundColor: 'white'
    }

})

export default styles