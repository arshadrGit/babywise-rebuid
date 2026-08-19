import {Platform, TextStyle} from 'react-native'

export type FontName =
    'quicksand_bold'
    | 'quicksand_regular'
    | 'jellee_roman'
    | 'roboto_regular'
    | 'roboto_medium'
    | 'roboto_bold'

const getPlatformFont = (fontName: FontName): TextStyle => {
    let fontStyle: TextStyle = {}
    switch (fontName) {
        case 'jellee_roman':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'jellee_roman'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Jellee-Roman'
                }
            }
            break
        case 'quicksand_bold':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'quicksand_bold'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Quicksand-Bold'
                }
            }
            break
        case 'quicksand_regular':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'quicksand_regular'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Quicksand-Regular'
                }
            }
            break
        case 'roboto_regular':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'roboto_regular'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Roboto-Regular'
                }
            }
            break
        case 'roboto_medium':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'roboto_medium'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Roboto-Medium'
                }
            }
            break
        case 'roboto_bold':
            if (Platform.OS === 'android') {
                fontStyle = {
                    fontFamily: 'roboto_bold'
                }
            } else {
                fontStyle = {
                    fontFamily: 'Roboto-Bold'
                }
            }
            break
    }
    return fontStyle
}

export default getPlatformFont