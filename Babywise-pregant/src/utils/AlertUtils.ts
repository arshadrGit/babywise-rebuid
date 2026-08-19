import { Alert } from 'react-native';

import i18n from '../assets/localization/i18n';

export function showLogoutDialog(onOkPress: () => any) {
    Alert.alert(
        i18n.t('Are you sure'),
        i18n.t('You will be logged out from the app'),
        [
            {
                text: i18n.t('Cancel'),
                onPress: () => {},
                style: 'cancel'
            },
            { text: i18n.t('Yes'), onPress: onOkPress }
        ],
        { cancelable: false }
    );
}

export function showDeleteCartDialog(onOkPress: () => any) {
    Alert.alert(
        i18n.t('Are you sure'),
        i18n.t('Do you really want to delete this card'),
        [
            {
                text: i18n.t('Cancel'),
                onPress: () => {},
                style: 'cancel'
            },
            { text: i18n.t('Yes'), onPress: onOkPress }
        ],
        { cancelable: false }
    );
}

export function showDeleteChildDialog(onOkPress: () => any) {
    Alert.alert(
        i18n.t('Are you sure'),
        i18n.t('Do you really want to delete this child'),
        [
            {
                text: i18n.t('Cancel'),
                onPress: () => {},
                style: 'cancel'
            },
            { text: i18n.t('Yes'), onPress: onOkPress }
        ],
        { cancelable: false }
    );
}

export function showDialog(title: string, msg: string, onOkPress: () => any) {
    Alert.alert(
        i18n.t(title),
        i18n.t(msg),
        [{ text: i18n.t('OK'), onPress: onOkPress }],
        { cancelable: false }
    );
}

export const cancelledPurchaseError =
    'Your subscription wasn’t activated because the payment was canceled. No charges have been made. You can try again anytime.';