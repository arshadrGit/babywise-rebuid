import React from 'react'
import {View, SafeAreaView, Text} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getDefaultOptions} from '../../utils/NavigationUtils'
import styles from './styles'
import {Navigation} from 'react-native-navigation'
import {NOT_IMPLEMENTED_SCREEN} from '../registerScreens'
import i18n from '../../assets/localization/i18n'
import DeviceInfo from 'react-native-device-info'
// @ts-ignore
import CardView from 'react-native-cardview'
import FastImage from 'react-native-fast-image'
import getImgByName from '../../assets/imgs/getImgByName'

const img = getImgByName('logo_no_bg')

class NotImplementedScreen extends React.PureComponent {
    static startNotImplamentedScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: NOT_IMPLEMENTED_SCREEN
            }
        })
    }

    static options(): Options {
        return getDefaultOptions('no hurt')
    }

    render() {
        return (
            <SafeAreaView style={styles.container}>
                <View style={{alignSelf: 'center'}}>
                </View>
                <View style={styles.versionContainer}>
                    <Text style={styles.versionText}>{`${i18n.t('Version')}: `}</Text>
                    <Text
                        style={styles.versionValue}>{`${DeviceInfo.getVersion()} (${DeviceInfo.getBuildNumber()})`}</Text>
                </View>
                <CardView
                    cardElevation={5}
                    cardMaxElevation={5}
                    cornerRadius={15}
                    style={styles.appIconContainer}>
                    <FastImage source={img}
                               style={styles.appIcon}
                               resizeMode={FastImage.resizeMode.stretch}/>
                </CardView>
            </SafeAreaView>
        )
    }
}

export default NotImplementedScreen