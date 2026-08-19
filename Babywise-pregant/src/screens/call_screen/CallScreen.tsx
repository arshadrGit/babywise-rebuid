import React from 'react';
// @ts-ignore
import {
    TwilioVideo,
    TwilioVideoLocalView,
    TwilioVideoParticipantView
} from 'react-native-twilio-video-webrtc';
import {
    Image,
    LayoutChangeEvent,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import styles from './styles';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import { EventSubscription, Navigation } from 'react-native-navigation';
import { AddVideoEntity } from '../../network/data/twilio/AddVideoEntity';
import axios from 'axios';
import { CALL_SCREEN } from '../registerScreens';
import { UserInterface } from '../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../assets/imgs/getImgByName';
import * as Animatable from 'react-native-animatable';
import { TRANSPARENT_CALL_BUTTON } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
// @ts-ignore
import KeepAwake from 'react-native-keep-awake';
import { timeToString } from '../../utils/Utils';
import EndPregnantCallScreen from '../end_call/EndPregnantCallScreen';
import EndMidwifeCallScreen from '../end_call/EndMidwifeCallScreen';
import { ConsultationInterface } from '../../network/data/ConsultationInterface';
import {
    checkIsOnline,
    goOffline,
    goOnline,
    updateUser,
    getAvailableTokens
} from '../../store/user/actions';
import { connect } from 'react-redux';
import { endCurrentCall } from '../../utils/CallKeep';
import i18n from '../../assets/localization/i18n';
import { AppState } from '../../store/rootReducer';

enum Status {
    Connected,
    Disconnected,
    Connecting
}

export interface VideoTrack {
    participantSid: string;
    videoTrackSid: string;
}

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId?: string;
    token?: string;
    currentUser?: UserInterface;
    destUser?: UserInterface;
    roomName?: string;
    consultationId?: string;
}

interface PropsFromState {
    rootComponentId: string;
}

interface PropsFromDispatch {
    goOffline: typeof goOffline;
    goOnline: typeof goOnline;
    updateUser: typeof updateUser;
    checkIsOnline: typeof checkIsOnline;
    getAvailableTokens: typeof getAvailableTokens;
}

interface State {
    isAudioEnabled: boolean;
    isVideoEnabled: boolean;
    status: Status;
    videoTrack?: VideoTrack;
    buttonsWidth: number;
    startTime: number;
    remaining: number;
    consultationId: string;
    midwifeWasOffline: boolean;
    participantWasConnected: boolean;
}

const initialState: State = {
    isAudioEnabled: true,
    isVideoEnabled: true,
    status: Status.Connecting,
    videoTrack: null,
    buttonsWidth: 72,
    startTime: 0,
    remaining: 0,
    consultationId: null,
    midwifeWasOffline: false,
    participantWasConnected: false
};

const defaultProps: Props = {};

class CallScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    twilioVideo: TwilioVideo;
    navigationEventListener: EventSubscription;
    connectTimeOut: number;

    static startCallScreen(
        currentUser: UserInterface,
        destUser: UserInterface,
        roomName?: string,
        consultationId?: string
    ) {
        Navigation.showOverlay({
            component: {
                name: CALL_SCREEN,
                passProps: {
                    currentUser: currentUser,
                    destUser: destUser,
                    roomName: roomName,
                    consultationId: consultationId
                }
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null, false, false);
    }

    _startTimer = () => {
        this.setState(
            {
                startTime: new Date().getTime()
            },
            () => {
                setInterval(() => {
                    const { startTime } = this.state;
                    const newDate = new Date().getTime();
                    const remaining = newDate - startTime;

                    this.setState({
                        remaining: remaining
                    });
                }, 1000);
            }
        );
    };

    _onEndButtonPress = () => {
        FirebaseApi.instance
            .endConsultation(
                this.props.consultationId || this.state.consultationId
            )
            .catch(console.log);
        this._onRoomDidDisconnect();
        // Navigation.dismissOverlay(componentId).catch()
        // FirebaseApi.instance.removeCallObjFromUser(destUser.id).then()
    };

    _onMuteButtonPress = () => {
        this.twilioVideo
            .setLocalAudioEnabled(!this.state.isAudioEnabled)
            .then((isEnabled: boolean) =>
                this.setState({ isAudioEnabled: isEnabled })
            );
    };

    _onFlipButtonPress = () => {
        this.twilioVideo.flipCamera();
    };

    _onRoomDidConnect = () => {
        const {
            currentUser,
            destUser,
            roomName,
            consultationId,
            componentId
        } = this.props;
        const newRoomName = destUser.id + currentUser.id;
        const finalRoomName = roomName || newRoomName;

        const midwife = currentUser.isMidwife ? currentUser : destUser;
        const pregnant = !currentUser.isMidwife ? currentUser : destUser;

        this.setState({ status: Status.Connected }, () => {
            if (consultationId) this._subscribeOnEnd(consultationId);

            FirebaseApi.instance.subscribeOnCallDeclined(destUser.id, () => {
                Navigation.dismissOverlay(componentId).catch();
            });

            if (!consultationId) {
                FirebaseApi.instance
                    .addConsultation(
                        midwife.id,
                        pregnant.id,
                        `${pregnant.name} ${pregnant.surname}`,
                        midwife.email,
                        pregnant.email,
                        `${midwife.name} ${midwife.surname}`,
                        pregnant.utcOffset,
                        midwife.utcOffset
                    )
                    .then((id: string) => {
                        this.setState({ consultationId: id });
                        this._subscribeOnEnd(id);

                        ////////////////////////////////////////////////////////////////////////
                        // Create call object, with will be a signal that you calling to him  //
                        // and he can answer and connect to this room                         //
                        ////////////////////////////////////////////////////////////////////////
                        FirebaseApi.instance
                            .setCallObjToUser(
                                currentUser.id,
                                currentUser.name + ' ' + currentUser.surname,
                                destUser.id,
                                finalRoomName,
                                id
                            )
                            .then(() => {
                                /////////////////
                                // Remove user //
                                /////////////////
                                FirebaseApi.instance
                                    .removeUserFromQueue(destUser.id)
                                    .then();
                            })
                            .catch(() =>
                                Navigation.dismissOverlay(componentId).catch()
                            );
                    });
            }
        });
    };
    _onRoomDidDisconnect = () => {
        Navigation.dismissOverlay(this.props.componentId).catch();
    };

    _onRoomDidFailToConnect = () => {
        this.setState({ status: Status.Disconnected });
    };

    _onParticipantAddedVideoTrack = (data: AddVideoEntity) => {
        const { participant, track } = data;
        this.setState(
            {
                videoTrack: {
                    participantSid: participant.sid,
                    videoTrackSid: track.trackSid
                },
                participantWasConnected: true
            },
            () => {
                this._startTimer();
            }
        );

        // GET AMOUNT FROM REMOTE CONFIG
        this.chargeMoney();

        FirebaseApi.instance
            .consultationStarted(
                this.state.consultationId || this.props.consultationId
            )
            .catch();
    };

    private chargeMoney() {
        const { currentUser } = this.props;
        if (currentUser.isMidwife) return;

        FirebaseApi.instance
            .getChargeAmount()
            // CREATE CHARGE
            .then(amount => FirebaseApi.instance.createCharge(amount))
            .catch();
    }

    _onParticipantRemovedVideoTrack = () => {
        this.setState({ videoTrack: null });
    };

    _subscribeOnEnd = (id: string) => {
        const {
            destUser,
            currentUser,
            componentId,
            updateUser,
            goOnline
        } = this.props;
        /////////////////////////////////////////////////////////////////////
        // Subscribe on consultation changing from all sides               //
        // to close call immediately when destination user is disconnected //
        /////////////////////////////////////////////////////////////////////
        FirebaseApi.instance
            .subscribeOnConsultationUpdate(id)
            .then((consultation: ConsultationInterface) => {
                const {
                    participantWasConnected,
                    midwifeWasOffline
                } = this.state;

                ///////////////////////////////////////////////////////////
                // Set Online status for open possibility incoming calls //
                ///////////////////////////////////////////////////////////
                if (currentUser.isMidwife && !midwifeWasOffline) {
                    goOnline();
                } else {
                    updateUser({ status: 'Online' });
                }

                if (currentUser.isMidwife && participantWasConnected)
                    {EndMidwifeCallScreen.startEndMidwifeCallScreen(consultation)}
                else if (participantWasConnected)
                    {EndPregnantCallScreen.startEndPregnantCallScreen()}

                Navigation.dismissOverlay(componentId).catch();
                FirebaseApi.instance.removeCallObjFromUser(destUser.id).then();

            });
    };

    componentDidDisappear() {
        clearTimeout(this.connectTimeOut);
        this.twilioVideo.disconnect();
    }

    async componentDidAppear() {
        const { currentUser, destUser, roomName, componentId } = this.props;
        const newRoomName = destUser.id + currentUser.id;
        const finalRoomName = roomName || newRoomName;
        const isMidwife = currentUser.isMidwife;

        //////////////////////
        // Get token twilio //
        //////////////////////
        try {
            const response = await axios.get(
                `https://yellow-crocodile-6305.twil.io/video-token?identity=${
                    currentUser.id
                }&roomName=${finalRoomName}`
            );
        console.log('yellow-crocodile response', response);
        this.twilioVideo.connect({
            roomName: finalRoomName || newRoomName,
            accessToken: response.data.token
        });
        this.twilioVideo.setRemoteAudioEnabled(true)
        if (isMidwife) {
            const isMidwifeOnline = await FirebaseApi.instance.isOnline();
            this.setState({ midwifeWasOffline: !isMidwifeOnline });
        }
        } catch (error) {
            console.error('Error fetching twillio token:', error);
            // Handle the error appropriately, e.g., show an error message
        }

        ////////////////////////////////////////////////////////////
        // Set Offline status for prevent multiple incoming calls //
        ////////////////////////////////////////////////////////////
        isMidwife
            ? this.props.goOffline()
            : this.props.updateUser({ status: 'Offline' });

        FirebaseApi.instance.subscribeOnCallDeclined(destUser.id, () => {
            Navigation.dismissOverlay(componentId).catch();
        });
    }

    componentDidMount() {
        this.navigationEventListener = Navigation.events().bindComponent(this);
        KeepAwake.activate();
    }

    componentWillUnmount() {
        if (this.navigationEventListener) {
            this.navigationEventListener.remove();
        }
        KeepAwake.deactivate();
        endCurrentCall().catch();
        const { getAvailableTokens, rootComponentId } = this.props;
        setTimeout(() => getAvailableTokens(), 1000);
        Navigation.popToRoot(rootComponentId);
    }

    render() {
        return (
            <View style={styles.container}>
                {this.getConnectedBody()}
                <TwilioVideo
                    ref={this.handleTwilioVideoRef}
                    onRoomDidConnect={this._onRoomDidConnect}
                    onRoomDidDisconnect={this._onRoomDidDisconnect}
                    onRoomDidFailToConnect={this._onRoomDidFailToConnect}
                    onParticipantAddedVideoTrack={
                        this._onParticipantAddedVideoTrack
                    }
                    onParticipantRemovedVideoTrack={
                        this._onParticipantRemovedVideoTrack
                    }
                />
            </View>
        );
    }

    getConnectedBody = () => {
        const { videoTrack, remaining, status } = this.state;
        const { currentUser, destUser } = this.props;
        const connected = status === Status.Connected && videoTrack !== null;
        return (
            <View style={styles.callContainer}>
                <View style={styles.selfImagePlaceholderContainer}>
                    <FastImage
                        source={{
                            uri: currentUser.photoUrl,
                            priority: FastImage.priority.high
                        }}
                        style={styles.selfImagePlaceholder}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                    <View style={styles.selfImagePlaceholderMask} />
                </View>
                {connected && (
                    <TwilioVideoParticipantView
                        style={styles.remoteVideo}
                        key={videoTrack.videoTrackSid}
                        trackIdentifier={videoTrack}
                    />
                )}
                <SafeAreaView style={styles.safeArea}>
                    <View style={styles.safeView}>
                        {connected ? (
                            <>
                                <Text style={styles.userName}>
                                    {`${destUser.name} ${destUser.surname}`}
                                </Text>
                                <Text style={styles.timer}>
                                    {timeToString(remaining)}
                                </Text>

                                <View style={styles.localVideoContainer}>
                                    <TwilioVideoLocalView
                                        enabled
                                        style={styles.localVideo}
                                    />
                                </View>
                            </>
                        ) : (
                            this.getConnectingView()
                        )}
                        {status === Status.Connected &&
                            this.getButtonsContainer()}
                    </View>
                </SafeAreaView>
            </View>
        );
    };

    getButtonsContainer = () => {
        const { isAudioEnabled, buttonsWidth } = this.state;
        const borderRadius = buttonsWidth / 2;
        return (
            <View style={styles.buttonsContainer}>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        onPress={this._onMuteButtonPress}
                        onLayout={this._handleOnEventButton}
                        style={{
                            backgroundColor: isAudioEnabled
                                ? TRANSPARENT_CALL_BUTTON
                                : 'white',
                            height: buttonsWidth,
                            borderRadius: borderRadius,
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                        <Image
                            source={getImgByName(
                                isAudioEnabled ? 'ic_unmute' : 'ic_mute_black'
                            )}
                        />
                    </TouchableOpacity>
                </View>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        onPress={this._onEndButtonPress}
                        style={{
                            backgroundColor: 'red',
                            height: buttonsWidth,
                            borderRadius: borderRadius,
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                        <Image source={getImgByName('ic_call_fiinish')} />
                    </TouchableOpacity>
                </View>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        onPress={this._onFlipButtonPress}
                        style={{
                            backgroundColor: TRANSPARENT_CALL_BUTTON,
                            height: buttonsWidth,
                            borderRadius: borderRadius,
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                        <Image source={getImgByName('ic_revert_white')} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    _handleOnEventButton = (event: LayoutChangeEvent) => {
        if (this.state.buttonsWidth !== event.nativeEvent.layout.width) {
            this.setState({
                buttonsWidth: event.nativeEvent.layout.width
            });
        }
    };

    getConnectingView = () => {
        const { destUser } = this.props;
        const source = {
            uri: destUser.photoUrl,
            priority: FastImage.priority.high
        };

        return (
            <View style={styles.connectingContainer}>
                <Animatable.View
                    animation="pulse"
                    easing="ease-out"
                    iterationCount="infinite"
                    style={styles.animatedAvatarContainer}>
                    <FastImage
                        source={source}
                        style={styles.avatar}
                        resizeMode={FastImage.resizeMode.cover}
                    />
                </Animatable.View>
                <Text style={styles.connectingName}>
                    {`${destUser.name} ${destUser.surname}`}
                </Text>
                <Text style={styles.connecting}>{i18n.t('Connecting')}</Text>
            </View>
        );
    };

    handleTwilioVideoRef = (ref: TwilioVideo) => {
        this.twilioVideo = ref;
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        rootComponentId: appState.availableMidwifeStore.componentId
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUser,
    goOffline,
    goOnline,
    checkIsOnline,
    getAvailableTokens
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(CallScreen);
