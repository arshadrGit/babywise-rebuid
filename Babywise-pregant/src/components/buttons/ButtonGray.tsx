import {Text, TouchableOpacity} from 'react-native'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'
import React from 'react'
import {GRAY} from '../../appConstants'


interface Props {
    title: string
    marginTop?: number,
    onPress?: Function
}
export function ButtonGray(props: Props) {
    const {marginTop, onPress, title} = props
    return (
        <TouchableOpacity style={{
            height: 50,
            width: 300,
            borderRadius: 25,
            marginTop: marginTop,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: GRAY,
            borderWidth: 1,
            borderColor: '#21232d'
        }} onPress={() => onPress()}
        >
            <Text style={{
                ...getPlatformFont('jellee_roman'),
                fontSize: 22,
                color: 'white'
            }}>
                {title}
            </Text>
        </TouchableOpacity>
    )
}