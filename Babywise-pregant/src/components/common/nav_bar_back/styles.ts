import {StyleSheet, ViewStyle} from 'react-native'
import {ImageStyle} from 'react-native-fast-image'

export interface Style {
    container: ViewStyle,
    img: ImageStyle
    imgBack: ImageStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: 60,
        position: 'absolute',
        top: 0
    },
    img: {
        height: 35,
        width: 35,
        alignSelf: 'center'
    },
    imgBack: {
        height: 22,
        width: 40,
        position: 'absolute',
        left: 16
    }
})

export default styles