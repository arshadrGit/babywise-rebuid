// @ts-ignore
import firebase from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import messaging from '@react-native-firebase/messaging';
import storage from '@react-native-firebase/storage';
import remoteConfig from '@react-native-firebase/remote-config';
import functions from '@react-native-firebase/functions';
import DeviceInfo from 'react-native-device-info';
import moment from 'moment';
// @ts-ignore
import CryptoJS from "react-native-crypto-js";

import i18n from '../assets/localization/i18n';

import { ChatInterface } from './data/Chat';
import { ChatHistory } from './data/ChatHistory';
import { ConsultationForm } from './data/ConsultationForm';
import { ConsultationInterface } from './data/ConsultationInterface';
import { PaymentSourceInterface } from './data/PaymentSourceInterface';
import { Specialization } from './data/Specialization';
import { SubscriptionOffer, SubscriptionOfferV2 } from './data/SubscriptionOffer';
import { SubscriptionTransaction } from './data/SubscriptionTransaction';
import { emptyUser, UserInterface, ChildInterface } from './data/UserInterface';
import { Alert, Linking, Platform } from 'react-native';
import { LibraryVideo, VideoCategory } from './data/LibraryVideo';

// if (__DEV__) {
//     functions().useFunctionsEmulator('http://127.0.0.1:5001');
// }

const ACTION_CODE_SETTINGS = {
    android: {
        installApp: true,
        packageName: 'com.babywise.pregnant.android'
    },
    handleCodeInApp: true,
    iOS: {
        bundleId: 'com.apios.BabyWise'
    },
    url: 'https://localhost/'
};

const APP_SECRET = '6YibEcKizV0lsriHu9C51G61Hoj5cjKF';
interface LogInfoResponse {
    message: string;
}

class FirebaseApi {
    static instance = new FirebaseApi();
    chatRef: any = null;
    chatHistoryRef: any = null;

    getUserId = (): string => {
        // @ts-ignore
        return auth().currentUser.uid;
    };

    isEmailVarified = (): string => {
        // @ts-ignore
        return auth().currentUser.emailVerified;
    };

    getCurrentUser = (): Promise<UserInterface> => {
        return this.getUser(this.getUserId());
    };

