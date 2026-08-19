import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';

import { PRIMARY_COLOR } from '../../../appConstants';
import getPlatformFont from '../../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    imgHeart: ImageStyle;
    titleEmpty: TextStyle;
    descriptionEmpty: TextStyle;
    quitBtn: ViewStyle;
}

const { width } = Dimensions.get('window');
const isSmallScreen: boolean = width < 375;

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center'
    },
    imgHeart: {
        height: isSmallScreen ? 104 : 140,
        width: isSmallScreen ? 104 : 140,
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
        marginBottom: isSmallScreen ? 20 : 50
    },
    quitBtn: {
        marginTop: 0
    }
});

export default styles;
