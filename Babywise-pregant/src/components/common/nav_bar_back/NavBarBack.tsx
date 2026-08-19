import React, {ReactElement} from 'react'
import {TouchableOpacity, View} from 'react-native'
import {TOP_BAR_COMPONENT} from '../../../screens/registerScreens'
import FastImage from 'react-native-fast-image'
import getImgByName from '../../../assets/imgs/getImgByName'
import styles from './styles'

export interface Props {
    onPress: () => any,
    topMargin: number
}

interface State {
}

const initialState: State = {}
const defaultProps: Props = {
    onPress: () => {},
    topMargin: 0
}

class NavBarBack extends React.Component<Props, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    render(): ReactElement<any> {
        const {onPress, topMargin} = this.props
        return (
            <View
                key={TOP_BAR_COMPONENT}
                style={[styles.container, {marginTop: topMargin}]}>
                {/*<FastImage source={getImgByName('logo_no_bg')}*/}
                {/*style={styles.img}*/}
                {/*resizeMode={FastImage.resizeMode.stretch}/>*/}
                <TouchableOpacity
                    onPress={() => onPress()}
                    style={styles.imgBack}>

                    <FastImage source={getImgByName('left_arrow')}
                               style={{flex: 1}}
                               resizeMode={FastImage.resizeMode.contain}/>

                </TouchableOpacity>
            </View>
        )
    }
}

export default NavBarBack