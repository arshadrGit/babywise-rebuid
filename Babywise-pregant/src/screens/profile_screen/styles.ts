import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';

import {
    BACKGROUND_CARD_NUM,
    PRIMARY_COLOR,
    GRAY,
    TEXT_COLOR_BOTTOM_TABS_SELECT,
    TEXT_COLOR_GRAY,
    AVATAR_BACKGROUND,
    YELLOW_BG
} from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';

export interface Style {
    container: ViewStyle;
    formContainer: ViewStyle;
    userCard: ViewStyle;
    commonCard: ViewStyle;
    subscribeBtn: ViewStyle;
    statusCard: ViewStyle;
    sourceCard: ViewStyle;
    containerCard: ViewStyle;
    avatar: ImageStyle;
    name: TextStyle;
    imgButtonContainer: ViewStyle;
    imgButton: ImageStyle;
    shortDescription: TextStyle;
    shortDescriptionText: TextStyle;
    redeemBtnTxt: TextStyle;
    commonTitle: TextStyle;
    commonTitleRed: TextStyle;
    separator: ViewStyle;
    exDateText: TextStyle;
    exDateContainer: ViewStyle;
    titleCart: TextStyle;
    cartContainer: ViewStyle;
    cartNumContainer: ViewStyle;
    cartNum: TextStyle;
    cartTypeContainer: ViewStyle;
    exDateRight: ViewStyle;
    cartImg: ImageStyle;
    rightArrow: ImageStyle;
    trashIcon: ImageStyle;
    statusDescription: TextStyle;
    statusDescriptionContainer: ViewStyle;
    separatorInCart: ViewStyle;
    switchStyle: ViewStyle;
    switchContainer: ViewStyle;
    nameContainer: ViewStyle;
    roleText: TextStyle;
    addChildTitle: TextStyle;
    addChildBtn: ViewStyle;
    addChildBtnIcon: ImageStyle;
    addChildBtnTxt: ViewStyle;
    addChildForm: ViewStyle;
    addChildInput: TextStyle;
    addBtn: ViewStyle;
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    formContainer: {
        flex: 1,
        paddingTop: 10,
        alignItems: 'center',
        marginBottom: 50
        // justifyContent: 'center'
    },
    userCard: {
        backgroundColor: 'white',
        marginHorizontal: 15,
        height: 'auto',
        alignItems: 'center',
        marginBottom: 15
    },
    subscribeBtn: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    commonCard: {
        backgroundColor: 'white',
        height: 64,
        marginBottom: 15
    },
    sourceCard: {
        backgroundColor: 'white',
        height: 233,
        marginBottom: 15
    },
    containerCard: {
        height: 'auto',
        width: width - 30
    },
    avatar: {
        marginLeft: 24,
        marginTop: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: AVATAR_BACKGROUND
    },
    name: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 18,
        marginRight: 58,
        color: GRAY
    },
    imgButtonContainer: {
        position: 'absolute',
        top: 36,
        right: 24,
        width: 24,
        height: 24
    },
    imgButton: {
        width: 24,
        height: 24
    },
    redeemBtnTxt: {
        marginLeft: 24,
        marginTop: 24,
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 14
    },
    shortDescription: {
        marginLeft: 24,
        marginTop: 24,
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16
    },
    shortDescriptionText: {
        color: TEXT_COLOR_GRAY,
        marginLeft: 24,
        marginTop: 12,
        marginRight: 8,
        marginBottom: 24,
        ...getPlatformFont('roboto_regular'),
        fontSize: 14
    },
    commonTitle: {
        position: 'absolute',
        left: 24,
        top: 24,
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16
    },
    commonTitleRed: {
        position: 'absolute',
        left: 24,
        top: 24,
        color: TEXT_COLOR_BOTTOM_TABS_SELECT,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16
    },
    separator: {
        height: 1,
        width: width - 30,
        marginLeft: 15,
        marginRight: 15,
        backgroundColor: '#D3D0C6',
        marginBottom: 20,
        marginTop: 5
    },
    exDateText: {
        ...getPlatformFont('roboto_bold'),
        width: '100%',
        height: '100%',
        fontSize: 16,
        color: 'black',
        textAlign: 'center'
    },
    exDateContainer: {
        top: 13,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: BACKGROUND_CARD_NUM,
        width: 96,
        height: 35,
        backgroundColor: BACKGROUND_CARD_NUM,
        paddingTop: 7
    },
    titleCart: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 12,
        color: TEXT_COLOR_GRAY,
        top: 10,
        left: 0
    },
    cartContainer: {
        top: 64,
        left: 16,
        right: 16,
        bottom: 20,
        borderRadius: 4,
        paddingHorizontal: 16,
        borderWidth: 1,
        position: 'absolute',
        borderColor: BACKGROUND_CARD_NUM
    },
    cartNumContainer: {
        marginTop: 20,
        alignSelf: 'center',
        borderRadius: 4,
        borderWidth: 1,
        borderColor: BACKGROUND_CARD_NUM,
        width: '100%',
        height: 35,
        backgroundColor: BACKGROUND_CARD_NUM,
        paddingTop: 7
    },
    cartNum: {
        ...getPlatformFont('roboto_bold'),
        width: '100%',
        height: '100%',
        fontSize: 16,
        color: 'black',
        textAlign: 'center'
    },
    cartTypeContainer: {
        top: 13,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: BACKGROUND_CARD_NUM,
        width: 96,
        height: 35,
        backgroundColor: 'white'
    },
    exDateRight: {
        right: 0,
        position: 'absolute'
    },
    cartImg: {
        height: '100%',
        alignSelf: 'center'
    },
    rightArrow: {
        height: 20,
        width: 20,
        marginRight: 10,
        alignSelf: 'center'
    },
    trashIcon: {
        height: 20,
        width: 20,
        marginRight: 5,
        alignSelf: 'center'
    },
    statusCard: {
        backgroundColor: 'white',
        height: 120,
        marginBottom: 15
    },
    statusDescription: {
        ...getPlatformFont('roboto_regular'),
        fontSize: 14,
        paddingLeft: 24,
        color: TEXT_COLOR_GRAY,
        alignSelf: 'center'
    },
    statusDescriptionContainer: {
        flexDirection: 'row',
        height: 51
    },
    separatorInCart: {
        height: 1,
        marginLeft: 24,
        marginRight: 24,
        backgroundColor: '#D3D0C6'
    },
    switchStyle: {
        right: 24,
        alignSelf: 'center',
        position: 'absolute'
    },
    switchContainer: {
        flexDirection: 'row',
        height: 60,
        width: '100%'
    },
    nameContainer: {
        position: 'absolute',
        top: 24,
        left: 100,
        height: 60,
        width: 200,
        justifyContent: 'center'
    },
    roleText: {
        paddingTop: 8,
        ...getPlatformFont('roboto_medium'),
        fontSize: 14,
        color: TEXT_COLOR_GRAY
    },
    addChildBtn: {
        marginTop: 20,
        flexDirection: 'row',
        alignContent: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 30,
        paddingVertical: 10,
        backgroundColor: YELLOW_BG
    },
    addChildTitle: {
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 18,
        marginHorizontal: 20,
        marginBottom: 5
    },
    addChildBtnIcon: {
        height: 20,
        width: 20,
        marginRight: 20,
        alignSelf: 'center',
        transform: [{ rotateZ: '45deg' }]
    },
    addChildBtnTxt: {
        paddingLeft: 20,
        color: GRAY,
        ...getPlatformFont('roboto_medium'),
        fontSize: 16
    },
    addChildForm: {
        marginHorizontal: 30,
        backgroundColor: PRIMARY_COLOR,
        padding: 15,
        paddingTop: 5
    },
    addChildInput: {
        width: undefined,
        height: 40
    },
    addBtn: {
        width: 100,
        height: 30,
        marginTop: 10,
        marginBottom: 0,
        marginHorizontal: 5
    }
});

export default styles;
