import RNCallKeep from 'react-native-callkeep';
// @ts-ignore
import uuid from 'uuid';
// @ts-ignore
import VoipPushNotification from 'react-native-voip-push-notification';
import FirebaseApi from '../network/FirebaseApi';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { PACKAGE } from '../appConstants';
// @ts-ignore
import SajjadLaunchApplication from 'react-native-launch-application';
import { timeout } from './Utils';
import { requestPhonePermission } from './PermissionUtils';

export const CALL_STATUS = 'CALL_STATUS';
export const CALL_ANSWERED = 'CALL_ANSWERED';
export const CALL_CANCELED = 'CALL_CANCELED';

const isIphone: boolean = Platform.OS === 'ios';

const options = {
    ios: {
        appName: 'BabyWise'
    },
    android: {
        alertTitle: 'Permissions required',
        alertDescription:
            'This application needs to access your phone accounts',
        cancelButton: 'Cancel',
        okButton: 'Ok'
    }
};

// async function startListenPhoneAccount() {
//     const timer = setInterval(() => {
//         RNCallKeep.hasPhoneAccount().then(accountHas => {
//             if (accountHas === true) {
//                 clearInterval(timer);
//             } else setup().catch();
//         });
//     }, 8000);
// }

// async function setup() {
//     RNCallKeep.setup(options)
//         .then(() => {
//             RNCallKeep.hasPhoneAccount()
//                 .then(() => {
//                     RNCallKeep.setAvailable(true);
//                 })
//                 .catch(() => {
//                     setupCallKeep();
//                 });
//         })
//         .catch(() => {
//             setupCallKeep();
//         });
// }

export async function setupCallKeep() {
    requestPhonePermission().then(async () => {
        if (isIphone) {
            setupVoipLogic();
        } else {
            await timeout(1000);
            /* comment below code for disable to make outgoing calls from native Contact application. */
            // await setup()
            FirebaseApi.instance.updateUser({ apnToken: null }).catch();
            /* comment below code for disable to make outgoing calls from native Contact application. */
            // await startListenPhoneAccount()
        }
    });
}

let currentUuid = '';
let isVoIPCall = false;

function createNewUdid() {
    currentUuid = uuid.v4();
}

export function getCurrentUuid() {
    return currentUuid;
}

export async function showCall(
    name: string,
    onCallAnswered: () => void,
    onEndCall: () => void
) {
    // @ts-ignore
    await RNCallKeep.setup(options);
    if (isVoIPCall === false) {
        createNewUdid();
    }
    RNCallKeep.displayIncomingCall(getCurrentUuid(), '', name, 'number', true);
    RNCallKeep.addEventListener('endCall', async () => {
        onEndCall();
        isVoIPCall = false;
    });
    RNCallKeep.addEventListener('answerCall', async () => {
        onCallAnswered();
        isVoIPCall = false;
        RNCallKeep.removeEventListener('endCall');
    });
}

export async function endCurrentCall() {
    const currentUuid = getCurrentUuid();
    if (currentUuid)
        setTimeout(() => {
            RNCallKeep.endCall(currentUuid);
        });
}

export const handleRemoteAndroidPush: (
    message: any
) => Promise<void> = async message => {
    // @ts-ignore
    const { callerName } = message.data;

    RNCallKeep.addEventListener('answerCall', () => {
        callUnswered().then(() => {
            SajjadLaunchApplication.open(PACKAGE);
        });
        setTimeout(() => {
            RNCallKeep.endCall(currentUuid);
        });
    });

    RNCallKeep.addEventListener('endCall', () => {
        callCanceled().catch();
        FirebaseApi.instance.removeCallObjFromUser(
            FirebaseApi.instance.getUserId()
        );
        setTimeout(() => {
            RNCallKeep.endCall(currentUuid);
        }, 1000);
    });

    currentUuid = uuid.v4();
    RNCallKeep.displayIncomingCall(
        currentUuid,
        '',
        callerName,
        'generic',
        true
    );
    return Promise.resolve();
};

function callUnswered() {
    return AsyncStorage.setItem(CALL_STATUS, CALL_ANSWERED);
}

function callCanceled() {
    return AsyncStorage.setItem(CALL_STATUS, CALL_CANCELED);
}

function setupVoipLogic() {
    // VoipPushNotification.requestPermissions(); // --- optional, you can use another library to request permissions
    VoipPushNotification.registerVoipToken(); // --- required

    VoipPushNotification.addEventListener('register', (token: string) => {
        FirebaseApi.instance.updateApnToken(token);
    });

    // TODO NEED TEST WITH COMPLETE BUNDLE
    VoipPushNotification.addEventListener(
        'notification',
        (notification: any) => {
            if (VoipPushNotification.wakeupByPush) {
                VoipPushNotification.wakeupByPush = false;
            }
            currentUuid = notification.getData().uuid;
            // eslint-disable-next-line no-restricted-syntax
            console.log(
                'UDID Received in listener : ',
                notification.getData().uuid
            );
            isVoIPCall = true;
            VoipPushNotification.onVoipNotificationCompleted(getCurrentUuid());
        }
    );
}
