import {Platform, StyleSheet, TextStyle, ViewStyle, ImageStyle} from 'react-native'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import {PRIMARY_COLOR, ACTIVE_TINT, AVATAR_BACKGROUND, GRAY_2, LIGHT_GRAY} from '../../appConstants'

export interface Style {
    container: ViewStyle,
    cardView: ViewStyle,
    avatar: ImageStyle,
    name: TextStyle,
    userRole: TextStyle,
    descriptionTitle: TextStyle,
    descriptionText: TextStyle,
    endBtn: ViewStyle,
    answerBtn: ViewStyle,
    titleText: TextStyle
}

const getPlatformElevation = () => {
    return Platform.OS === 'ios' ? {zIndex: 100} : {elevation: 2}
}

//
const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    cardView: {
        backgroundColor: 'white',
        marginHorizontal: 15,
        height: 'auto',
        marginTop: 80,
        alignItems: 'center',
        marginBottom: 25,
        paddingTop: 30
    },

    avatar: {
        ...getPlatformElevation(),
        height: 130,
        width: 130,
        marginTop: 125,
        alignSelf: 'center',
        borderRadius: 65,
        position: 'absolute',
        backgroundColor: AVATAR_BACKGROUND
    },
    name: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 16,
        color: 'black',
        marginTop: 66,
        letterSpacing: 0.62,
    },
    userRole: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: LIGHT_GRAY,
        marginTop: 8,
        letterSpacing: 0.54,
    },
    descriptionTitle: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: 'black',
        marginTop: 24,
        width: '100%',
        paddingLeft: 24,
    },
    descriptionText: {
        ...getPlatformFont('roboto_regular'),
        fontSize: 14,
        color: GRAY_2,
        marginTop: 12,
        width: '100%',
        paddingLeft: 24,
        paddingRight: 24,
        marginBottom: 22
    },
    endBtn: {
        position: 'absolute',
        backgroundColor: 'red',
        height: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        bottom: 36,
        left: 62,
        width: 72,
    },
    answerBtn: {
        position: 'absolute',
        backgroundColor: ACTIVE_TINT,
        height: 72,
        width: 72,
        borderRadius: 36,
        alignItems: 'center',
        justifyContent: 'center',
        bottom: 36,
        right: 62,
    },
    titleText: {
        alignSelf: 'center',
        ...getPlatformFont('roboto_bold'),
        fontSize: 24,
        letterSpacing: 0.84,
        marginTop: 55,
        marginBottom: 28,
        color: 'black'
    }
})

export default styles