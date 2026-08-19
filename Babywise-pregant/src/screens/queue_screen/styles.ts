import {Dimensions, ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {PRIMARY_COLOR, GRAY, TEXT_COLOR_BOTTOM_TABS, LIGHT_GRAY, AVATAR_BACKGROUND} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export interface Style {
    container: ViewStyle,
    formContainer: ViewStyle,
    cardColor: ViewStyle
    containerCard: ViewStyle
    avatar: ImageStyle,
    userName: TextStyle,
    userRole: TextStyle,
    rightArrow: ImageStyle,
    pageTitle: TextStyle,
    imgHeart: ImageStyle,
    titleEmpty: TextStyle,
    descriptionEmpty: TextStyle,
    termsText: TextStyle,
    contentContainer: ViewStyle,
    modalContainer: ViewStyle,
    modalContent: ViewStyle,
    modalTitleText: TextStyle,
    modalDescriptionText: TextStyle,
    modalButtonsContainer: ViewStyle
}

const {width} = Dimensions.get('window')
const isSmallScreen = width < 375

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center',
    },
    formContainer: {
        flex: 1,
        paddingTop: 30,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cardColor: {
        backgroundColor: 'white',
        marginHorizontal: 15,
        height: 72,
        marginBottom: 8
    },
    containerCard: {
        flex: 1,
        width: width - 46,
        height: '100%'
    },
    avatar: {
        height: 52,
        width: 52,
        left: 14,
        top: 10,
        alignSelf: 'center',
        position: 'absolute',
        borderRadius: 25,
        backgroundColor: AVATAR_BACKGROUND,
        borderColor: '#60B35E',
        borderWidth: 2,
    },
    userName: {
        left: 80,
        top: 15,
        fontSize: 16,
        ...getPlatformFont('roboto_bold'),
        color: GRAY,
        position: 'absolute',
        letterSpacing: 0.62,
    },
    userRole: {
        left: 80,
        bottom: 14,
        fontSize: 14,
        color: LIGHT_GRAY,
        position: 'absolute',
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 0.54
    },
    rightArrow: {
        height: 16,
        width: 9,
        right: 17,
        top: 28,
        alignSelf: 'center',
        position: 'absolute',
    },
    pageTitle: {
        marginLeft: 24,
        marginTop: 25,
        fontSize: 13,
        alignSelf: 'flex-start',
        textAlign: 'left',
        marginBottom: 24,
        ...getPlatformFont('roboto_medium'),
        color: TEXT_COLOR_BOTTOM_TABS,
    },
    imgHeart: {
        height: isSmallScreen ? 104 : 140,
        width: isSmallScreen ? 104 : 140,
        alignSelf: 'center',
    },
    titleEmpty: {
        fontSize: isSmallScreen ? 24 : 24,
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 38,
        height: 'auto',
        marginTop: isSmallScreen ? 15 : 37
    },
    descriptionEmpty: {
        fontSize: isSmallScreen ? 14 : 16,
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 25,
        height: 'auto',
        marginTop: 20,
        marginBottom: isSmallScreen ? 20 : 50,
    },
    termsText: {
        fontSize: 13,
        ...getPlatformFont('roboto_regular'),
        letterSpacing: 0,
        color: '#6a6964',
        lineHeight: 21,
        textAlign: 'center',
        marginHorizontal: 25,
        marginTop: isSmallScreen ? 0 : 20,
        height: 'auto',
    },
    contentContainer: {
        alignSelf: 'center'
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    modalContent: {
        width: 327,
        backgroundColor: 'white'
    },
    modalTitleText: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 18,
        lineHeight: 21,
        letterSpacing: 0.63,
        marginHorizontal: 16,
        marginTop: 24,
        color: 'black'
    },
    modalDescriptionText: {
        ...getPlatformFont('roboto_regular'),
        fontSize: 14,
        lineHeight: 21,
        letterSpacing: 0.49,
        marginHorizontal: 16,
        marginTop: 16,
        color: 'black',
        marginBottom: 8
    },
    modalButtonsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 16,
    }
})

export default styles