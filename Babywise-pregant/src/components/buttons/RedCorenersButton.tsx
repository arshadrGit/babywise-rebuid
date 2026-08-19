import {Dimensions, StyleSheet, Text, TextStyle, TouchableOpacity, ViewStyle} from 'react-native'
import React from 'react'
import {MAIN_COLOR} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export const RedCornersButton = (props: any) => {
    const {onPress, title, isEnable, style} = props

    return(
        <TouchableOpacity
            onPress={onPress}
            disabled={!isEnable}
            style={[styles.redButton, {...style}]}>
            <Text style={styles.redButtonText}>{title}</Text>
        </TouchableOpacity>
    )
}

RedCornersButton.defaultProps = {
    isEnable: true
}


interface Style {
    redButton: ViewStyle,
    redButtonText: TextStyle,
}

const {width} = Dimensions.get('window')
const styles = StyleSheet.create<Style>({
    redButton: {
        backgroundColor: 'white',
        width: width - 48,
        height: 48,
        marginTop: 20,
        marginBottom: 20,
        borderRadius: 4,
        borderColor: MAIN_COLOR,
        borderWidth: 1,
        bottom: 0,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center'
    },
    redButtonText: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 14,
        color: MAIN_COLOR
    }
})