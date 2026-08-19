import { Navigation } from 'react-native-navigation';

import { Provider } from 'react-redux';

import {
    SCREENS_PACKAGE,
    TEXT_COLOR_BOTTOM_TABS,
    TEXT_COLOR_BOTTOM_TABS_SELECT
} from '../appConstants';
import TopBarAvatar from '../components/TopBarAvatar';
import { TopBarComponent } from '../components/TopBarComponent';
import { store } from '../store/configureStore';
import { setupCallKeep } from '../utils/CallKeep';
import { getAndroid15BottomTabsConfig } from '../utils/Android15SafeAreaUtils';
import getPlatformFont from '../assets/fonts/getFontByPlatform';
import getImgByName from '../assets/imgs/getImgByName';
import i18n from '../assets/localization/i18n';

import CallScreen from './call_screen/CallScreen';
import ConnectScreen from './call_screen/ConnectScreen';
import ChatHistoryScreen from './chat_screen/ChatHistoryScreen';
import ChatScreen from './chat_screen/ChatScreen';
import ConsultationsScreen from './consultations/ConsultationsScreen';
import EditNameScreen from './edit_name/EditNameScreen';
import EditPaymentScreen from './edit_payment_screen/EditPaymentScreen';
import EmailSendScreen from './email_send_screen/EmailSendScreen';
import EndMidwifeCallScreen from './end_call/EndMidwifeCallScreen';
import EndPregnantCallScreen from './end_call/EndPregnantCallScreen';
import IncomingCallScreen from './incoming_call_screen/IncomingCallScreen';
import LaunchScreen from './launch_screen/LaunchScreen';
import LoginScreen from './login_screen/LoginScreen';
import MidwifeDetailScreen from './midwife_detail/MidwifeDetailScreen';
import NotImplementedScreen from './not_implemented_screen/NotImplementedScreen';
import ProfileScreen from './profile_screen/ProfileScreen';
import QueueScreen from './queue_screen/QueueScreen';
import RegisterScreen from './register_screen/RegisterScreen';
import ResetPasswordScreen from './reset_password_screen/ResetPasswordScreen';
import SettingScreen from './setting_screen/SettingScreen';
import SpecializationsScreen from './specializatons/SpecializationsScreen';
import SplashScreen from './splash_screen/SplashScreen';
import TermsScreen from './terms_screen/TermsScreen';
import UploadAvatarScreen from './upload_avatar_screen/UploadAvatarScreen';
import WaitingScreen from './waiting_screen/WaitingScreen';
import AddCartScreen from './profile_screen/add_cart/AddCartScreen';
import EditProfileScreen from './profile_screen/edit_profile/EditProfileScreen';
import RedeemCodeScreen from './profile_screen/redeem_code/RedeemCodeScreen';
import SubscriptionScreen from './profile_screen/subscription_screen/SubscriptionScreen';
import SubscriptionNewScreen from './profile_screen/subscription_screen/get_subscription/SubscriptionNewScreen';
import ChildScreen from './profile_screen/children/ChildScreen';
import AddChildScreen from './profile_screen/children/AddChildScreen';
import AddWeightScreen from './profile_screen/children/AddWeightScreen';
import GetSubscriptionScreen from './profile_screen/subscription_screen/get_subscription/GetSubscriptionScreen';
import LibraryScreen from './library_screen/LibraryScreen';
import VideoLibraryScreen from './library_screen/VideoLibraryScreen';
import VideoDetailScreen from './library_screen/VideoDetailScreen';

// SPLASH
export const SPLASH_SCREEN = `${SCREENS_PACKAGE}.SplashScreen`;
// LAUNCH SCREEN
export const LAUNCH_SCREEN = `${SCREENS_PACKAGE}.LaunchScreen`;
// LOGIN SCREEN
export const LOGIN_SCREEN = `${SCREENS_PACKAGE}.LoginScreen`;
// REGISTER_SCREEN
export const REGISTER_SCREEN = `${SCREENS_PACKAGE}.RegisterScreen`;
// SEND EMAIL
export const SEND_EMAIL_SCREEN = `${SCREENS_PACKAGE}.EmailSendScreen`;
// NOT IMPLEMENTED SCREEN
export const NOT_IMPLEMENTED_SCREEN = `${SCREENS_PACKAGE}.NotImplementedScreen`;
// RESET PASSWORD SCREEN
export const RESET_PASSWORD_SCREEN = `${SCREENS_PACKAGE}.ResetPasswordScreen`;

// EDIT NAME SCREEN
export const EDIT_NAME_SCREEN = `${SCREENS_PACKAGE}.EditNameScreen`;
// UPLOAD AVATAR SCREEN
export const UPLOAD_AVATAR_SCREEN = `${SCREENS_PACKAGE}.UploadAvatarScreen`;
// EDIT PAYMENT SCREEN
export const EDIT_SCREEN_SCREEN = `${SCREENS_PACKAGE}.EditPaymentScreen`;

