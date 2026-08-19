import React, { ReactElement } from 'react';
import {
    EventSubscription,
    Navigation,
    Options
} from 'react-native-navigation';
import { connect } from 'react-redux';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-community/async-storage';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import { INCOMING_CALL_SCREEN } from '../registerScreens';
import i18n from '../../assets/localization/i18n';
// @ts-ignore
import CardView from 'react-native-cardview';
import styles from './styles';
import { AppState } from '../../store/rootReducer';
import { emptyUser, UserInterface } from '../../network/data/UserInterface';
import CallScreen from '../call_screen/CallScreen';
import { requestPermissions } from '../../utils/PermissionUtils';
import FirebaseApi from '../../network/FirebaseApi';
import getImgByName from '../../assets/imgs/getImgByName';
import { updateUser } from '../../store/user/actions';
import * as Animatable from 'react-native-animatable';
const Sound = require('react-native-sound');
Sound.setCategory('Playback');
// @ts-ignore
import KeepAwake from 'react-native-keep-awake';
import {
    CALL_ANSWERED,
    CALL_CANCELED,
    CALL_STATUS,
    endCurrentCall,
    showCall
} from '../../utils/CallKeep';
import { isDanishNow, isIphone } from '../../utils/Utils';
import { Specialization } from '../../network/data/Specialization';
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    id: string;
    roomName?: string;
    consultationId?: string;
}

interface PropsFromState {
    currentUser: UserInterface;
    specs: Specialization[];
}

interface PropsFromDispatch {
    updateUser: typeof updateUser;
}

interface State {
    user: UserInterface;
}

const initialState: State = {
    user: emptyUser
};

const defaultProps: Props = {
    componentId: '',
    id: ''
};

class IncomingCallScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    ring: Sound | undefined;
    static defaultProps: Props = defaultProps;
    // @ts-ignore
    navigationEventListener: EventSubscription;

    static showIncomingCallScreen(
        id: string,
        roomName: string,
        consultationId: string
    ) {
        Navigation.showModal({
            component: {
                name: INCOMING_CALL_SCREEN,
                passProps: {
                    id: id,
                    roomName: roomName,
                    consultationId: consultationId
                }
            }
        }).catch();
    }

    async componentDidAppear() {
        const callStatus = await AsyncStorage.getItem(CALL_STATUS);
        if (callStatus === CALL_ANSWERED) {
            this._onAnswerButtonPress();
        }
        await AsyncStorage.setItem(CALL_STATUS, CALL_CANCELED);
    }

    componentWillMount(): void {
        const { id, componentId } = this.props;
        FirebaseApi.instance.getUser(id).then((user: UserInterface) => {
            this.setState({ user }, () => {
                 this.ring = new Sound(
                    isIphone ? 'ring_phone.wav' : 'ring_phone.mp3',
                    Sound.MAIN_BUNDLE,
                    (error: any) => {
                        if (error) {
                            console.log('failed to load the sound', error);
                            return;
                        }
                        this.ring?.setVolume(1);
                        // Play the sound with an onEnd callback
                        this.ring?.play(success => {
                            if (success) {
                                console.log('successfully finished playing');
                            } else {
                                console.log(
                                    'playback failed due to audio decoding errors'
                                );
                            }
                        });
                    }
                );
                // if (isIphone)
                //     showCall(
                //         `${user.name} ${user.surname}`,
                //         this._onAnswerButtonPress,
                //         this._onEndButtonPress
                //     ).catch();
            });
        });
        FirebaseApi.instance.subscribeOnCallCancelled(() => {
            endCurrentCall().then(() => {
                Navigation.dismissModal(componentId).catch();
            });
        });
    }

    static options(): Options {
        return getDefaultOptions(' ', true, true);
    }

    componentDidMount(): void {
        this.navigationEventListener = Navigation.events().bindComponent(this);
        KeepAwake.activate();
    }

    componentWillUnmount(): void {
        FirebaseApi.instance.unsubscribeOnCallCancelled();
        KeepAwake.deactivate();
        this.ring?.release();
    }

    getSpecTitle = (): string => {
        const { user } = this.state;
        const { specs } = this.props;
        let mySpec = 'Specialist';
        specs.forEach((spec: any) => {
            if (spec.id === user.specId)
            {
                mySpec = isDanishNow() ? spec.title_da : spec.title_en;
            }
        });
        return mySpec;
    };

    render(): ReactElement<any> {
        // console.log('IncomingCallScreen', 'render()');
        const { user } = this.state;
        const { name, surname, photoUrl, description } = user;
        const noPhotoPlaceholder = getImgByName('ic_profile_picture');

        let source = {};
        if (photoUrl && photoUrl !== '') {
            source = {
                uri: photoUrl
            };
        } else {
            source = noPhotoPlaceholder;
        }

        return (
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.titleText}>
                        {i18n.t('Incoming call')}
                    </Text>
                    <CardView
                        cardElevation={1}
                        cardMaxElevation={0}
                        cornerRadius={4}
                        style={styles.cardView}>
                        <Text style={styles.name}>{`${name} ${surname}`}</Text>
                        <Text style={styles.userRole}>
                            {user.isMidwife
                                ? this.getSpecTitle()
                                : i18n.t('Pregnant')}
                        </Text>
                        <Text style={styles.descriptionTitle}>
                            {i18n.t('Short description')}
                        </Text>
                        <Text style={styles.descriptionText}>
                            {description}
                        </Text>
                    </CardView>
                    <Animatable.Image
                        animation="pulse"
                        easing="ease-out"
                        iterationCount="infinite"
                        source={source}
                        style={styles.avatar}
                    />

                    <TouchableOpacity
                        style={styles.endBtn}
                        onPress={this._onEndButtonPress}>
                        <Image source={getImgByName('ic_call_fiinish')} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.answerBtn}
                        onPress={this._onAnswerButtonPress}>
                        <Image source={getImgByName('ic_call_answer')} />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    _onEndButtonPress = () => {
        this.ring?.stop();
        const { currentUser, componentId } = this.props;
        FirebaseApi.instance.removeCallObjFromUser(currentUser.id).then(() => {
            // Navigation.dismissModal(componentId).catch();
             Navigation.popToRoot(componentId)
                 .then(() => {
                     Navigation.mergeOptions('BOTTOM_TABS_LAYOUT', {
                         bottomTabs: {
                             currentTabIndex: 1
                         }
                     });
                 })
                 .catch();
        });
    };

    _onAnswerButtonPress = () => {
        this.ring?.stop();
        requestPermissions().then((granted: boolean) => {
            const {
                currentUser,
                roomName,
                consultationId,
                componentId
            } = this.props;
            const { user } = this.state;

            if (user.isMidwife) {
                this.props.updateUser({ status: 'Offline' });
            }

            if (granted) {
                Navigation.dismissModal(componentId).then(() => {
                    // @ts-ignore
                    CallScreen.startCallScreen(
                        currentUser,
                        user,
                        roomName,
                        consultationId
                    );
                });
            }
        });
    };
}

// @ts-ignore
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        currentUser: appState.userStore.user,
        specs: appState.specStore.specs
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUser
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(IncomingCallScreen);
