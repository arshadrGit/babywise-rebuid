import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle,
    Platform
} from 'react-native';

import {
    PRIMARY_COLOR,
    GRAY,
    LIGHT_GRAY,
    AVATAR_BACKGROUND
} from '../../appConstants';
import * as color from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
import { isAndroid15OrGreater } from '../../utils/Android15SafeAreaUtils';

export interface Style {
    container: ViewStyle;
    containerCard: ViewStyle;
    cardColor: ViewStyle;
    avatar: ImageStyle;
    chatTitle: TextStyle;
    chatDesc: TextStyle;
    rightArrow: ImageStyle;
    pageTitle: TextStyle;
    emptyList: TextStyle;
    responseStatus: ViewStyle;
    pendingStatus: ViewStyle;
    inActiveStatus: ViewStyle;
    awaitingStatus: ViewStyle;
    remainingHrs: TextStyle;
    separator: ViewStyle;
    dayColor: TextStyle;
    monthColor: TextStyle;
    newChatBtn: ViewStyle;
    newChatBtnTxt: TextStyle;
    enterTopic: ViewStyle;
    enterTopicTxt: TextStyle;
    chatTxtBox: ViewStyle;
    chatContainer: ViewStyle;
    messages: ViewStyle;
    bottomContainer: ViewStyle;
    marginBottom0: ViewStyle;
    selectImgBtn: ViewStyle;
    inputBar: ViewStyle;
    textBox: TextStyle;
    sendButton: ViewStyle;
    defaultAvatar: ImageStyle;
    nameTxt: TextStyle;
    nameRightTxt: TextStyle;
    updatedAt: TextStyle;
    sendTxt: TextStyle;
    bottomBtn: ViewStyle;
    bottomInActiveBtn: ViewStyle;
    bottomBtnTxt: TextStyle;
    inActiveBottomBtnTxt: TextStyle;
    messageBubble: ViewStyle;
    messageRightBubble: ViewStyle;
    messageConatiner: ViewStyle;
    messageRightConatiner: ViewStyle;
    messageBubbleText: TextStyle;
    messageBubbleImg: ImageStyle;
    filterChatBox: ViewStyle;
    filterChatInput: TextStyle;
    downArrowWhite: ImageStyle;
    chatMidwifeTitle: TextStyle;
    sandTimerImg: ImageStyle;
    correctImg: ImageStyle;
    midwivesView: ViewStyle;
    midwifeUserImg: ImageStyle;
    pictureIcon: ImageStyle;
    cameraIcon: ImageStyle;
    viewImage: ViewStyle;
    viewImageCloseBtn: ViewStyle;
    viewImageCloseTxt: TextStyle;
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 60
    },
    cardColor: {
        backgroundColor: 'white',
        marginHorizontal: 15,
        height: 72,
        marginBottom: 8
    },
    containerCard: {
        flex: 1,
        width: width - 46,
        height: '100%'
    },
    avatar: {
        height: 52,
        width: 52,
        left: 18,
        top: 10,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'absolute',
        borderRadius: 25,
        backgroundColor: AVATAR_BACKGROUND,
        borderColor: color.LIGHT_GRAY,
        borderWidth: 2
    },
    chatTitle: {
        width: width - 160,
        left: 80,
        top: 15,
        fontSize: 16,
        ...getPlatformFont('roboto_bold'),
        color: GRAY,
        position: 'absolute',
        letterSpacing: 0.62
    },
    chatDesc: {
        width: width - 160,
        left: 80,
        bottom: 14,
        fontSize: 14,
        color: LIGHT_GRAY,
        position: 'absolute',
        ...getPlatformFont('roboto_medium'),
        letterSpacing: 0.54
    },
    rightArrow: {
        height: 16,
        width: 9,
        right: 17,
        top: 28,
        alignSelf: 'center',
        position: 'absolute'
    },
    pageTitle: {
        fontSize: 24,
        textAlign: 'center',
        alignSelf: 'center',
        ...getPlatformFont('roboto_bold'),
        color: 'black',
        marginTop: 30,
        marginBottom: 15,
        marginHorizontal: 37
    },
    emptyList: {
        fontSize: 18,
        textAlign: 'center',
        alignSelf: 'center',
        ...getPlatformFont('roboto_regular'),
        color: color.MID_GRAY,
        marginTop: 30,
        marginBottom: 15,
        marginHorizontal: 37
    },
    responseStatus: {
        width: 10,
        height: '100%',
        backgroundColor: color.ACTIVE_TINT
    },
    pendingStatus: {
        width: 10,
        height: '100%',
        backgroundColor: color.PENDING_STATUS
    },
    inActiveStatus: {
        width: 10,
        height: '100%',
        backgroundColor: color.LIGHT_GRAY
    },
    awaitingStatus: {
        width: 10,
        height: '100%',
        backgroundColor: color.RED_BUTTON_COLOR
    },
    remainingHrs: {
        fontSize: 22,
        textAlign: 'center',
        alignSelf: 'center',
        ...getPlatformFont('roboto_bold'),
        color: 'black'
    },
    dayColor: {
        left: 8,
        top: 5,
        fontSize: 15,
        color: color.AVATAR_TEXT,
        position: 'absolute',
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.62
    },
    monthColor: {
        right: 8,
        bottom: 5,
        fontSize: 15,
        color: color.AVATAR_TEXT,
        position: 'absolute',
        ...getPlatformFont('roboto_bold'),
        letterSpacing: 0.62
    },
    separator: {
        top: 24,
        left: 6,
        width: 34,
        height: 0.5,
        backgroundColor: color.AVATAR_TEXT,
        position: 'absolute',
        transform: [{ rotateZ: '-45deg' }]
    },
    newChatBtn: {
        marginTop: 15,
        marginBottom: 5
    },
    newChatBtnTxt: {
        fontSize: 16,
        padding: 5,
        ...getPlatformFont('roboto_medium')
    },
    enterTopic: {
        width: width,
        alignSelf: 'center',
        marginTop: 5,
        backgroundColor: 'rgba(255,255,255,1)',
        justifyContent: 'center'
    },
    enterTopicTxt: {
        paddingVertical: Platform.OS === 'ios' ? 6 : 4,
        fontSize: 24,
        textAlign: 'center',
        alignSelf: 'center',
        width: width - 60,
        ...getPlatformFont('roboto_bold'),
        color: color.TEXT_COLOR
    },
    chatTxtBox: {
        width: width - 40,
        height: 40,
        marginTop: 10,
        backgroundColor: 'rgba(255,255,255,1)',
        borderRadius: 4,
        justifyContent: 'center',
        position: 'absolute',
        bottom: 10
    },
    chatContainer: {
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: PRIMARY_COLOR
    },
    messages: {
        flex: 1
    },
    bottomContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Platform.OS === 'ios' ? 15 : isAndroid15OrGreater ? 15 : 65
    },
    marginBottom0: {
        marginBottom: 0
    },
    selectImgBtn: {
        height: 35,
        width: 35,
        borderRadius: 17.5,
        backgroundColor: 'rgb(255, 255, 255)',
        alignItems: 'center',
        justifyContent: 'center'
    },
    inputBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 5,
        paddingVertical: 3,
        backgroundColor: '#FFF',
        borderRadius: 20,
        width: width - 130,
        marginVertical: 5
    },
    textBox: {
        borderRadius: 5,
        ...getPlatformFont('roboto_regular'),
        lineHeight: 20,
        flex: 1,
        fontSize: 14,
        marginVertical: Platform.OS === 'ios' ? 2 : 0,
        paddingTop: 0,
        paddingBottom: 4,
        paddingHorizontal: 10,
        color: color.TEXT_COLOR
    },

    sendButton: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: 10,
        paddingRight: 10,
        borderRadius: 5
    },
    sendTxt: {
        color: color.RED_BUTTON_COLOR,
        ...getPlatformFont('roboto_regular'),
        fontSize: 14
    },
    bottomBtn: {
        alignSelf: 'center',
        backgroundColor: color.PRIMARY_COLOR_DARK,
        borderRadius: 15,
        marginVertical: 10
    },
    bottomInActiveBtn: {
        backgroundColor: color.MAIN_COLOR
    },
    bottomBtnTxt: {
        ...getPlatformFont('roboto_regular'),
        color: color.PRIMARY_COLOR,
        fontSize: 14,
        paddingVertical: 4,
        paddingHorizontal: 20
    },
    inActiveBottomBtnTxt: {
        color: color.LIGHT_PRIMARY_COLOR
    },
    messageBubble: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        marginVertical: 8,
        marginHorizontal: 20,
        flex: 1,
        borderRadius: 4
    },
    messageRightBubble: {
        justifyContent: 'flex-end'
    },
    messageConatiner: {
        width: width - 150,
        backgroundColor: color.LIGHT_PRIMARY_COLOR,
        marginLeft: 8,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8
    },
    messageRightConatiner: {
        backgroundColor: color.CHAT_MESSAGE_BUBBLE
    },
    messageBubbleText: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 16,
        color: color.GRAY
    },
    messageBubbleImg: {
        width: width - 170,
        resizeMode: 'center',
        borderRadius: 4
    },
    defaultAvatar: {
        height: 20,
        width: 20,
        borderRadius: 10,
        backgroundColor: AVATAR_BACKGROUND
    },
    nameTxt: {
        ...getPlatformFont('quicksand_bold'),
        color: color.LIGHT_GRAY,
        fontSize: 11,
        paddingBottom: 4
    },
    nameRightTxt: {
        color: color.PRIMARY_COLOR
    },
    updatedAt: {
        alignSelf: 'center',
        ...getPlatformFont('roboto_regular'),
        color: color.LIGHT_GRAY,
        fontSize: 12,
        marginTop: 12,
        marginBottom: -4,
        marginLeft: 8
    },
    filterChatBox: {
        marginHorizontal: 15,
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(155,155,155,0.15)',
        borderColor: color.LIGHT_GRAY,
        flexDirection: 'row',
        borderRadius: 3,
        marginTop: 15,
        paddingHorizontal: 15,
        paddingVertical: 8
    },
    filterChatInput: {
        ...getPlatformFont('roboto_regular'),
        color: 'rgb(35, 35, 35)',
        fontSize: 16,
        width: '85%'
    },
    downArrowWhite: {
        height: 16,
        width: 16
    },
    chatMidwifeTitle: {
        width: '45%',
        left: 80,
        top: 15,
        fontSize: 16,
        ...getPlatformFont('roboto_bold'),
        color: GRAY,
        position: 'absolute',
        letterSpacing: 0.62
    },
    sandTimerImg: {
        height: 28,
        width: 28
    },
    correctImg: {
        height: 19,
        width: 25
    },
    midwivesView: {
        width: '20%',
        height: 64,
        position: 'absolute',
        right: 30,
        alignSelf: 'center',
        alignItems: 'flex-end',
        marginTop: 8,
        paddingRight: 8
    },
    midwifeUserImg: {
        height: 22,
        width: 22,
        alignSelf: 'center',
        borderRadius: 11,
        margin: 3,
        backgroundColor: color.AVATAR_BACKGROUND
    },
    pictureIcon: {
        width: 17,
        resizeMode: 'contain'
    },
    cameraIcon: {
        width: 20,
        resizeMode: 'contain'
    },
    viewImage: {
        flex: 1,
        backgroundColor: '#000',
        position: 'absolute',
        top: 0,
        left: 0
    },
    viewImageCloseBtn: {
        flex: 1,
        backgroundColor: color.RED_BUTTON_COLOR,
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 30,
        right: 20,
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center'
    },
    viewImageCloseTxt: {
        bottom: Platform.OS === 'ios' ? 2 : 3,
        left: 1,
        fontSize: 25,
        ...getPlatformFont('quicksand_bold'),
        color: '#fff'
    }
});

export default styles;
