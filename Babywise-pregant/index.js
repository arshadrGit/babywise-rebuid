/**
 * @format
 */

import analytics from '@react-native-firebase/analytics';

import { AppRegistry, LogBox, Text, TextInput } from 'react-native';

import { Navigation } from 'react-native-navigation';

import RNLanguages from 'react-native-languages';

import './src/ReactotronConfig';
import FirebaseApi from './src/network/FirebaseApi';
import { registerScreens, SPLASH_SCREEN } from './src/screens/registerScreens';
import { handleRemoteAndroidPush } from './src/utils/CallKeep';
import i18n from './src/assets/localization/i18n';

analytics().setAnalyticsCollectionEnabled(true);
//Disable the Yellow Box
console.disableYellowBox = true;
// Disable font scaling
Text.defaultProps = Text.defaultProps || {};
Text.defaultProps.allowFontScaling = false;

TextInput.defaultProps = TextInput.defaultProps || {};
TextInput.defaultProps.allowFontScaling = false;

AppRegistry.registerHeadlessTask(
    'RNFirebaseBackgroundMessage',
    () => handleRemoteAndroidPush
);
FirebaseApi.instance.getLocalization();
LogBox.ignoreAllLogs();

registerScreens();
Navigation.events().registerAppLaunchedListener(() => {
    RNLanguages.addEventListener('change', onLanguagesChange);
    Navigation.setRoot({
        root: {
            component: {
                name: SPLASH_SCREEN
            }
        }
    });
});

Navigation.events().registerComponentDidAppearListener(
    ({ componentName, componentType }) => {
        if (componentType === 'Component') {
            analytics().logScreenView({
                screen_name: componentName,
                screen_class: componentName
            });
        }
    }
);

Navigation.events().registerBottomTabPressedListener(({ tabIndex }) => {
    if (tabIndex !== 0) {
        Navigation.popToRoot('VIDEO_LIBRARY_SCREEN');
    }
    if (tabIndex !== 1) {
        Navigation.popToRoot('MAIN_SCREEN');
    }
    if (tabIndex !== 2) {
        Navigation.popToRoot('SETTING_SCREEN');
    }
});

// RNLanguages.removeEventListener('change', this.onLanguagesChange)
const onLanguagesChange = ({ language }) => (i18n.locale = language);
