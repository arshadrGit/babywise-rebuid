import React from 'react'
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay'
import {View, SafeAreaView, Text, Image, TouchableOpacity} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getAuthOptions} from '../../utils/NavigationUtils'
import styles from './styles'
import {PRIMARY_COLOR} from '../../appConstants'
import getImgByName from '../../assets/imgs/getImgByName'
import {Navigation} from 'react-native-navigation'
import {RESET_PASSWORD_SCREEN} from '../registerScreens'
import firebase from '@react-native-firebase/app';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import EmailSendScreen, {LinkType} from '../email_send_screen/EmailSendScreen'
import i18n from '../../assets/localization/i18n'
import CustomInputField from '../../components/CustomInputField'
import {RedButton} from '../../components/buttons/RedButton'
import RegisterScreen from '../register_screen/RegisterScreen'


/// SETUP SCREEN ///
export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId: string;
}

interface PropsFromState {
}

interface PropsFromDispatch {
}

interface State {
    email: string,
    password?: string,
    rePassword?: string,
    error?: string,
    loading: boolean
}

const initialState: State = {
    email: '',
    password: null,
    rePassword: null,
    error: null,
    loading: false
}

const defaultProps: Props = {
    componentId: ''
};
/// ------ ------ ///

const logosrc = getImgByName('logo_no_bg')

class ResetPasswordScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startResetPasswordScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: RESET_PASSWORD_SCREEN,
            }
        }).catch()
    }

    static options(): Options {
        return getAuthOptions(' ')
    }

    render() {
        const {loading, email} = this.state
        return (
            <KeyboardAwareScrollView style={styles.container}>
                <SafeAreaView>
                    <Spinner visible={loading}
                             color={PRIMARY_COLOR}
                             animation={'fade'}/>
                    <View style={styles.logoContainer}>
                        <Image source={logosrc}
                               style={styles.logoImage}
                               resizeMode={'stretch'}

                        />
                        <Text style={styles.logoText}>{i18n.t('Password recovery')}</Text>
                    </View>
                    <View style={styles.formContainer}>
                        <View>
                            <View style={styles.errorContainer}>
                                <Text style={styles.error}>{this.state.error}</Text>
                            </View>

                            {/*//EMAIL*/}
                            <Text style={styles.inputTitle}>
                                {i18n.t('E-mail')}
                            </Text>
                            <CustomInputField
                                keyboardType={'email-address'}
                                placeholder={i18n.t('E-mail')}
                                autoCapitalize={'none'}
                                initialText={email}
                                onChangeText={this.handleEmailText}
                            />

                            <RedButton
                                title={i18n.t('Reset password')}
                                onPress={this.handleCreatePress}
                            />

                            <View style={styles.createAccountContainer}>
                                <Text style={styles.createAccountText1}>
                                    {i18n.t('Not registered yet')}
                                </Text>
                                <TouchableOpacity onPress={this.handleRegisterPress}>
                                    <Text style={styles.createAccountTextBtn}>
                                        {i18n.t('Create account')}
                                    </Text>
                                </TouchableOpacity>

                            </View>
                        </View>
                    </View>
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }

    handleRegisterPress = () => {
        RegisterScreen.startRegisterScreen(this.props.componentId)
    }

    handleEmailText = (email: string) => {
        this.setState({
            email
        })
    }
    handlePasswordText = (password: string) => {
        this.setState({
            password
        })
    }
    handleRePasswordText = (rePassword: string) => {
        this.setState({
            rePassword
        })
    }

    startLoading = () => {
        this.setState({
            loading: true,
            error: null
        })
    }

    stopLoading = (error?: string) => {
        this.setState({
            loading: false,
            error: error
        })
    }

    handleCreatePress = () => {
        const {email} = this.state
        if (email === null || email === '') {
            this.setState({error: i18n.t('Email field should not be empty')})
            return
        }

        this.startLoading()
        const actionCodeSettings = {
            android: {
                installApp: true,
                packageName: 'com.babywise.pregnant.android'
            },
            handleCodeInApp: true,
            iOS: {
                bundleId: 'com.apios.BabyWise'
            },
            url: 'https://localhost/',
        }

        firebase
            .auth()
            .sendPasswordResetEmail(email, actionCodeSettings)
            .then(() => {
                this.stopLoading();
                EmailSendScreen.startEmailSendScreen(
                    this.props.componentId,
                    LinkType.ResetPassword
                );
            })
            .catch((response: Error) => {
                this.stopLoading(response.message);
            })
    }
}

export default ResetPasswordScreen