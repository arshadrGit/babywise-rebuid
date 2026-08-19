import {StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {ImageStyle} from 'react-native-fast-image'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import {TEXT_COLOR_GRAY} from '../../appConstants'

export interface Style {
    container: ViewStyle,
    containerNotCentered: ViewStyle,
    imgHeart: ImageStyle,
    titleEmpty: TextStyle,
    descriptionEmpty: TextStyle,
    cardView: ViewStyle,
    cardViewContainer: ViewStyle,
    receiptTitle: TextStyle,
    consultationDateTitle: TextStyle,
    horizontalDataContainer: ViewStyle,
    largeRow: ViewStyle,
    row: ViewStyle,
    dataTitle: TextStyle,
    dataText: TextStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    containerNotCentered: {
        flex: 1,
        alignItems: 'center'
    },
    imgHeart: {
        height: 140,
        width: 140,
        alignSelf: 'center',
    },
    titleEmpty: {
        fontSize: 24,
        height: 'auto',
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
        marginTop: 20,
        marginBottom: 15,
    },
    cardView: {
        height: 184,
        width: 'auto',
        backgroundColor: 'white',
        marginTop: 36
    },
    cardViewContainer: {
        flex: 1
    },
    receiptTitle: {
        ...getPlatformFont('roboto_medium'),
        color: 'black',
        fontSize: 18,
        marginTop: 36,
        marginLeft: 24
    },
    consultationDateTitle: {
        ...getPlatformFont('roboto_medium'),
        color: TEXT_COLOR_GRAY,
        fontSize: 12,
        marginTop: 8,
        marginLeft: 24
    },
    horizontalDataContainer: {
        marginTop: 24,
        flexDirection: 'row',
        marginHorizontal: 24
    },
    largeRow: {
        flex: 2
    },
    row: {
        flex: 1
    },
    dataTitle: {
        ...getPlatformFont('roboto_medium'),
        color: TEXT_COLOR_GRAY,
        fontSize: 12,
    },
    dataText: {
        ...getPlatformFont('roboto_regular'),
        color: 'black',
        fontSize: 16,
        marginTop: 8,
    }
})

export default styles