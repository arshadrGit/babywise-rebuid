import { Dimensions, StyleSheet, TextStyle, ViewStyle } from 'react-native';

import {
    INPUT_BORDER_COLOR,
    MAIN_COLOR,
    PRIMARY_COLOR,
    GRAY,
    TEXT_COLOR_GRAY
} from '../../../appConstants';
import getPlatformFont from '../../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    formContainer: ViewStyle;
    inputField: TextStyle;
    inputFieldHalf: TextStyle;
    inputTitle: TextStyle;
    inputTitleHalf: TextStyle;
    redButton: ViewStyle;
    redButtonText: TextStyle;
    dualRow: ViewStyle;
    sourceCard: ViewStyle;
}

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        height: height,
        backgroundColor: PRIMARY_COLOR
    },
    formContainer: {
        flex: 1,
        paddingTop: 30,
        alignItems: 'center'
    },
    inputField: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        marginHorizontal: 24,
        marginTop: 8,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        backgroundColor: 'white',
        height: 51,
        textAlign: 'center'
    },
    inputFieldHalf: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        width: 100,
        marginHorizontal: 24,
        height: 51,
        borderRadius: 4,
        marginTop: 8,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        marginBottom: 24,
        backgroundColor: 'white',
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
    inputTitleHalf: {
        marginTop: 24,
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        paddingLeft: 24,
        color: TEXT_COLOR_GRAY,
        width: width / 2
    },
    redButton: {
        backgroundColor: MAIN_COLOR,
        width: width - 48,
        height: 48,
        marginTop: 25,
        borderRadius: 4,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center'
    },
    redButtonText: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 14,
        color: 'white'
    },
    dualRow: {
        flexDirection: 'row',
        width: width - 48
    },
    sourceCard: {
        backgroundColor: 'white',
        width: width - 32
    }
});

export default styles;
