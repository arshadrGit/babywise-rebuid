import React from 'react'
import {View, SafeAreaView, Text, Image} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getAuthOptions} from '../../utils/NavigationUtils'

import styles from './styles'
import getImgByName from '../../assets/imgs/getImgByName'
import {Navigation} from 'react-native-navigation'
import {SEND_EMAIL_SCREEN, startBottomRoot} from '../registerScreens'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import LoginScreen from '../login_screen/LoginScreen'
import i18n from '../../assets/localization/i18n'
import firebase from '@react-native-firebase/app';
import dynamicLinks from '@react-native-firebase/dynamic-links';
import FirebaseLinksModal from '../../components/modal/FirebaseLinksModal'
import {RedButton} from '../../components/buttons/RedButton'

/// SETUP SCREEN ///
export type AllProps = Props & PropsFromState & PropsFromDispatch

export enum LinkType {
    EmailVerify,
    ResetPassword
}

interface Props {
    componentId?: string,
    type?: LinkType
}

interface PropsFromState {
}

interface PropsFromDispatch {
}

interface State {
    emailLink?: string
}

const initialState: State = {
    emailLink: null
}

const defaultProps: Props = {
    type: LinkType.EmailVerify
}
/// ------ ------ ///


const logosrc = getImgByName('logo_no_bg')

class EmailSendScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startEmailSendScreen(componentId: string, type?: LinkType) {
        const props = type ? {type: type} : null
        Navigation.push(componentId, {
            component: {
                name: SEND_EMAIL_SCREEN,
                passProps: props
            }
        }).catch()
    }

    static options(): Options {
        return getAuthOptions(null)
    }

    componentDidMount() {
        dynamicLinks().onLink((link: string) => {
            this.setState({
                emailLink: (link || { url: undefined }).url
            });
        });
    }

    render() {
        const {type} = this.props
        const text = type === LinkType.EmailVerify ? i18n.t('Email sended') :  i18n.t('Password recovery')

        return (
            <KeyboardAwareScrollView style={styles.container}>
                <SafeAreaView>
                    <FirebaseLinksModal
                        emailLink={this.state.emailLink}
                        onDoneListener={this.onDoneLinkListener}
                    />
                    <View style={styles.logoContainer}>

                        <Image source={logosrc}
                               style={styles.logoImage}
                               resizeMode={'stretch'}
                        />
                        <Text style={styles.logoText}>{text}</Text>
                    </View>
                    <View style={styles.formContainer}>
                        <View>
                            <Text style={styles.textTitle}>{i18n.t('We sent you an email')}</Text>

                            <RedButton
                                title={'Ok'}
                                onPress={this.handleCreatePress}
                            />
                        </View>
                    </View>
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }

    onDoneLinkListener = () => {
        this.setState({
            emailLink: null
        }, () => {
            if (this.props.type === LinkType.EmailVerify)
                if (firebase.auth().currentUser !== null)
                    firebase.auth().currentUser.reload().then(() => {
                        if (firebase.auth().currentUser.emailVerified) {
                            startBottomRoot()
                        }
                    })
            if (this.props.type === LinkType.ResetPassword)
                LoginScreen.startLoginScreen()
        })
    }

    handleCreatePress = () => {
        LoginScreen.startLoginScreen()
    }
}

export default EmailSendScreen