import {Dimensions, ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {
    PRIMARY_COLOR,
    TEXT_COLOR_BOTTOM_TABS_SELECT,
    TEXT_COLOR_GRAY, AVATAR_BACKGROUND
} from '../../../appConstants'
import getPlatformFont from '../../../assets/fonts/getFontByPlatform'


export interface Style {
    container: ViewStyle,
    formContainer: ViewStyle,
    avatar: ImageStyle,
    inputTitle: TextStyle,
    photoBtn: TextStyle,
    photoBtnImg: TextStyle,
    avatarContainer: TextStyle
}

const {width, height} = Dimensions.get('window')

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        height: height,
         backgroundColor: PRIMARY_COLOR
    },
    formContainer: {
        flex: 1,
        paddingTop: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatar: {
        position: 'absolute',
        backgroundColor: AVATAR_BACKGROUND,
        top: 0,
        width: 130,
        height: 130,
        borderRadius: 65,
    },
    inputTitle: {
        marginTop: 24,
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        paddingLeft: 8,
        color: TEXT_COLOR_GRAY,
        width: width - 48
    },
    photoBtn: {
        position: 'absolute',
        bottom: 0,
        width: 35,
        height: 35,
        backgroundColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center'
    },
    photoBtnImg: {
        width: 20,
        height: 20
    },
    avatarContainer: {
        marginTop: 5,
        height: 145,
        width: 130,
        alignItems: 'center',
        justifyContent: 'center'
    }
})

export default styles