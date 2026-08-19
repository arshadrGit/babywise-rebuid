import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
import { LIGHT_GRAY, MID_GRAY, PRIMARY_COLOR } from '../../appConstants';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

export interface Style {
    bgContainer: ImageStyle;
    container: ViewStyle;
    mainContainer: ViewStyle;
    loginBtn: ViewStyle;
    logoImg: ImageStyle;
    logoText: TextStyle;
    hrText: TextStyle;
    hrView: ViewStyle;
    hr: ViewStyle;
    descriptionText: TextStyle;
}

const styles = StyleSheet.create<Style>({
    bgContainer: {
        position: 'absolute',
        backgroundColor: PRIMARY_COLOR,
        width: '100%',
        height: '100%',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
    },
    container: {
        flex: 1
    },
    mainContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    logoImg: {
        width: width / 2.5,
        height: width / 2.5
    },
    logoText: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: isSmallScreen ? 32 : 36,
        marginTop: isSmallScreen ? 10 : 20,
        letterSpacing: 1,
        color: 'black'
    },
    descriptionText: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: isSmallScreen ? 14 : 18,
        marginTop: isSmallScreen ? 5 : 10,
        marginBottom: isSmallScreen ? 80 : 110,
        color: 'black'
    },
    hrText: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: isSmallScreen ? 13 : 15,
        paddingHorizontal: isSmallScreen ? 14 : 16,
        color: MID_GRAY
    },
    hrView: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    hr: {
        width: width / 3,
        height: 1,
        backgroundColor: LIGHT_GRAY
    },
    loginBtn: {
        backgroundColor: LIGHT_GRAY
    }
});

export default styles;
