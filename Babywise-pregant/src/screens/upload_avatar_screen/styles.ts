import {ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ERROR_COLOR, PRIMARY_COLOR, GRAY, GRAY_2} from '../../appConstants'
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
    uploadBtn: ViewStyle,
    uploadPhoto: ImageStyle,
    containedPhoto: ImageStyle,
    uploadText: TextStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    containedPhoto: {
        width: '100%',
        height: '100%',
        overflow: 'hidden'
    },
    uploadText: {
        color: PRIMARY_COLOR,
        fontSize: 13,
        position: 'absolute',
        bottom: 15,
        ...getPlatformFont('jellee_roman'),
        alignSelf: 'center'
    },
    uploadPhoto: {
        marginLeft: 35,
        marginRight: 25,
        marginVertical: 30,
        marginTop: 25,
        marginBottom: 35,
        width: 140,
        height: 140
    },
    uploadBtn: {
        width: 210,
        height: 210,
        borderRadius: 100,
        backgroundColor: GRAY_2,
        borderColor: GRAY,
        borderWidth: 5,
        marginTop: 30,
        alignSelf: 'center',
        overflow: 'hidden'
    },
    logoContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        height: 100,
        marginTop: 20,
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
        marginTop: 50,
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