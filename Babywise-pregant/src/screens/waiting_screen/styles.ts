import {StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ImageStyle} from 'react-native-fast-image'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export interface Style {
    container: ViewStyle,
    imgHeart: ImageStyle,
    titleEmpty: TextStyle,
    descriptionEmpty: TextStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    imgHeart: {
        height: 140,
        width: 140,
        alignSelf: 'center',
    },
    titleEmpty: {
        height: 56,
        fontSize: 24,
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 38,
        marginTop: 37
    },
    descriptionEmpty: {
        fontSize: 16,
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 25,
        height: 'auto',
        marginTop: 24,
        marginBottom: 25,
    }
})

export default styles