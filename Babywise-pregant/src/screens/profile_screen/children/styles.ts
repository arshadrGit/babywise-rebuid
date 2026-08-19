import { Dimensions, ImageStyle, Platform, StyleSheet, TextStyle, ViewStyle } from "react-native";
import getPlatformFont from "../../../assets/fonts/getFontByPlatform";

import {
    AVATAR_TEXT,
    CHAT_MESSAGE_BUBBLE,
    GRAY,
    LIGHT_GRAY,
    MID_GRAY,
    PINKISH_RED,
    PINKISH_RED_LIGHT,
    PRIMARY_COLOR,
    SKY_BLUE,
    SKY_BLUE_DARK,
    TEXT_COLOR_GRAY
} from "../../../appConstants";

export interface Style {
    mdrlabel: ViewStyle;
    container: ViewStyle;
    scrollView: ViewStyle;
    imgHeart: ImageStyle;
    curve: ViewStyle;
    content: ViewStyle;
    contentW: ViewStyle;
    childForm: ViewStyle;
    title: TextStyle;
    addChildInput: TextStyle;
    birthWeightBox: ViewStyle;
    birthWeight: ViewStyle;
    birthWeightInput: TextStyle;
    birthWeightPrefix: TextStyle;
    birthWeightBtn: ViewStyle;
    birthWeightBtnTxt: TextStyle;
    genderBtnGrp: ViewStyle;
    genderBtn: ViewStyle;
    genderBtnTxt: TextStyle;
    addBtn: ViewStyle;
    addBtnTxt: TextStyle;
    weightChart: ViewStyle;
    weightData: TextStyle;
    weightDate: TextStyle;
    weightValue: TextStyle;
    weightDataRow: ViewStyle;
    weightZoomScale: ViewStyle;
    weightDataLabel: TextStyle;
    weightDataDate: TextStyle;
    weightDataValue: TextStyle;
    weightDataRemove: ViewStyle;
    weightBtns: ViewStyle;
    removeBtn: ImageStyle;
    deleteBtn: ViewStyle;
    deleteBtnTxt: TextStyle;
    weightDateBox: ViewStyle;
    weightDateTxt: TextStyle;
    childTabScroll: ViewStyle;
    childTabBox: ViewStyle;
    childTab: ViewStyle;
    childTabBoy: ViewStyle;
    childTabTxt: TextStyle;
    childAddTab: ViewStyle;
    childAddTabTxt: TextStyle;
}
const { width, height } = Dimensions.get('window');
const isSmallScreen: boolean = width < 375;
const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
    },
    scrollView: {
        flex: 1
    },
    imgHeart: {
        height: isSmallScreen ? 70 : 100,
        width: isSmallScreen ? 70 : 100,
        marginTop: 70,
        marginBottom: 120
    },
    curve: {
        alignSelf: 'center',
        top: Platform.OS !== 'ios' ? 240 : isSmallScreen ? 190 : 220,
        position: 'absolute',
        backgroundColor: SKY_BLUE,
        width: width * (Platform.OS !== 'ios' ? 2 : 1.7),
        height: width,
        borderTopRightRadius: width * 1.5,
        borderTopLeftRadius: width * 1.5
    },
    content: {
        backgroundColor: SKY_BLUE,
        flex: 1,
        width: width,
        minHeight: height - (Platform.OS === 'ios' ? 265 : 250),
        marginTop: Platform.OS !== 'ios' ? 130 : 110,
        alignItems: 'center',
        justifyContent: 'center'
    },
    contentW: {
        minHeight: height - (Platform.OS === 'ios' ? 430 : 380)
    },
    childForm: {
        width: 240,
        marginBottom: 55
    },
    title: {
        color: AVATAR_TEXT,
        ...getPlatformFont('quicksand_bold'),
        fontSize: isSmallScreen ? 24 : 28,
        textAlign: 'center',
        marginBottom: 10,
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10
    },
    addChildInput: {
        width: undefined,
        height: 40,
        textAlign: 'center',
        borderRadius: 10
    },
    birthWeightBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    birthWeight: {
        flexDirection: 'row',
        width: 200,
        marginTop: 10,
        backgroundColor: AVATAR_TEXT,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },
    birthWeightInput: {
        width: undefined,
        maxWidth: 150,
        height: 65,
        textAlign: 'center',
        marginTop: 0,
        borderWidth: 0,
        fontSize: 32,
        borderRadius: 10,
        paddingHorizontal: 10
    },
    birthWeightPrefix: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 32
    },
    birthWeightBtn: {
        backgroundColor: PINKISH_RED,
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 5,
        marginTop: 8,
        marginBottom: -3
    },
    birthWeightBtnTxt: {
        color: AVATAR_TEXT,
        ...getPlatformFont('quicksand_bold'),
        fontSize: 26,
        lineHeight: 27
    },
    genderBtnGrp: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    genderBtn: {
        marginTop: 10,
        backgroundColor: AVATAR_TEXT,
        width: 115,
        paddingVertical: 5,
        borderRadius: 5
    },
    genderBtnTxt: {
        textAlign: 'center',
        ...getPlatformFont('quicksand_bold'),
        fontSize: 15
    },
    addBtn: {
        marginTop: 10,
        backgroundColor: PINKISH_RED,
        paddingVertical: 7,
        borderRadius: 5
    },
    addBtnTxt: {
        textAlign: 'center',
        ...getPlatformFont('quicksand_bold'),
        fontSize: 20,
        color: AVATAR_TEXT
    },
    weightChart: {
        marginVertical: Platform.OS !== 'ios' ? 0 : isSmallScreen ? 5 : 10,
        height: Platform.OS !== 'ios' ? 130 : isSmallScreen ? 120 : 140,
        alignSelf: 'center'
    },
    weightDate: {
        textAlign: 'center',
        ...getPlatformFont('roboto_regular'),
        fontSize: 14,
        color: TEXT_COLOR_GRAY,
        marginTop: Platform.OS !== 'ios' ? 5 : isSmallScreen ? 5 : 15
    },
    weightValue: {
        textAlign: 'center',
        ...getPlatformFont('jellee_roman'),
        fontSize: Platform.OS !== 'ios' ? 26 : 30,
        color: '#000',
        marginVertical: 5
    },
    weightData: {
        marginTop: isSmallScreen ? 0 : 5
    },
    weightDataRow: {
        flexDirection: 'row',
        width: width - 40,
        justifyContent: 'space-between',
        marginVertical: 3,
        alignItems: 'center',
        borderBottomColor: SKY_BLUE_DARK,
        borderBottomWidth: 1
    },
    weightZoomScale: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center"
    },
    weightDataLabel: {
        ...getPlatformFont('roboto_bold'),
        fontSize: 16,
        letterSpacing: 1,
        color: '#000'
    },
    weightDataDate: {
        ...getPlatformFont('roboto_regular'),
        width: 100,
        color: GRAY,
        fontSize: 14
    },
    weightDataValue: {
        ...getPlatformFont('roboto_regular'),
        width: width - 180,
        color: GRAY,
        fontSize: 16
    },
    weightDataRemove: {
        width: 30,
        height: 30,
        alignItems: 'flex-end',
        padding: 5
    },
    removeBtn: {
        width: 20,
        height: 20
    },
    weightBtns: {
        position: 'absolute',
        top: 0,
        right: 15,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignSelf: 'flex-end'
    },
    deleteBtn: {
        margin: 5
    },
    deleteBtnTxt: {
        textAlign: 'center',
        ...getPlatformFont('quicksand_bold'),
        textTransform: 'uppercase',
        fontSize: 12,
        padding: 5,
        color: CHAT_MESSAGE_BUBBLE,
        textDecorationLine: 'underline'
    },
    weightDateBox: {
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        marginTop: 10,
        borderRadius: 10
    },
    weightDateTxt: {
        ...getPlatformFont('roboto_medium'),
        fontSize: 16,
        color: GRAY,
        backgroundColor: 'white'
    },
    childTabScroll: {
        width: width
    },
    childTabBox: {
        flexDirection: 'row',
        borderBottomWidth: 3,
        minWidth: width,
        borderBottomColor: PINKISH_RED,
        paddingTop: 10,
        paddingHorizontal: 10
    },
    childTab: {
        backgroundColor: PINKISH_RED_LIGHT,
        marginLeft: 3,
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5
    },
    childTabBoy: {
        backgroundColor: SKY_BLUE
    },
    childTabTxt: {
        color: 'white',
        ...getPlatformFont('roboto_regular'),
        fontSize: 14,
        paddingHorizontal: 10,
        paddingVertical: 3
    },
    childAddTab: {
        backgroundColor: LIGHT_GRAY,
        marginLeft: 3,
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5
    },
    childAddTabTxt: {
        color: "white",
        ...getPlatformFont("roboto_regular"),
        fontSize: 30,
        lineHeight: 20,
        paddingHorizontal: 5,
        paddingTop: 9,
        marginBottom: -7
    },
    mdrlabel: { color: MID_GRAY }
});

export default styles;
