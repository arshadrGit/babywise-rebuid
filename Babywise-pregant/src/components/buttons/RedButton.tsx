import {
    Dimensions,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle
} from 'react-native';
import React from 'react';
import { MAIN_COLOR, MAIN_COLOR_A50 } from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';

export const RedButton = (props: any) => {
    const { onPress, title, isEnable, style, textStyle } = props;
    return (
        <TouchableOpacity
            disabled={!isEnable}
            style={[
                styles.redButton,
                {
                    backgroundColor: isEnable ? MAIN_COLOR : MAIN_COLOR_A50,
                    ...style
                }
            ]}
            onPress={onPress}>
            <Text style={[styles.redButtonText, textStyle]}>{title}</Text>
        </TouchableOpacity>
    );
};

RedButton.defaultProps = {
    isEnable: true
};

interface Style {
    redButton: ViewStyle;
    redButtonText: TextStyle;
}

const { width } = Dimensions.get('window');
const styles = StyleSheet.create<Style>({
    redButton: {
        backgroundColor: MAIN_COLOR,
        width: width - 48,
        height: 48,
        marginTop: 20,
        marginBottom: 20,
        borderRadius: 4,
        bottom: 0,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center'
    },
    redButtonText: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 14,
        color: 'white'
    }
});