// PROFILE SCREEN
export const PROFILE_SCREEN = `${SCREENS_PACKAGE}.ProfileScreen`;
// EDIT PROFILE SCREEN
export const EDIT_PROFILE_SCREEN = `${SCREENS_PACKAGE}.EditProfileScreen`;
// ADD CART SCREEN
export const ADD_CART_SCREEN = `${SCREENS_PACKAGE}.AddCartScreen`;

// QUEUE SCREEN
export const QUEUE_SCREEN = `${SCREENS_PACKAGE}.QueueScreen`;
// TERMS SCREEN
export const TERMS_SCREEN = `${SCREENS_PACKAGE}.TermsSCreen`;
// END PREGNANT CALL SCREEN
export const END_PREGNANT_CALL_SCREEN = `${SCREENS_PACKAGE}.EndPregnantCallScreen`;
// END MIDWIFE CALL SCREEN
export const END_MIDWIFE_CALL_SCREEN = `${SCREENS_PACKAGE}.EndMidwifeCallScreen`;
// WAITING SCREEN
export const WAITING_SCREEN = `${SCREENS_PACKAGE}.WaitingScreen`;
// MIDWIFE DETAIL SCREEN
export const MIDWIFE_DETAIL_SCREEN = `${SCREENS_PACKAGE}.MidwifeDetailScreen`;
// INCOMING CALL SCREEN
export const INCOMING_CALL_SCREEN = `${SCREENS_PACKAGE}.IncomingCallScreen`;

// MENU
export const MENU_SCREEN = `${SCREENS_PACKAGE}.MenuScreen`;
// COUNTRIES
export const COUNTRIES_SCREEN = `${SCREENS_PACKAGE}.CountriesScreen`;
// SELECT REGION
export const SELECT_REGION_SCREEN = `${SCREENS_PACKAGE}.SelectRegionScreen`;
// COUNTRY DETAILS
export const COUNTRY_DETAILS_SCREEN = `${SCREENS_PACKAGE}.CountryDetailsScreen`;
// EXAMPLE
export const CALL_SCREEN = `${SCREENS_PACKAGE}.CallScreen`;
// CONNECT_SCREEN
export const CONNECT_SCREEN = `${SCREENS_PACKAGE}.ConnectScreen`;

// TOPBAR_COMPONENT
export const TOP_BAR_COMPONENT = `${SCREENS_PACKAGE}.TopBarComponent`;
// TOPBAR_AVATAR
export const TOP_BAR_AVATAR = `${SCREENS_PACKAGE}.TopBarAvatar`;

// SPECIALIZATIONS SCREEN
export const SPECIALIZATIONS_SCREEN = `${SCREENS_PACKAGE}.SpecializationsScreen`;

// CONSULTATIONS SCREEN
export const CONSULTATIONS_SCREEN = `${SCREENS_PACKAGE}.ConsultationsScreen`;

// CHAT HISTORY SCREEN
export const CHAT_HISTORY_SCREEN = `${SCREENS_PACKAGE}.ChatHistoryScreen`;

//CHAT SCREEN
export const CHAT_SCREEN = `${SCREENS_PACKAGE}.ChatScreen`;

//REDEEM CODE SCREEN
export const REDEEM_CODE_SCREEN = `${SCREENS_PACKAGE}.RedeemCodeScreen`;

//SUBSCRIPTION SCREEN
export const SUBSCRIPTION_SCREEN = `${SCREENS_PACKAGE}.SubscriptionScreen`;
export const SUBSCRIPTION_NEW_SCREEN = `${SCREENS_PACKAGE}.SubscriptionNewScreen`;
export const GET_SUBSCRIPTION_SCREEN = `${SCREENS_PACKAGE}.GetSubscriptionScreen`;

//SETTING SCREEN
export const SETTING_SCREEN = `${SCREENS_PACKAGE}.SettingScreen`;

//LIBRARY SCREEN
export const LIBRARY_SCREEN = `${SCREENS_PACKAGE}.LibraryScreen`;
export const VIDEO_LIBRARY_SCREEN = `${SCREENS_PACKAGE}.VideoLibraryScreen`;
export const VIDEO_DETAIL_SCREEN = `${SCREENS_PACKAGE}.VideoDetailScreen`;

//CHILDREN
export const CHILD_SCREEN = `${SCREENS_PACKAGE}.ChildScreen`;
export const ADD_CHILD_SCREEN = `${SCREENS_PACKAGE}.AddChildScreen`;
export const ADD_CHILD_WEIGHT_SCREEN = `${SCREENS_PACKAGE}.AddWeightScreen`;

