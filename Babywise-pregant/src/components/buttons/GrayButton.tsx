import {Dimensions, StyleSheet, Text, TextStyle, TouchableOpacity, ViewStyle} from 'react-native'
import React from 'react'
import { MID_GRAY} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'



export const GrayButton = (props: any) => {
    const {onPress, title, isEnable, style} = props

    return(
        <TouchableOpacity
            onPress={onPress}
            disabled={!isEnable}
            style={[styles.grayButton, { ...style, borderColor: isEnable ? MID_GRAY: 'rgba(11, 11, 11, 0.15)'}]}>
            <Text style={styles.grayButtonText}>{title}</Text>
        </TouchableOpacity>
    )
}

GrayButton.defaultProps = {
    isEnable: true
}


interface Style {
    grayButton: ViewStyle,
    grayButtonText: TextStyle,
}

const {width} = Dimensions.get('window')
const styles = StyleSheet.create<Style>({
    grayButton: {
        backgroundColor: 'rgba(11, 11, 11, 0.15)',
        width: width - 48,
        height: 48,
        marginTop: 20,
        marginBottom: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: MID_GRAY,
        bottom: 0,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center'
    },
    grayButtonText: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 14,
        color: 'black'
    }
})