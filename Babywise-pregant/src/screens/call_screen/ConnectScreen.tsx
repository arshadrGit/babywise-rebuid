import React from 'react'
// @ts-ignore
import {TwilioVideoLocalView, TwilioVideoParticipantView, TwilioVideo} from 'react-native-twilio-video-webrtc'
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay'

import {
    SafeAreaView,
    Text,
    View
} from 'react-native'
import axios from 'axios'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {requestPermissions} from '../../utils/PermissionUtils'
import {getId} from '../../utils/Utils'
import styles from './styles'
import {getDefaultOptions} from '../../utils/NavigationUtils'
import {Navigation} from 'react-native-navigation'
import {CALL_SCREEN, CONNECT_SCREEN} from '../registerScreens'
import LoginScreen from '../login_screen/LoginScreen'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import {ButtonGreen} from '../../components/buttons/ButtonGreen'
import {ButtonGray} from '../../components/buttons/ButtonGray'
import {PRIMARY_COLOR} from '../../appConstants'
import i18n from '../../assets/localization/i18n'
import firebase from '@react-native-firebase/app';

export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId?: string
}

interface PropsFromState {
}

interface PropsFromDispatch {
}

interface State {
    token?: string,
    loading: boolean
}

const initialState: State = {
    token: null,
    loading: false
}

const defaultProps: Props = {}

class ConnectScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startConnectScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: CONNECT_SCREEN
            }
        })
    }

    static options(): Options {
        return getDefaultOptions('Test BabyWise Video Call', true)
    }

    shouldComponentUpdate(): boolean {
        return false
    }


    _onConnectButtonPress = () => {
        requestPermissions().then((granted) => {
            if (granted) {
                this.startCallScreen()
            }
        })
    }

    _onLogOutButtonPress = () => {
        firebase
            .auth()
            .signOut()
            .then(() => {
                LoginScreen.startLoginScreen();
            });
    };

    componentDidMount() {
        this.setState({
            loading: true
        })
        axios.get(`https://yellow-crocodile-6305.twil.io/video-token?identity=${getId()}`)
            .then(response => {
                this.setState({
                    token: response.data.token,
                    loading: false
                })
            })
    }

    startCallScreen = (): void => {
        Navigation.push(this.props.componentId, {
            component: {
                name: CALL_SCREEN,
                passProps: {
                    token: this.state.token
                }
            }
        }).catch()
    }

    render() {
        const {loading} = this.state

        return (
            <KeyboardAwareScrollView style={styles.container}>
                <Spinner visible={loading}
                         color={PRIMARY_COLOR}/>

                <SafeAreaView>
                    <View style={styles.formContainer}>
                        <View>
                            <Text style={styles.textTitle}>{i18n.t('Test video call')}</Text>
                            <Text style={styles.textSubTitle}>
                                {i18n.t('Press connect for connection to test room, and wait for your participant')}
                            </Text>

                            <ButtonGreen
                                title={i18n.t('Connect')}
                                marginTop={120}
                                onPress={this._onConnectButtonPress}
                            />
                            <ButtonGray
                                title={i18n.t('Log out')}
                                marginTop={40}
                                onPress={this._onLogOutButtonPress}
                            />
                        </View>
                    </View>
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }
}

export default ConnectScreen