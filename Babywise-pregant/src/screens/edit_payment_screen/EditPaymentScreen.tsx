import React from 'react'
import {View, SafeAreaView, Text, TextInput} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getDefaultOptions} from '../../utils/NavigationUtils'

import styles from './styles'
import {ButtonGreen} from '../../components/buttons/ButtonGreen'
import {Navigation} from 'react-native-navigation'
import {EDIT_SCREEN_SCREEN} from '../registerScreens'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import i18n from '../../assets/localization/i18n'
import {TEXT_COLOR_HINT} from '../../appConstants'
// @ts-ignore
import CardView from 'react-native-cardview'
import {AppState} from '../../store/rootReducer'
import {getUser, updateUser} from '../../store/user/actions'
import {connect} from 'react-redux'
import {UserInterface} from '../../network/data/UserInterface'
import {createToken} from '../../utils/StripeUtils'
import {parseCartNum} from '../../utils/Utils'
import FirebaseApi from '../../network/FirebaseApi'
import firebase from '@react-native-firebase/app';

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
    cardNumber: string
    exMonth: string
    exYear: string
    cvc: string
}

const initialState: State = {
    cardNumber: null,
    exMonth: null,
    exYear: null,
    cvc: null
}

const defaultProps: Props = {}

class EditPaymentScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startEditPaymentScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: EDIT_SCREEN_SCREEN
            }
        }).catch()
    }

    static options(): Options {
        return getDefaultOptions(' ')
    }

    doWithTimeout = (func: Function, timeout?: number) => {
        setTimeout(() => {
            func()
        }, timeout || 1500)
    }

    render() {
        return (
            <KeyboardAwareScrollView style={styles.container}>
                <SafeAreaView>
                    <View style={styles.logoContainer}>
                        <Text style={styles.textTitle}>{i18n.t('Enter your payment information')}</Text>
                    </View>
                    <View style={styles.formContainer}>
                        <View>
                            <CardView
                                cardElevation={1}
                                cardMaxElevation={2}
                                cornerRadius={7}
                                style={styles.cardColor}
                            >
                                <Text style={styles.textSubTitle}>{i18n.t('Card number')}</Text>
                                <TextInput
                                    placeholder={'0000 0000 0000 0000'}
                                    placeholderTextColor={TEXT_COLOR_HINT}
                                    keyboardType={'number-pad'}
                                    style={[styles.inputField, {textAlign: 'left', paddingLeft: 15}]}
                                    onChangeText={this.handleCardNumberText}
                                    value={this.state.cardNumber}
                                />
                                <Text style={styles.textSubTitle}>{i18n.t('Expiration date')}</Text>
                                <View style={{flexDirection: 'row'}}>
                                    <TextInput
                                        placeholder={'00'}
                                        placeholderTextColor={TEXT_COLOR_HINT}
                                        keyboardType={'number-pad'}
                                        style={[styles.inputField, {width: 53, marginRight: 10}]}
                                        onChangeText={this.handleExMonthText}
                                        value={this.state.exMonth}
                                    />
                                    <TextInput
                                        placeholder={'00'}
                                        placeholderTextColor={TEXT_COLOR_HINT}
                                        keyboardType={'number-pad'}
                                        style={[styles.inputField, {width: 53, marginLeft: 5}]}
                                        onChangeText={this.handleExYearText}
                                        value={this.state.exYear}
                                    />

                                </View>

                                <Text style={styles.textSubTitle}>{'CVC'}</Text>
                                <TextInput
                                    placeholder={'000'}
                                    placeholderTextColor={TEXT_COLOR_HINT}
                                    keyboardType={'number-pad'}
                                    style={[styles.inputField, {width: 60}]}
                                    onChangeText={this.handleCvcText}
                                    value={this.state.cvc}
                                />
                            </CardView>
                            <ButtonGreen
                                title={i18n.t('Next')}
                                marginTop={40}
                                onPress={this.handleCreatePress}
                            />
                        </View>
                    </View>
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }

    handleCardNumberText = (cardNumber: string) => {
        this.setState({
            cardNumber: parseCartNum(cardNumber)
        })
    }

    handleExMonthText = (exMonth: string) => {
        if (exMonth.length < 3)
            this.setState({
                exMonth
            })
    }

    handleExYearText = (exYear: string) => {
        if (exYear.length < 3)
            this.setState({
                exYear
            })
    }

    handleCvcText = (cvc: string) => {
        if (cvc.length < 4)
            this.setState({
                cvc
            })
    }

    handleCreatePress = () => {
        const cardNumber = this.state.cardNumber
        const exMonth = this.state.exMonth
        const exYear = this.state.exYear
        const cvc = this.state.cvc

        this.props.updateUser({
            cardInfo: {
                cardNumber: cardNumber,
                exMonth: exMonth,
                exYear: exYear,
                cvc: cvc,
            }
        })

        createToken({
            cardNumber: cardNumber,
            exMonth: exMonth,
            exYear: exYear,
            cvc: cvc,
        }).then((token) => {
            FirebaseApi.instance
                .pushToken(token)
                .then(
                    () => {
                        firebase.remoteConfig().getValue('charge_amount').then((amount) => {
                            // TEST CHARGE FROM STRIPE VIA FIREBASE
                            setTimeout(() => {
                                FirebaseApi.instance.createCharge(amount.val())
                                    .then((response) => {
                                        console.log('charge success response', response)
                                    }).catch((response) => {
                                    console.log('charge error response', response)
                                })
                            }, 2000)
                        })

                    }
                ).catch((response) => {
                    console.log('push token error response', response)
                })
        })

        Navigation.mergeOptions(this.props.componentId, {
            bottomTabs: {
                currentTabIndex: 1
            }
        })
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

export default connect(mapStateToProps, mapDispatchToProps)(EditPaymentScreen)