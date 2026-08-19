import { PermissionsAndroid, Platform } from 'react-native'
import i18n from '../assets/localization/i18n'

export async function requestPhonePermission() {
    if (Platform.OS === 'ios')
        return true
    else {
        let ttlcomService = await requestTelcomServicePermission()
        return ttlcomService
    }
}

export async function requestPermissions() {
    let audio = false
    let camera = false
    if (Platform.OS === 'ios')
        return true
    else {
        audio = await requestAudioPermission()
        camera = await requestCameraPermission()
        return camera && audio
    }

}

export async function requestAudioPermission() {
    try {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            {
                title: i18n.t('Sorry'),
                message: i18n.t('We need audio recording permission to transfer your voice'),
                buttonNegative: i18n.t('Cancel'),
                buttonPositive: i18n.t('OK'),
            },
        )
        return granted === PermissionsAndroid.RESULTS.GRANTED
    } catch (err) {
        return false
    }
}

export async function requestCameraPermission() {
    try {
        if (Platform.OS === "ios") {
            return true;
        }
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
                title: i18n.t('Sorry'),
                message: i18n.t('We need permission to access the camera for video transmission'),
                buttonNegative: i18n.t('Cancel'),
                buttonPositive: i18n.t('OK'),
            },
        )
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
        return false
    }
}

export async function requestTelcomServicePermission() {
    try {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CALL_PHONE,
            {
                title: i18n.t('Sorry'),
                message: i18n.t('We need permission to access the phone'),
                buttonNegative: i18n.t('Cancel'),
                buttonPositive: i18n.t('OK'),
            },
        )
        return granted === PermissionsAndroid.RESULTS.GRANTED
    } catch (err) {
        return false
    }
}