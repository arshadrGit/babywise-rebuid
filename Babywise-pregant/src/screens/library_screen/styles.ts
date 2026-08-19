import {
    Dimensions,
    ImageStyle,
    StyleSheet,
    TextStyle,
    ViewStyle
} from 'react-native';
import { isIphone } from '../../utils/Utils';
import {
    LIGHT_GRAY,
    MAIN_COLOR,
    MID_GRAY,
    PRIMARY_COLOR
} from '../../appConstants';
import getPlatformFont from '../../assets/fonts/getFontByPlatform';
const { width,height } = Dimensions.get('window');

export interface Style {
    container: ViewStyle;
    videocContainer: ViewStyle;
    videoList: ViewStyle;
    videoTab: ViewStyle;
    videoImg: ImageStyle;
    videoDetail: ViewStyle;
    videoTitle: TextStyle;
    videoDescription: TextStyle;
    videoFilterView: ViewStyle;
    videoCategories: ViewStyle;
    videoCategoryBtn: ViewStyle;
    videoCategoryTxt: TextStyle;
    sliderLable: TextStyle;
    videoDetailTitle: TextStyle;
    videoDetailDesc: TextStyle;
    toolSection: ViewStyle;
    toolBtn: ViewStyle;
    toolImg: ImageStyle;
    toolTxt: TextStyle;
    videoCategorySection: ViewStyle;
    videoCategoryTitle: TextStyle;
    videoCategoryList: ViewStyle;
    videoCategoryTab: ViewStyle;
    videoCategoryImg: ImageStyle;
    videoCategoryText: TextStyle;
    consultationSection: ViewStyle;
    consultationTab: ViewStyle;
    consultationDetail: TextStyle;
    consultationTitle: TextStyle;
    consultationDesc: TextStyle;
    consultationImg: ImageStyle;
    consultationSeparator: ViewStyle;
    consultationImgBox: ViewStyle;
}

const isSmallDevice = height < 750;
const styles = StyleSheet.create<Style>({
    container: {
        flex: 1,
        backgroundColor: PRIMARY_COLOR
    },
    videocContainer: {
        flex: 1,
        justifyContent: 'center'
    },
    videoList: {
        // backgroundColor: '#fff',
        paddingVertical: 20,
        marginBottom: 10,
        borderBottomWidth: 2,
        // borderTopWidth: 4,
        borderColor: LIGHT_GRAY
    },
    videoTab: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        padding: 7
    },
    videoImg: {
        width: 100,
        height: (100 * 9) / 16,
        marginRight: 10
    },
    videoDetail: {
        width: width - 150
    },
    videoTitle: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 16,
        letterSpacing: -0.5
    },
    videoDescription: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: 14,
        letterSpacing: -0.5
    },
    videoFilterView: {
        width: '100%',
        marginBottom: isIphone ? 0 : 60
    },
    videoCategories: {
        paddingHorizontal: 20,
        height: 24,
        marginVertical: 15
    },
    videoCategoryBtn: {
        backgroundColor: MID_GRAY,
        marginRight: 5,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    videoCategoryTxt: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 12,
        letterSpacing: -0.5,
        color: '#fff',
        paddingHorizontal: 10,
        textTransform: 'uppercase'
    },
    sliderLable: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 16,
        letterSpacing: 0,
        color: MAIN_COLOR,
        paddingHorizontal: 10,
        marginTop: 10
    },
    videoDetailTitle: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 18,
        letterSpacing: -0.5,
        paddingHorizontal: 15,
        marginTop: 10
    },
    videoDetailDesc: {
        ...getPlatformFont('quicksand_regular'),
        fontSize: 16,
        letterSpacing: -0.5,
        paddingHorizontal: 15,
        marginTop: 5,
        marginBottom: 10
    },
    toolSection: {
        backgroundColor: '#fff'
    },
    toolBtn: {
        margin: 20
    },
    toolImg: {
        width: width - 40,
        resizeMode: 'contain',
        height: ((width - 40) * 171) / 512,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0003',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 5,
        elevation: 3
    },
    toolTxt: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 14
    },
    videoCategorySection: {
        padding: 20,
        backgroundColor: '#F3F3F3'
    },
    videoCategoryTitle: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 16,
        paddingBottom: 10
    },
    videoCategoryList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between'
    },
    videoCategoryTab: {
        width: (width - 60) / 3,
        height: (width - 60) / 3,
        backgroundColor: '#f1b3c9',
        borderRadius: 10,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#0003',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 5,
        elevation: 3
    },
    videoCategoryImg: {
        width: (width - 60) / 3 - 40,
        height: (width - 60) / 3 - 40
    },
    videoCategoryText: {
        ...getPlatformFont('quicksand_bold'),
        fontSize: 14,
        color: '#fff'
    },
    consultationSection: {
        padding: 20,
        backgroundColor: '#fff',
        marginBottom: isSmallDevice ? 60 : 0
    },
    consultationTab: {
        width: width - 40,
        height: 120,
        backgroundColor: PRIMARY_COLOR,
        borderRadius: 10,
        shadowColor: '#0003',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 5,
        elevation: 3,
        flexDirection: 'row',
        justifyContent: 'space-between'
        // overflow: 'hidden'
    },
    consultationDetail: {
        width: width - 200
    },
    consultationTitle: {
        paddingTop: 20,
        paddingLeft: 20,
        ...getPlatformFont('quicksand_bold'),
        fontSize: 14
    },
    consultationDesc: {
        paddingTop: 5,
        paddingLeft: 20,
        ...getPlatformFont('quicksand_regular'),
        fontSize: 12
    },
    consultationImg: {
        width: 100,
        height: 150,
        resizeMode: 'contain'
    },
    consultationSeparator: {
        borderTopWidth: 0,
        borderRightWidth: 20,
        borderLeftWidth: 0,
        borderBottomWidth: 150,
        borderTopColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: PRIMARY_COLOR,
        borderLeftColor: 'transparent',
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 80
    },
    consultationImgBox: {
        overflow: 'hidden',
        borderTopRightRadius: 10,
        borderBottomRightRadius: 10
    }
});

export default styles;
