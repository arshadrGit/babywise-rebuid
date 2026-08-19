import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';

import {
    PRIMARY_COLOR,
    TEXT_COLOR_GRAY,
    INPUT_BORDER_COLOR,
    GRAY,
    RED_BUTTON_COLOR
} from '../../../appConstants';
import getPlatformFont from '../../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    topbar: ViewStyle;
    imgHeart: ImageStyle;
    quitBtn: ViewStyle;
    inputField: TextStyle;
    inputTitle: TextStyle;
    errorMsg: TextStyle;
    successMsg: TextStyle;
    successMsgDesc: TextStyle;
    sourceCard: ViewStyle;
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
    topbar: {
        position: 'absolute',
        top: 0,
        left: 0
    },
    imgHeart: {
        height: isSmallScreen ? 104 : 140,
        width: isSmallScreen ? 104 : 140,
        alignSelf: 'center'
    },
    inputField: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        marginHorizontal: 24,
        marginTop: 8,
        marginBottom: 20,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        backgroundColor: 'white',
        height: 51,
        textAlign: 'center'
    },
    inputTitle: {
        marginTop: 24,
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        marginHorizontal: 24,
        color: TEXT_COLOR_GRAY,
        width: width - 48
    },
    errorMsg: {
        marginTop: 50,
        marginBottom: -35,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        marginHorizontal: 24,
        color: RED_BUTTON_COLOR,
        textAlign: 'center'
    },
    successMsg: {
        marginTop: 50,
        ...getPlatformFont('jellee_roman'),
        fontSize: 20,
        marginHorizontal: 24,
        color: 'black',
        textAlign: 'center'
    },
    successMsgDesc: {
        marginTop: 10,
        ...getPlatformFont('quicksand_regular'),
        fontSize: 18,
        marginHorizontal: 24,
        color: 'black',
        textAlign: 'center',
        marginBottom: 10
    },
    sourceCard: {
        backgroundColor: 'white',
        width: width - 32,
        marginTop: 50
    },
    quitBtn: {
        marginTop: 0
    }
});

export default styles;
