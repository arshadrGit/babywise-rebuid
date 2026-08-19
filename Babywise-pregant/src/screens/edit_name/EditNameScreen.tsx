import React from 'react'
import {View, SafeAreaView, Text, TextInput} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getDefaultOptions} from '../../utils/NavigationUtils'

import styles from './styles'
import {ButtonGreen} from '../../components/buttons/ButtonGreen'
import {Navigation} from 'react-native-navigation'
import {EDIT_NAME_SCREEN} from '../registerScreens'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import i18n from '../../assets/localization/i18n'
import {PRIMARY_COLOR, TEXT_COLOR_HINT} from '../../appConstants'
import UploadAvatarScreen from '../upload_avatar_screen/UploadAvatarScreen'
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay'
import {connect} from 'react-redux'
import {AppState} from '../../store/rootReducer'
import {getUser, updateUser} from '../../store/user/actions'
import {UserInterface} from '../../network/data/UserInterface'

export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId?: string,
    email?: string
}

interface PropsFromState {
    user: UserInterface,
    loading: boolean,
    error: string
}

interface PropsFromDispatch {
    getUser: typeof getUser
    updateUser: typeof updateUser
}

interface State {
    name: string,
    surname: string,
    loading: boolean
}

const initialState: State = {
    name: null,
    surname: null,
    loading: true
}

const defaultProps: Props = {}

class EditNameScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startEditNameScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: EDIT_NAME_SCREEN
            }
        }).catch()
    }

    componentWillMount(): void {
        this.props.getUser()
    }

    static options(): Options {
        return getDefaultOptions(' ')
    }

    componentWillReceiveProps(nextProps: Readonly<AllProps>): void {
        this.setState({
            name: nextProps.user.name,
            surname: nextProps.user.surname
        })
        console.log('user', nextProps.user)
    }

    render() {
        const {name, surname} = this.state

        return (
            <KeyboardAwareScrollView style={styles.container}>
                <Spinner visible={this.props.loading}
                         color={PRIMARY_COLOR}/>
                <SafeAreaView>
                    <View style={styles.logoContainer}>
                        <Text style={styles.textTitle}>{i18n.t('Type your name')}</Text>
                    </View>
                    <View style={styles.formContainer}>
                        <View>
                            <Text style={styles.textSubTitle}>{i18n.t('First name')}</Text>
                            <TextInput
                                placeholder={i18n.t('First name') + '...'}
                                placeholderTextColor={TEXT_COLOR_HINT}
                                keyboardType={'email-address'}
                                value={name}
                                style={styles.inputField}
                                onChangeText={this.handleNameChange}
                            />
                            <Text style={styles.textSubTitle}>{i18n.t('Last name')}</Text>
                            <TextInput
                                placeholder={i18n.t('Last name') + '...'}
                                placeholderTextColor={TEXT_COLOR_HINT}
                                value={surname}
                                style={styles.inputField}
                                onChangeText={this.handleSurnameChange}
                            />
                            <ButtonGreen
                                title={i18n.t('Next')}
                                marginTop={90}
                                onPress={this.handleNextPress}
                            />
                        </View>
                    </View>
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }

    handleNameChange = (name: string) => {
        this.setState({
            name: name
        })
    }

    startLoading = () => {
        this.setState({
            loading: true
        })
    }

    handleSurnameChange = (surname: string) => {
        this.setState({
            surname: surname
        })
    }

    handleNextPress = () => {
        this.props.updateUser({
            name: this.state.name || this.props.user.name,
            surname: this.state.surname || this.props.user.surname
        })

        // @ts-ignore
        UploadAvatarScreen.startUploadAvatarScreen(this.props.componentId)
    }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        loading: appState.userStore.loading,
        error: appState.userStore.error
    }
}

const mapDispatchToProps: PropsFromDispatch = {
    getUser,
    updateUser
}

export default connect(mapStateToProps, mapDispatchToProps)(EditNameScreen)