export function registerScreens(): void {
    Navigation.registerComponentWithRedux(
        SPLASH_SCREEN,
        () => SplashScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        LAUNCH_SCREEN,
        () => LaunchScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        LOGIN_SCREEN,
        () => LoginScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        REGISTER_SCREEN,
        () => RegisterScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        SEND_EMAIL_SCREEN,
        () => EmailSendScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CALL_SCREEN,
        () => CallScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CONNECT_SCREEN,
        () => ConnectScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        NOT_IMPLEMENTED_SCREEN,
        () => NotImplementedScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        EDIT_NAME_SCREEN,
        () => EditNameScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        UPLOAD_AVATAR_SCREEN,
        () => UploadAvatarScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        EDIT_SCREEN_SCREEN,
        () => EditPaymentScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        RESET_PASSWORD_SCREEN,
        () => ResetPasswordScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        QUEUE_SCREEN,
        () => QueueScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        SUBSCRIPTION_SCREEN,
        () => SubscriptionScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        SUBSCRIPTION_NEW_SCREEN,
        () => SubscriptionNewScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        GET_SUBSCRIPTION_SCREEN,
        () => GetSubscriptionScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        PROFILE_SCREEN,
        () => ProfileScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        EDIT_PROFILE_SCREEN,
        () => EditProfileScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        ADD_CART_SCREEN,
        () => AddCartScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        MIDWIFE_DETAIL_SCREEN,
        () => MidwifeDetailScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        TERMS_SCREEN,
        () => TermsScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        WAITING_SCREEN,
        () => WaitingScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        INCOMING_CALL_SCREEN,
        () => IncomingCallScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        END_PREGNANT_CALL_SCREEN,
        () => EndPregnantCallScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        END_MIDWIFE_CALL_SCREEN,
        () => EndMidwifeCallScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        SPECIALIZATIONS_SCREEN,
        () => SpecializationsScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CONSULTATIONS_SCREEN,
        () => ConsultationsScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CHAT_HISTORY_SCREEN,
        () => ChatHistoryScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CHAT_SCREEN,
        () => ChatScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        TOP_BAR_COMPONENT,
        () => TopBarComponent,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        TOP_BAR_AVATAR,
        () => TopBarAvatar,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        REDEEM_CODE_SCREEN,
        () => RedeemCodeScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        SETTING_SCREEN,
        () => SettingScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        LIBRARY_SCREEN,
        () => LibraryScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        VIDEO_LIBRARY_SCREEN,
        () => VideoLibraryScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        VIDEO_DETAIL_SCREEN,
        () => VideoDetailScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        ADD_CHILD_SCREEN,
        () => AddChildScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        CHILD_SCREEN,
        () => ChildScreen,
        Provider,
        store
    );
    Navigation.registerComponentWithRedux(
        ADD_CHILD_WEIGHT_SCREEN,
        () => AddWeightScreen,
        Provider,
        store
    );
}

export function startBottomRoot(
    mainScreen: string = QUEUE_SCREEN,
    currentTabIndex: number = 1
) {
    Navigation.setRoot({
        root: {
            bottomTabs: {
                id: 'BOTTOM_TABS_LAYOUT',
                children: [
                    {
                        stack: {
                            id: 'VIDEO_LIBRARY_SCREEN',
                            children: [
                                {
                                    component: {
                                        name: LIBRARY_SCREEN
                                    }
                                }
                            ],
                            options: {
                                bottomTab: {
                                    fontSize: 9,
                                    selectedFontSize: 10,
                                    text: i18n.t('HOME'),
                                    icon: getImgByName('ic_home'),
                                    testID: 'FIRST_TAB_BAR_BUTTON1',
                                    iconColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedIconColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    textColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedTextColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    ...getPlatformFont('roboto_bold')
                                }
                            }
                        }
                    },
                    {
                        stack: {
                            id: 'MAIN_SCREEN',
                            children: [
                                {
                                    component: {
                                        name: mainScreen
                                    }
                                }
                            ],
                            options: {
                                bottomTab: {
                                    fontSize: 9,
                                    selectedFontSize: 10,
                                    text: i18n.t('QUEUE'),
                                    icon: getImgByName('ic_camera'),
                                    testID: 'SECOND_TAB_BAR_BUTTON2',
                                    iconColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedIconColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    textColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedTextColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    ...getPlatformFont('roboto_bold')
                                }
                            }
                        }
                    },
                    {
                        stack: {
                            id: 'SETTING_SCREEN',
                            children: [
                                {
                                    component: {
                                        name: SETTING_SCREEN
                                    }
                                }
                            ],
                            options: {
                                bottomTab: {
                                    fontSize: 9,
                                    selectedFontSize: 10,
                                    text: i18n.t('SETTINGS'),
                                    icon: getImgByName('ic_settings'),
                                    testID: 'THIRD_TAB_BAR_BUTTON5',
                                    iconColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedIconColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    textColor: TEXT_COLOR_BOTTOM_TABS,
                                    selectedTextColor: TEXT_COLOR_BOTTOM_TABS_SELECT,
                                    ...getPlatformFont('roboto_bold')
                                }
                            }
                        }
                    }
                ],
                options: {
                    bottomTabs: {
                        currentTabIndex,
                        tabsAttachMode: 'onSwitchToTab',
                        // Apply Android 15+ specific configuration
                        ...getAndroid15BottomTabsConfig(),
                    }
                }
            }
        }
    })
        .then(() => {
            setupCallKeep();
        })
        .catch();
}
