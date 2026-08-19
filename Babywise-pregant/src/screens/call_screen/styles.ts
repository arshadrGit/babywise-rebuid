import {StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ACCENT_COLOR, GRAY} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import {ImageStyle} from 'react-native-fast-image'

export interface Style {
    container: ViewStyle,
    callContainer: ViewStyle,
    welcome: TextStyle,
    button: ViewStyle,
    buttonText: TextStyle,
    localVideoContainer: ViewStyle,
    localVideo: ViewStyle,
    remoteVideo: ViewStyle,
    remoteVideoContainer: ViewStyle,
    optionButtonMute: ViewStyle,
    optionButtonEnd: ViewStyle,
    optionButtonFlip: ViewStyle,
    optionBtnText: TextStyle,
    waitingText: TextStyle,
    formContainer: ViewStyle,
    textTitle: TextStyle,
    textSubTitle: TextStyle,
    selfImagePlaceholder: ImageStyle,
    safeArea: ViewStyle,
    safeView: ViewStyle,
    buttonsContainer: ViewStyle,
    buttonContainer: ViewStyle,
    connectingContainer: ViewStyle,
    animatedAvatarContainer: ViewStyle,
    avatar: ImageStyle,
    connectingName: TextStyle,
    connecting: TextStyle,
    selfImagePlaceholderContainer: ViewStyle,
    userName: TextStyle,
    timer: TextStyle,
    selfImagePlaceholderMask: ImageStyle,
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    callContainer: {
        flex: 1,
        width: '100%',
        height: '100%'
    },
    welcome: {
        fontSize: 30,
        textAlign: 'center',
        color: '#373B4B',
        paddingTop: 40,
        ...getPlatformFont('jellee_roman')
    },
    button: {
        flex: 1,
        height: 50,
        marginHorizontal: 10,
        backgroundColor: '#7FB972',
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonText: {
        width: '100%',
        textAlign: 'center',
        color: 'white',
        fontSize: 25,
        ...getPlatformFont('jellee_roman')
    },
    localVideoContainer: {
        flex: 1,
        height: 125,
        width: 90,
        position: 'absolute',
        right: 15,
        top: 15,
        backgroundColor: GRAY,
        overflow: 'hidden'
    },
    localVideo: {
        flex: 1,
        height: '100%',
        width: '100%'
    },
    remoteVideo: {
        width: '100%',
        height: '100%',
    },
    remoteVideoContainer: {
        height: '100%',
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },
    optionButtonMute: {
        position: 'absolute',
        width: 60,
        height: 60,
        left: 15,
        bottom: 15,
        borderRadius: 100 / 2,
        backgroundColor: GRAY,
        justifyContent: 'center',
        alignItems: 'center'
    },
    optionButtonEnd: {
        position: 'absolute',
        width: 60,
        height: 60,
        bottom: 15,
        alignSelf: 'center',
        borderRadius: 100 / 2,
        backgroundColor: ACCENT_COLOR,
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionButtonFlip: {
        position: 'absolute',
        width: 60,
        height: 60,
        right: 15,
        bottom: 15,
        borderRadius: 100 / 2,
        backgroundColor: GRAY,
        justifyContent: 'center',
        alignItems: 'center'
    },
    optionBtnText: {
        fontSize: 12,
        color: 'white'
    },
    waitingText: {
        fontSize: 20,
        color: GRAY,
        textAlign: 'center',
    },
    textTitle: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 32,
        marginTop: 50,
        width: 300,
        textAlign: 'center',
        color: GRAY
    },
    textSubTitle: {
        ...getPlatformFont('jellee_roman'),
        fontSize: 17,
        marginTop: 50,
        paddingHorizontal: 25,
        width: 300,
        alignSelf: 'center',
        textAlign: 'center',
        color: GRAY
    },
    formContainer: {
        flex: 1,
        paddingTop: 50,
        alignItems: 'center',
        justifyContent: 'center'
    },
    selfImagePlaceholder: {
        position: 'absolute',
        width: '100%',
        height: '100%'
    },
    safeArea: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    safeView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonsContainer: {
        height: 'auto',
        flex: 1,
        marginHorizontal: 16,
        flexDirection: 'row',
        position: 'absolute',
        bottom: 15,
    },
    buttonContainer: {
        marginHorizontal: 22,
        flex: 1
    },
    connectingContainer: {
        alignItems: 'center',
        paddingBottom: 150
    },
    animatedAvatarContainer: {
        width: 130,
        height: 130,
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: 65
    },
    connectingName: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 18,
        lineHeight: 20,
        letterSpacing: 0,
        marginTop: 24,
        color: 'white'
    },
    connecting: {
        ...getPlatformFont('roboto_regular'),
        fontSize: 16,
        lineHeight: 20,
        letterSpacing: 0,
        marginTop: 12,
        color: 'white',
    },
    selfImagePlaceholderContainer: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundColor: '#000'
    },
    userName: {
        position: 'absolute',
        ...getPlatformFont('roboto_medium'),
        fontSize: 18,
        lineHeight: 20,
        color: 'white',
        top: 15,
        left: 24
    },
    timer: {
        position: 'absolute',
        ...getPlatformFont('roboto_regular'),
        fontSize: 16,
        lineHeight: 20,
        color: 'white',
        top: 45,
        left: 24
    },
    selfImagePlaceholderMask: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)'
    }
})

export default styles