import {ImageStyle, StyleSheet, TextStyle, ViewStyle} from 'react-native'
import {GRAY,PRIMARY_COLOR} from '../../appConstants'
import getPlatformFont from '../../assets/fonts/getFontByPlatform'

export interface Style {
    container: ViewStyle,
    versionContainer: ViewStyle,
    versionText: TextStyle,
    versionValue: TextStyle,
    logoImage: ImageStyle,
    appIconContainer: ViewStyle
    appIcon: ImageStyle
}

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: PRIMARY_COLOR
    },
    versionContainer: {
        flexDirection: 'row',
        marginBottom: 10
    },
    versionText: {
        ...getPlatformFont('roboto_regular'),
        textAlign: 'center',
        height: 'auto',
        fontSize: 20,
        marginTop: 35,
        color: GRAY
    },
    versionValue: {
        ...getPlatformFont('roboto_bold'),
        textAlign: 'center',
        height: 'auto',
        fontSize: 22,
        marginTop: 35,
        color: GRAY
    },
    logoImage: {
        top: 0,
        marginLeft: -18,
        height: 55,
        width: 55
    },
    appIconContainer: {
        height: 170,
        width: 170,
        backgroundColor: 'white',
        padding: 15,
        alignSelf: 'center',
        marginBottom: 75,
    },
    appIcon: {
        width: '100%',
        height: '100%'
    }
})

export default styles