    getUser = (userID: string): Promise<UserInterface | any> => {
        return database()
            .ref(`users/${userID}`)
            .once('value')
            .then(snapshot => {
                const {
                    name,
                    surname,
                    photoUrl,
                    description,
                    status,
                    isMidwife,
                    email,
                    utcOffset,
                    specId = '',
                    children,
                    subscription
                } = snapshot.val();
                return {
                    name: name || '',
                    surname: surname || '',
                    photoUrl: photoUrl || '',
                    description: description || '',
                    specId: specId,
                    email: email,
                    id: userID,
                    status: status || 'Online',
                    isMidwife: isMidwife,
                    utcOffset: utcOffset || moment().utcOffset(),
                    children: children || [],
                    subscription: subscription || null
                };
            })
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    subscribeOnUserStatusChange = (
        userId: string,
        onChange: (snapshot: any) => void
    ) => {
        return database()
            .ref(`users/${userId}`)
            .on('child_changed', (snapshot: any) => {
                onChange && onChange(snapshot);
            });
    };

    unsubscribeOnUserStatusChange = (userId: string) => {
        return database()
            .ref(`users/${userId}`)
            .off();
    };

    getUserSources = (): Promise<PaymentSourceInterface[]> => {
        return database()
            .ref(`/stripe_customers/${this.getUserId()}/sources`)
            .once('value')
            .then((snapshot: any) => {
                let sources: PaymentSourceInterface[] = [];
                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const source: PaymentSourceInterface = snapshotUser.val();
                    if (source.last4 !== undefined) {
                        sources.push(source);
                    }
                });
                return sources;
            })
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    deleteUserSource = (): Promise<PaymentSourceInterface[]> => {
        return database()
            .ref(`/stripe_customers/${this.getUserId()}/sources`)
            .remove()
            .then(() => this.getUserSources())
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    updateUser = (user: any): Promise<UserInterface> => {
        return database()
            .ref('users/' + this.getUserId())
            .update(user)
            .then(() => messaging().requestPermission())
            .then(() => messaging().getToken())
            .then(token => this.updateToken(token))
            .then(() => this.getCurrentUser());
    };

    updateUserChildren = (
        children: ChildInterface[]
    ): Promise<UserInterface> => {
        return database()
            .ref('users/' + this.getUserId() + '/children')
            .set(children)
            .then(() => messaging().requestPermission())
            .then(() => messaging().getToken())
            .then(token => this.updateToken(token))
            .then(() => this.getCurrentUser());
    };

    updateUserById = (updateObj: any, id: string): Promise<UserInterface> => {
        return database()
            .ref('users/' + id)
            .update(updateObj)
            .then(() => messaging().getToken())
            .then(token => this.updateToken(token))
            .then(() => this.getCurrentUser());
    };

    uploadPhoto = (uri: string): any => {
        const filename = Math.round(new Date().getTime() / 1000) + '';
        return storage()
            .ref(`avatars/${filename}`)
            .putFile(uri)
            .then(() => {
                return storage()
                    .ref(`avatars/${filename}`)
                    .getDownloadURL();
            })
            .then((downloadURL: string) => {
                return { downloadURL };
            });
    };

    uploadChatImage = (chatId: string, uri: string): any => {
        const filename = Math.round(new Date().getTime() / 1000) + '';
        return storage()
            .ref(`chats/${chatId}/${filename}`)
            .putFile(uri)
            .then(() => {
                return storage()
                    .ref(`chats/${chatId}/${filename}`)
                    .getDownloadURL();
            });
    };

    pushToken = (token: any): any => {
        return database()
            .ref(`/stripe_customers/${this.getUserId()}/sources`)
            .push({ token: token.id });
    };

    createCharge = (amount: number): any => {
        return database()
            .ref(`/stripe_customers/${this.getUserId()}/charges`)
            .push({
                amount: amount
            });
    };

    subscribeOnSourceAdd = (callback: () => void) => {
        const ref = database().ref(
            `/stripe_customers/${this.getUserId()}/sources`
        );
        ref.on('value', (snapshot: any) => {
            const val = snapshot.val();
            const source = val[Object.keys(val)[0]];
            const success = source.last4 !== undefined;
            if (success) {
                callback();
                ref.off();
            }
        });
    };

    getAvailableMidwives = (selectedSpecId = ''): Promise<UserInterface[]> => {
        return database()
            .ref('onlineMidwifes/')
            .once('value')
            .then(snapshot => {
                let users: UserInterface[] = [];
                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const {
                        name,
                        surname,
                        photoUrl,
                        email,
                        description,
                        isMidwife,
                        status,
                        specId,
                        utcOffset
                    } = snapshotUser.val();
                    if (!isMidwife || specId !== selectedSpecId) {
                        return;
                    }
                    const user: UserInterface = {
                        name: name,
                        surname: surname,
                        photoUrl: photoUrl,
                        description: description,
                        email: email,
                        // @ts-ignore
                        id: snapshotUser.key,
                        isMidwife: true,
                        status: status,
                        specId: specId,
                        utcOffset: utcOffset,
                        isSubscribe: false
                    };
                    users.push(user);
                });
                return users;
            });
    };

    getAvailableSpecializations = (): Promise<Specialization[]> => {
        return database()
            .ref('specialization/')
            .once('value')
            .then(snapshot => {
                let specs: Specialization[] = [];

                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const specVal = snapshotUser.val();
                    if (!specVal.is_enable) {
                        return;
                    }
                    const spec = {
                        ...specVal,
                        id: snapshotUser.key
                    };
                    specs.push(spec);
                });
                return specs;
            });
    };

    getAvailableConsultationForm = (): Promise<ConsultationForm[]> => {
        return database()
            .ref('consultationForm/')
            .once('value')
            .then(snapshot => {
                let consults: ConsultationForm[] = [];

                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const consultVal = snapshotUser.val();
                    if (!consultVal.is_enable) {
                        return;
                    }
                    const consult = {
                        ...consultVal,
                        id: snapshotUser.key
                    };
                    consults.push(consult);
                });
                return consults;
            });
    };

    subscribeOnAvailableMidwives = (on: (result: any) => void): any => {
        const ref = database().ref('/onlineMidwifes');
        ref.on('value', (snapshot: any) => {
            on && on(snapshot);
        });
        ref.on('child_changed', (snapshot: any) => {
            on && on(snapshot);
        });
    };

    unSubscribeOnAvailableMidwives = () => {
        const ref = database().ref('/onlineMidwifes');
        ref.off();
    };

    getToken = async (onNext: (token: string) => Promise<any>) => {
        const requestPermission =
            Platform.OS === 'ios'
                ? messaging().requestPermission()
                : Promise.resolve();

        return requestPermission
            .then(() => messaging().registerDeviceForRemoteMessages())
            .then(() => messaging().getToken())
            .then(token => {
                return onNext(token);
            })
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    updateToken = (token: string): Promise<any> => {
        return database()
            .ref('users/' + this.getUserId())
            .update({
                token: token,
                utcOffset: moment().utcOffset()
            });
    };

    updateApnToken = (token: string) => {
        database()
            .ref('users/' + this.getUserId())
            .update({
                apnToken: token
            });
    };

    createUser = (email: string, password: string) => {
        return this.getToken((token: string) =>
            auth()
                .createUserWithEmailAndPassword(email, password)
                .then(response => {
                    const userId = response.user.uid;
                    firebase
                        .database()
                        .ref('users/' + userId)
                        .set({
                            ...emptyUser,
                            email: email,
                            id: userId,
                            token: token
                        })
                        .then(() => {
                            return response.user.sendEmailVerification(
                                ACTION_CODE_SETTINGS
                            );
                        })
                        .catch((error: Error) => {
                            return Promise.reject(error);
                        });
                })
                .catch((error: Error) => {
                    return Promise.reject(error);
                })
        ).catch((error: Error) => {
            return Promise.reject(error);
        });
    };

    deleteUser = () => {
        return firebase
            .database()
            .ref('users/' + this.getUserId())
            .remove()
            .then(() => {
                auth().currentUser?.delete();
            })
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    addUserToQueue = (userID: string, specId: string): Promise<any> => {
        return database()
            .ref('queue/' + userID)
            .set({
                userID: userID,
                date: new Date().getTime(),
                specId: specId
            });
    };

    removeUserFromQueue = (userID: string): Promise<any> => {
        return database()
            .ref('/queue/' + userID)
            .remove();
    };

    removeCurrentUserFromQueue = (): Promise<any> => {
        return this.removeUserFromQueue(this.getUserId());
    };

    getQueue = () => {
        return database()
            .ref('/queue')
            .once('value')
            .then((snapshot: any) => {
                let queue: any[] = [];
                // @ts-ignore
                snapshot.forEach(snapshot => {
                    queue.push(snapshot.val());
                });
                queue.sort((user1, user2) => user1.date - user2.date);
                return queue;
            })
            .catch((error: Error) => {
                return Promise.reject(error);
            });
    };

    stetIncomingCallListener = (callback: (snapshot: any) => any) => {
        database()
            .ref(`/calls/${this.getUserId()}`)
            .on('value', (snapshot: any) => {
                callback(snapshot);
            });
    };

    setCallObjToUser = (
        currentId: string,
        currentUserName: string,
        destId: string,
        roomName: string,
        consultationId: string
    ) => {
        return new Promise((resolve, reject) => {
            database()
                .ref('calls/' + destId)
                .once('value')
                .then(snapshot => {
                    if (snapshot.val() !== null) {
                        const message = i18n.t('User is busy now');
                        // @ts-ignore
                        alert(message);
                        reject(message);
                    } else {
                        const callItem = {
                            callRoom: roomName,
                            userId: currentId,
                            destId: destId,
                            userName: currentUserName,
                            consultationId: consultationId
                        };
                        firebase
                            .database()
                            .ref('calls/' + destId)
                            .set(callItem)
                            .then(resolve)
                            .catch(reject);
                    }
                });
        });
    };

    removeCallObjFromUser = (destId: string) => {
        return database()
            .ref(`calls/${destId}`)
            .remove();
    };

    subscribeOnCallCancelled = (onRemoved: () => void) => {
        const ref = database().ref('calls');
        return ref.on('child_removed', (snapshot: any) => {
            if (snapshot.key === this.getUserId()) {
                ref.off();
                onRemoved();
            }
        });
    };

    unsubscribeOnCallCancelled = () => {
        database()
            .ref('calls')
            .off();
    };

    subscribeOnCallDeclined = (userId: string, onDeclined: () => void) => {
        const ref = database().ref('calls');
        return ref.on('child_removed', (snapshot: any) => {
            snapshot.key === userId && onDeclined();
            ref.off();
        });
    };

    subscribeOnConsultationUpdate = (
        consultationId: string
    ): Promise<ConsultationInterface> => {
        return new Promise(resolve => {
            const ref = database().ref(`/consultations/${consultationId}`);
            ref.on('child_changed', (snapshot: any) => {
                const consultation: ConsultationInterface = snapshot.val();
                if (consultation.isFinished && consultation.endTime) {
                    resolve(consultation);
                    ref.off();
                }
            });
            ref.on('value', (snapshot: any) => {
                const consultation: ConsultationInterface = snapshot.val();
                if (consultation.isFinished && consultation.endTime) {
                    resolve(consultation);
                    ref.off();
                }
            });
        });
    };

    addConsultation = (
        midwifeId: string,
        pregnantId: string,
        patientName: string,
        midwifeEmail: string,
        pregnantEmail: string,
        midwifeName: string,
        pregnantUtcOffset: string,
        midwifeUtcOffset: string
    ): Promise<string> => {
        return new Promise(resolve => {
            let ref = database().ref('/consultations');
            let key = ref.push().key;
            if (key === null) {
                resolve('');
                return;
            }
            ref.child(key)
                .update({
                    started: false,
                    midwifeId: midwifeId,
                    pregnantId: pregnantId,
                    isFinished: false,
                    patientName: patientName,
                    midwifeName: midwifeName,
                    midwifeEmail: midwifeEmail,
                    pregnantEmail: pregnantEmail,
                    pregnantUtcOffset: pregnantUtcOffset,
                    midwifeUtcOffset: midwifeUtcOffset
                })
                .then(() => {
                    // @ts-ignore
                    resolve(key);
                });
        });
    };

    consultationStarted = (id: string): Promise<string> => {
        return new Promise(resolve => {
            database()
                .ref(`/consultations/${id}`)
                .update({
                    started: true
                })
                .then((snapshot: any) => {
                    resolve(snapshot.key);
                });
        });
    };

    endConsultation = (consultationId: string): Promise<any> => {
        return database()
            .ref(`/consultations/${consultationId}`)
            .update({
                isFinished: true
            });
    };

    goOnline = () => {
        return this.getCurrentUser().then((user: UserInterface) => {
            database()
                .ref('onlineMidwifes/' + user.id)
                .set(user)
                .then(() => {
                    // @ts-ignore
                    this.updateUser({ status: 'Online' }).catch(console.log);
                });
        });
    };

    goOffline = () => {
        return database()
            .ref('onlineMidwifes/' + this.getUserId())
            .remove()
            .then(() => {
                // @ts-ignore
                this.updateUser({ status: 'Offline' }).catch(console.log);
            });
    };

    isOnline = (): Promise<boolean> => {
        return new Promise(resolve => {
            database()
                .ref('onlineMidwifes/' + this.getUserId())
                .once('value')
                .then((snapshot: any) => {
                    const user = snapshot.val();
                    if (user) {
                        resolve(true);
                    } else {
                        resolve(false);
                    }
                });
        });
    };

    getChargeAmount = (): Promise<number> => {
        return remoteConfig()
            .fetch(1)
            .then(() => remoteConfig().getValue('charge_amount'))
            .then((configSnapshot: any) => configSnapshot.asString());
    };

    getTermsUrl = (): Promise<string> => {
        return remoteConfig()
            .fetch(1)
            .then(() => remoteConfig().getValue('terms_url'))
            .then((configSnapshot: any) => configSnapshot.asString());
    };

    getPrivacyPolicyUrl = (): Promise<string> => {
        return remoteConfig()
            .fetch(1)
            .then(() => remoteConfig().getValue('privacy_policy_url'))
            .then((configSnapshot: any) => configSnapshot.asString());
    };

    getChatHistoryByUserId = (): Promise<any> => {
        return database()
            .ref('chatHistories')
            .orderByChild('uid')
            .equalTo(this.getUserId())
            .once('value')
            .then(snapshot => {
                let activeChatHistories: ChatHistory[] = [];
                let inActiveChatHistories: ChatHistory[] = [];
                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const chatHistoryVal = snapshotUser.val();
                    const chatHistory = {
                        ...chatHistoryVal,
                        id: snapshotUser.key
                    };
                    if (chatHistory.is_active) {
                        activeChatHistories.push(chatHistory);
                    } else {
                        inActiveChatHistories.push(chatHistory);
                    }
                });
                return { activeChatHistories, inActiveChatHistories };
            });
    };

    getActiveChatHistory = (): Promise<ChatHistory[]> => {
        return database()
            .ref('chatHistories/')
            .orderByChild('is_active')
            .equalTo(true)
            .once('value')
            .then(snapshot => {
                let chatHistories: ChatHistory[] = [];
                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const chatHistoryVal = snapshotUser.val();
                    const chatHistory = {
                        ...chatHistoryVal,
                        id: snapshotUser.key
                    };
                    chatHistories.push(chatHistory);
                });
                return chatHistories;
            });
    };

    getInActiveChatHistory = (): Promise<ChatHistory[]> => {
        return database()
            .ref('chatHistories')
            .orderByChild('is_active')
            .equalTo(false)
            .limitToLast(100)
            .once('value')
            .then(snapshot => {
                let chatHistories: ChatHistory[] = [];
                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const chatHistoryVal = snapshotUser.val();
                    const chatHistory = {
                        ...chatHistoryVal,
                        id: snapshotUser.key
                    };
                    chatHistories.push(chatHistory);
                });
                return chatHistories;
            });
    };
    getChatHistoryId = (): string | null => {
        return database()
            .ref('chatHistories')
            .push().key;
    };
    updateChatHistory = (chathistory: ChatHistory): Promise<any> => {
        if (!chathistory.id) {
            chathistory.id = database()
                .ref('chatHistories')
                .push().key;
        }
        return database()
            .ref(`chatHistories/${chathistory.id}`)
            .update(chathistory);
    };

    openChatHistory = (isMidWife: boolean, cb: any): void => {
        let activeChatHistories: ChatHistory[] = [];
        let inActiveChatHistories: ChatHistory[] = [];
        this.chatHistoryRef = database().ref('chatHistories');
        if (!isMidWife) {
            this.chatHistoryRef
                .orderByChild('uid')
                .equalTo(this.getUserId())
                .on('value', (snapshot: any) => {
                    activeChatHistories = [];
                    inActiveChatHistories = [];
                    // @ts-ignore
                    snapshot.forEach(snapshotChat => {
                        const chatHistoryVal = snapshotChat.val();
                        const chatHistory = {
                            ...chatHistoryVal,
                            id: snapshotChat.key
                        };
                        if (chatHistory.is_active) {
                            const idxActive = activeChatHistories.findIndex(
                                a => a.id === chatHistory.id
                            );
                            if (idxActive !== -1) {
                                activeChatHistories[idxActive] = chatHistory;
                            } else {
                                activeChatHistories.push(chatHistory);
                            }
                        } else {
                            const idxInActive = inActiveChatHistories.findIndex(
                                a => a.id === chatHistory.id
                            );
                            if (idxInActive !== -1) {
                                inActiveChatHistories[
                                    idxInActive
                                ] = chatHistory;
                            } else {
                                inActiveChatHistories.push(chatHistory);
                            }
                        }
                        cb({ activeChatHistories, inActiveChatHistories });
                    });
                });
        } else {
            this.getCurrentUser().then((user: UserInterface) => {
                const pendingStatus = 'PENDING';
                const activeStatus = `ACTIVE_${user.id}`;
                const inActiveStatus = `INACTIVE_${user.id}`;
                let pendingChatHistories: ChatHistory[] = [];
                this.chatHistoryRef
                    .orderByChild('status')
                    .equalTo(pendingStatus)
                    .on('value', (snapshot: any) => {
                        pendingChatHistories = [];
                        if(snapshot.val() === null){
                            cb({
                                activeChatHistories,
                                inActiveChatHistories
                            });
                            return;
                        }
                        // @ts-ignore
                        snapshot.forEach(snapshotChat => {
                            const chatHistoryVal = snapshotChat.val();
                            const chatHistory = {
                                ...chatHistoryVal,
                                id: snapshotChat.key
                            };
                            const idxActive = pendingChatHistories.findIndex(
                                a => a.id === chatHistory.id
                            );
                            if (idxActive !== -1) {
                                pendingChatHistories[idxActive] = chatHistory;
                            } else {
                                pendingChatHistories.push(chatHistory);
                            }
                            inActiveChatHistories = inActiveChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            activeChatHistories = activeChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            let history = pendingChatHistories.concat(
                                activeChatHistories
                            );
                            cb({
                                activeChatHistories: history,
                                inActiveChatHistories
                            });
                        });
                    });
                this.chatHistoryRef
                    .orderByChild('status')
                    .equalTo(activeStatus)
                    .on('value', (snapshot: any) => {
                        activeChatHistories = [];
                        // @ts-ignore
                        snapshot.forEach(snapshotChat => {
                            const chatHistoryVal = snapshotChat.val();
                            const chatHistory = {
                                ...chatHistoryVal,
                                id: snapshotChat.key
                            };
                            const idxActive = activeChatHistories.findIndex(
                                a => a.id === chatHistory.id
                            );
                            if (idxActive !== -1) {
                                activeChatHistories[idxActive] = chatHistory;
                            } else {
                                activeChatHistories.push(chatHistory);
                            }
                            inActiveChatHistories = inActiveChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            pendingChatHistories = pendingChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            let history = pendingChatHistories.concat(
                                activeChatHistories
                            );
                            cb({
                                activeChatHistories: history,
                                inActiveChatHistories
                            });
                        });
                    });

                this.chatHistoryRef
                    .orderByChild('status')
                    .equalTo(inActiveStatus)
                    .on('value', (snapshot: any) => {
                        inActiveChatHistories = [];
                        // @ts-ignore
                        snapshot.forEach(snapshotChat => {
                            const chatHistoryVal = snapshotChat.val();
                            const chatHistory = {
                                ...chatHistoryVal,
                                id: snapshotChat.key
                            };
                            inActiveChatHistories.push(chatHistory);
                            activeChatHistories = activeChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            pendingChatHistories = pendingChatHistories.filter(
                                a => a.id !== chatHistory.id
                            );
                            let history = pendingChatHistories.concat(
                                activeChatHistories
                            );
                            cb({
                                activeChatHistories: history,
                                inActiveChatHistories
                            });
                        });
                    });
            });
        }
    };
    closeChatHistory = (): void => {
        if (this.chatHistoryRef) {
            this.chatHistoryRef.off('child_added');
        }
    };
    openChat = (id: string, cb: any): Promise<ChatInterface[]> => {
        let chats: ChatInterface[] = [];
        this.chatRef = database()
            .ref('chat')
            .child(id);

        return this.chatRef.on('child_added', (snapshot: any) => {
            // @ts-ignore
            let chatVal = snapshot.val();
            const key = `${snapshot.key}.${APP_SECRET}`.replace(/[^a-zA-Z0-9]+/g, "-")
            if (chatVal.msg){
                const decryptMsg = CryptoJS.AES.decrypt(chatVal.msg, key).toString(CryptoJS.enc.Utf8);
                chatVal = {
                    id: snapshot.key,
                    ...JSON.parse(decryptMsg)
                };
            } 
            const chat = {
                ...chatVal,
                id: snapshot.key
            };
            chats.push(chat);
            cb(chats);
        });
    };
    closeChat = (): void => {
        if (this.chatRef) {
            this.chatRef.off('child_added');
        }
    };
    addChatMsg = (chat: ChatInterface): void => {
        const chatHistoryId = this.chatRef.key;
        chat.id = this.chatRef.push().key;
        const key = `${chat.id}.${APP_SECRET}`.replace(/[^a-zA-Z0-9]+/g, "-")
        const encyptedMsg = CryptoJS.AES.encrypt(JSON.stringify(chat), key).toString();
        console.log(chat, encyptedMsg);
        // return;
        this.chatRef.child(`${chat.id}`).set({msg: encyptedMsg});

        // remove chat activation call when user reply into inactive chat
        /* this.getCurrentUser().then((user: UserInterface) => {
            if (!user.isMidwife) {
                database()
                    .ref(`chatHistories/${chatHistoryId}/is_active`)
                    .set(true);
            }
        }); */
        database()
            .ref(`chatHistories/${chatHistoryId}/msg`)
            .update(chat);
    };

    addChatImg = (chat: ChatInterface): Promise<any> => {
        return new Promise((resolve, reject) => {
            const chatHistoryId = this.chatRef.key;
            if (chat.img) {
                this.uploadChatImage(chatHistoryId, chat.img)
                    .then((downloadURL: string) => {
                        chat.img = downloadURL;
                        chat.id = this.chatRef.push().key;
                        const key = `${chat.id}.${APP_SECRET}`.replace(/[^a-zA-Z0-9]+/g, "-")
                        const encyptedMsg = CryptoJS.AES.encrypt(JSON.stringify(chat), key).toString();
                        this.chatRef.child(chat.id).set({msg: encyptedMsg});
                        // remove chat activation call when user reply into inactive chat
                        /* this.getCurrentUser().then((user: UserInterface) => {
                            if (!user.isMidwife) {
                                database()
                                    .ref(
                                        `chatHistories/${chatHistoryId}/is_active`
                                    )
                                    .set(true);
                            }
                        }); */
                        database()
                            .ref(`chatHistories/${chatHistoryId}/msg`)
                            .update(chat)
                            .then(resolve)
                            .catch(reject);
                    })
                    .catch(reject);
            } else {
                reject({ message: 'Image not found!' });
            }
        });
    };

    getAvailableTokens = (): any => {
        return new Promise((resolve, reject) => {
            functions()
                .httpsCallable('availableTokens')()
                .then(resolve)
                .catch(reject);
        });
    };

    isSubscriptionActive = (): any => {
        return new Promise((resolve, reject) => {
            functions()
                .httpsCallable('isSubscriptionActive')()
                .then(resolve)
                .catch(reject);
        });
    };

    updateSubscriptionData = (
        subscriptionTransaction: SubscriptionTransaction
    ): any => {
        return new Promise((resolve, reject) => {
            functions()
                // .httpsCallable('updateSubscriptionData')(
                .httpsCallable(
                    Platform.OS === 'ios'
                        ? 'updateSubscriptionData'
                        : 'updateSubscriptionDataV2'
                )(subscriptionTransaction)
                .then(resolve)
                .catch(reject);
        });
    };

    logEssentialInfo = async (): Promise<void> => {
        try {
            const logInfo = functions().httpsCallable('logEssentialInfo');
            const result = await logInfo();
            console.log('logEssentialInfo result ---> ', result);
        } catch (error) {
            console.error('Error calling function:', error);
        }
    };
   
    checkSubscriptionExpiry = (
        subscriptionTransaction: SubscriptionTransaction
    ): any => {
        return new Promise((resolve, reject) => {
            functions()
                // .httpsCallable('checkExpirySubscriptionDetails')(
                .httpsCallable(
                    Platform.OS === 'ios'
                        ? 'checkExpirySubscriptionDetails'
                        : 'checkExpirySubscriptionDetailsV2'
                )(subscriptionTransaction)
                .then(resolve)
                .catch(reject);
        });
    };

    useGiftCode = (GiftCode: string): any => {
        return new Promise((resolve, reject) => {
            functions()
                .httpsCallable('useGiftCode')(GiftCode)
                .then(resolve)
                .catch(reject);
        });
    };

    verifyGiftCode = (GiftCode: string): any => {
        return new Promise((resolve, reject) => {
            functions()
                .httpsCallable('verifyGiftCode')(GiftCode)
                .then(resolve)
                .catch(reject);
        });
    };

    getSubscriptionOffers = (): Promise<SubscriptionOfferV2[]> => {
        return database()
            .ref('subscriptionOffersV2')
            .once('value')
            .then(snapshot => {
                let subscriptionOffers: SubscriptionOfferV2[] = [];

                // @ts-ignore
                snapshot.forEach(snapshotUser => {
                    const subscriptionOffer = snapshotUser.val();
                    if (!subscriptionOffer.isActive) {
                        return;
                    }
                    const subscription = {
                        ...subscriptionOffer,
                        id: snapshotUser.key.replace(/-/gi, '.')
                    };
                    subscriptionOffers.push(subscription);
                });
                subscriptionOffers.sort((a,b) => a.index - b.index)
                return subscriptionOffers;
            });
    };

    checkUpdate = (): Promise<any> => {
        return new Promise((resolve) => {
            database()
            .ref('/update/' + Platform.OS)
            .once('value')
            .then(snapshot => {
                let data: any = snapshot.val();
                if(data && data.newVersion > DeviceInfo.getBuildNumber()){
                    let actionBtn=[];
                    if(data.minVersion <= DeviceInfo.getBuildNumber())
                        actionBtn.push({ text: "Cancel", onPress: () => resolve(null) })
                    actionBtn.push({ text: "OK", onPress: () => Linking.openURL(data.url) })
                    Alert.alert(
                       data.title,
                       data.description ,
                       actionBtn,
                       { cancelable: actionBtn.length > 1}
                    )
                } else {
                    resolve(null)
                }
            }).catch(resolve);
     });
    };

    getVideos = (): Promise<LibraryVideo[]> => {
        return new Promise((resolve, reject) => {
            database()
                .ref('videos')
                .once('value')
                .then((snapshot: any) => {
                    const videos: LibraryVideo[] = [];
                    snapshot.forEach((snapshotVideo: any) => {
                        const video: LibraryVideo = snapshotVideo.val();
                        videos.push(video);
                    });
                    resolve(videos);
                }).catch(reject);
        });
    };

    getVideoCategories = (): Promise<{ [key: string]: VideoCategory }> => {
        return new Promise((resolve, reject) => {
            database()
                .ref('categories')
                .once('value')
                .then((snapshot: any) => {
                    const categories: { [key: string]: VideoCategory } = snapshot.val();
                    resolve(categories);
                }).catch(reject);
        });
    };

    getSandboxEmails = (): Promise<string[]> => {
        return new Promise((resolve, reject) => {
            database()
                .ref('sandboxEmails')
                .once('value')
                .then((snapshot: any) => {
                    const sandboxEmails: string[] = snapshot.val();
                    resolve(sandboxEmails);
                }).catch(reject);
        });
    };

    getLocalization = () => {
        return database()
            .ref('/localization')
            .on('value', (snapshot: any) => {
                i18n.translations = snapshot.val();
                // console.log(i18n.translations);
                
            });
    };

    getWeightCurves = () => {
        return new Promise((resolve, reject) => {
         database()
            .ref('/weightCurves')
            .once('value', (snapshot: any) => {
                const weightCurves: number[] = snapshot.val();
                console.log(weightCurves);
                resolve(weightCurves);
            }).catch(reject);
        });
    };

    cancelSubscriptionV2 = (data: { cancellationDateTime?: string; expiryCheck?: boolean }): any => {
        return new Promise((resolve, reject) => {
            console.log('Calling subscriptionCancelV2 with data:', data);
            functions()
                .httpsCallable('subscriptionCancelV2')(data)
                .then(result => {
                    console.log('subscriptionCancelV2 result:', result);
                    resolve(result);
                })
                .catch(error => {
                    console.error('Error calling subscriptionCancelV2:', error);
                    reject(error);
                });
        });
    };
}

export default FirebaseApi;
