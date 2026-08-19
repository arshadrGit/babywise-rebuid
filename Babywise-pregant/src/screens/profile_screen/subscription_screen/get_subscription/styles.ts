import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';

import {
    PRIMARY_COLOR,
    MID_GRAY,
    GRAY,
    PINKISH_RED
} from '../../../../appConstants';
import getPlatformFont from '../../../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    topbar: ViewStyle;
    imgHeart: ImageStyle;
    title: TextStyle;
    description: TextStyle;
    subscriptionTitle: TextStyle;
    subscriptionDescription: TextStyle;
    subscriptionTrial: TextStyle;
    subscriptionBtnTxt: TextStyle;
    subscriptionTnC: TextStyle;
    tnc: TextStyle;
    quitBtn: ViewStyle;
    subscriptionTitleNew: TextStyle;
    subscriptionDescNew: TextStyle;
    subscriptionTab: ViewStyle;
    subscriptionSelectedTab: ViewStyle;
    subscriptionActiveTab: ViewStyle;
    subscriptionDetail: ViewStyle;
    subscriptionDetailTitle: TextStyle;
    subscriptionDetailDesc: TextStyle;
    subscriptionPrice: ViewStyle;
    subscriptionAmt: TextStyle;
    subscriptionPer: TextStyle;
    subscriptionNote: TextStyle;
    subscriptionBtn: ViewStyle;
    subContainer: ViewStyle;
    subscriptionActiveBtn: ViewStyle;
    subscriptionBtnLabel: TextStyle;
    subscriptionActiveBtnLabel: TextStyle;
}

const { width } = Dimensions.get('window');
// console.log(height);

const isSmallScreen: boolean = width < 375;
const isBigScreen: boolean = width >= 450;

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center'
    },
    topbar: {
        position: 'absolute',
        top: 0,
        left: 0
    },
    imgHeart: {
        marginTop: isSmallScreen ? 20 : 50,
        height: isSmallScreen ? 104 : 140,
        width: isSmallScreen ? 104 : 140,
        alignSelf: 'center'
    },
    title: {
        fontSize: isSmallScreen ? 18 : 20,
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.84,
        color: 'black',
        textAlign: 'center',
        marginHorizontal: 38,
        height: 'auto',
        marginTop: isSmallScreen ? 15 : 37,
        marginBottom: 20
    },
    description: {
        fontSize: isSmallScreen ? 12 : 14,
        lineHeight: 20,
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 0.84,
        color: MID_GRAY,
        textAlign: 'center',
        marginHorizontal: 25,
        height: 'auto',
        marginBottom: 20
    },
    subscriptionTitle: {
        fontSize: isSmallScreen ? 24 : 30,
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 1.2,
        color: 'black',
        textAlign: 'center',
        height: 'auto',
        marginTop: isSmallScreen ? 15 : 37,
        marginHorizontal: isSmallScreen ? 40 : 70
    },
    subscriptionDescription: {
        fontSize: isSmallScreen ? 14 : 16,
        ...getPlatformFont('roboto_regular'),
        letterSpacing: 1.2,
        color: GRAY,
        textAlign: 'center',
        height: 'auto',
        marginTop: isSmallScreen ? 15 : 30,
        marginHorizontal: isSmallScreen ? 40 : 60
    },
    subscriptionTrial: {
        fontSize: isSmallScreen ? 18 : 20,
        lineHeight: 20,
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 1.2,
        color: 'black',
        textAlign: 'center',
        marginTop: isSmallScreen ? 10 : 20,
        marginHorizontal: isSmallScreen ? 40 : 60,
        height: 'auto'
    },
    subscriptionBtnTxt: {
        // textTransform: 'uppercase',
        fontSize: isSmallScreen ? 14 : 16,
        ...getPlatformFont('roboto_medium')
    },
    subscriptionTnC: {
        marginVertical: isSmallScreen ? 10 : 30,
        color: GRAY,
        textAlign: 'center',
        textTransform: 'uppercase',
        fontSize: isSmallScreen ? 14 : 16,
        ...getPlatformFont('roboto_bold')
    },
    quitBtn: {
        marginTop: 0,
        marginBottom: 0
    },
    tnc: {
        textDecorationLine: 'underline',
        textDecorationStyle: 'solid',
        textDecorationColor: GRAY
    },
    subscriptionTitleNew: {
        fontSize: isSmallScreen ? 15 : 18,
        ...getPlatformFont('quicksand_bold'),
        letterSpacing: 1,
        color: 'black',
        textAlign: 'center',
        marginTop: isSmallScreen ? 15 : 25,
        marginBottom: 10
    },
    subscriptionDescNew: {
        marginHorizontal: 20,
        letterSpacing: 0.5,
        fontSize: isSmallScreen ? 11 : 13,
        ...getPlatformFont('quicksand_bold'),
        textAlign: 'center',
        marginBottom: 15
    },
    subscriptionTab: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: PRIMARY_COLOR,
        marginVertical: 5,
        borderRadius: 10,
        padding: 10,
        borderBottomWidth: 0,
        shadowColor: PINKISH_RED,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 5,
        elevation: 3,
        width: '100%'
    },
    subscriptionSelectedTab: {
        backgroundColor: '#f7d3e0',
        color: '#fff'
    },
    subscriptionActiveTab: {
        // backgroundColor: '#8AFF8A',
        shadowColor: '#6fc5fb',
        backgroundColor: '#aed6f2'
    },
    subscriptionDetail: {
        maxWidth: isBigScreen ? '70%' : '60%'
    },
    subscriptionDetailTitle: {
        fontSize: isSmallScreen ? 13 : 15,
        ...getPlatformFont('quicksand_bold')
    },
    subscriptionDetailDesc: {
        paddingTop: 5,
        letterSpacing: 0.5,
        fontSize: isSmallScreen ? 11 : 13,
        ...getPlatformFont('quicksand_regular')
    },
    subscriptionPrice: {
        width: isBigScreen ? '30%' : '40%',
        alignItems: 'flex-end'
    },
    subscriptionAmt: {
        fontSize: isSmallScreen ? 14 : 16,
        marginBottom: 3,
        ...getPlatformFont('quicksand_bold')
    },
    subscriptionPer: {
        fontSize: isSmallScreen ? 10 : 12,
        ...getPlatformFont('quicksand_bold')
    },
    subscriptionNote: {
        fontSize: isSmallScreen ? 10 : 12,
        ...getPlatformFont('quicksand_regular'),
        margin: 15,
        textAlign: 'center'
    },
    subscriptionBtn: {
        margin: 15,
        marginTop: 20,
        backgroundColor: '#cee8fc',
        alignItems: 'center',
        borderRadius: 10
    },
    subscriptionBtnLabel: {
        fontSize: isSmallScreen ? 14 : 16,
        ...getPlatformFont('quicksand_bold'),
        color: '#fafafa',
        paddingVertical: 10
    },
    subscriptionActiveBtnLabel: {
        color: '#fff'
    },
    subscriptionActiveBtn: {
        backgroundColor: '#6fc5fb'
    },
    subContainer: {
        paddingHorizontal: 15
    }
});

export default styles;
