import {ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import {PRIMARY_COLOR, AVATAR_BACKGROUND, GRAY_2, LIGHT_GRAY} from '../../appConstants'

export interface Style {
    container: ViewStyle,
    cardView: ViewStyle,
    avatar: ImageStyle,
    name: TextStyle,
    userRole: TextStyle,
    descriptionTitle: TextStyle,
    descriptionText: TextStyle
}

// @ts-ignore
// @ts-ignore
const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    cardView: {
        backgroundColor: 'white',
        marginHorizontal: 15,
        height: 'auto',
        marginTop: 140,
        alignItems: 'center',
        marginBottom: 25,
        paddingTop: 30
    },
    avatar: {
        height: 130,
        zIndex: 100,
        width: 130,
        marginTop: 70,
        elevation: 2,
        backgroundColor: AVATAR_BACKGROUND,
        alignSelf: 'center',
        borderRadius: 65,
        position: 'absolute'
    },
    name: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 16,
        color: 'black',
        marginTop: 40,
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
    }
})

export default styles