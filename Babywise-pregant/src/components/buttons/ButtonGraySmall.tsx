import {Text, TouchableOpacity} from 'react-native'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import React from 'react'
import {GRAY} from '../../appConstants'


interface Props {
    title: string
    marginTop?: number,
    onPress?: Function
}

export function ButtonGraySmall(props: Props) {
    const {marginTop, onPress, title} = props
    return (
        <TouchableOpacity style={{
            height: 30,
            width: 100,
            borderRadius: 25,
            marginTop: marginTop,
            justifyContent: 'center',
            alignSelf: 'center',
            alignItems: 'center',
        }} onPress={() => onPress()}
        >
            <Text style={{
                ...getPlatformFont('jellee_roman'),
                fontSize: 18,
                color: GRAY
            }}>
                {title}
            </Text>
        </TouchableOpacity>
    )
}