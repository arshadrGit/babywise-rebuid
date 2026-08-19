import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';
import {
    PRIMARY_COLOR,
    GRAY,
    LIGHT_GRAY,
    AVATAR_BACKGROUND
} from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    formContainer: ViewStyle;
    cardColor: ViewStyle;
    containerCard: ViewStyle;
    avatar: ImageStyle;
    userName: TextStyle;
    userRole: TextStyle;
    rightArrow: ImageStyle;
    pageTitle: TextStyle;
    imgHeart: ImageStyle;
    titleEmpty: TextStyle;
    descriptionEmpty: TextStyle;
    contentContainer: ViewStyle;
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center'
    },
    formContainer: {
        flex: 1,
        paddingTop: 30,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cardColor: {
        marginTop: 24,
        backgroundColor: 'white',
        marginHorizontal: 15,
        marginBottom: 3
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
        borderWidth: 2
    },
    userName: {
        left: 80,
        top: 15,
        fontSize: 16,
        ...getPlatformFont('roboto_bold'),
        color: GRAY,
        position: 'absolute',
        letterSpacing: 0.62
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
        position: 'absolute'
    },
    pageTitle: {
        fontSize: 24,
        textAlign: 'center',
        alignSelf: 'center',
        ...getPlatformFont('roboto_bold'),
        color: 'black',
        marginTop: 30,
        marginHorizontal: 37
    },
    imgHeart: {
        height: 140,
        width: 140,
        alignSelf: 'center'
    },
    titleEmpty: {
        fontSize: 24,
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 38,
        height: 'auto',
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
        marginBottom: 15
    },
    contentContainer: {
        alignSelf: 'center'
    }
});

export default styles;
