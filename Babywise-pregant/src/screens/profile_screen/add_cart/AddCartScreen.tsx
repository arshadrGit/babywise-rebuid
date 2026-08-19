import React from 'react'
import {View, SafeAreaView, Text, TextInput} from 'react-native'
import {Options} from 'react-native-navigation/lib/dist/interfaces/Options'
import {getDefaultTitleOptions} from '../../../utils/NavigationUtils'

import styles from './styles'
import {Navigation} from 'react-native-navigation'
import {ADD_CART_SCREEN} from '../../registerScreens'
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view'
import {AppState} from '../../../store/rootReducer'
import {getUser, getUserSources, updateUser} from '../../../store/user/actions'
import {connect} from 'react-redux'
import {UserInterface} from '../../../network/data/UserInterface'
import i18n from '../../../assets/localization/i18n'
import {PRIMARY_COLOR, TEXT_COLOR_HINT} from '../../../appConstants'
import {createToken} from '../../../utils/StripeUtils'
import FirebaseApi from '../../../network/FirebaseApi'
import {parseCartNum} from '../../../utils/Utils'
// @ts-ignore
import CardView from 'react-native-cardview'
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay'
import {RedButton} from '../../../components/buttons/RedButton'
import NavBarBack from '../../../components/common/nav_bar_back/NavBarBack'

export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId?: string,
    email?: string
    onAddDone?: () => any,
    showModal?: boolean
}

interface PropsFromState {
    user: UserInterface,
    error: string
}

interface PropsFromDispatch {
    updateUser: typeof updateUser,
    getUserSources: typeof getUserSources,
    getUser: typeof getUser
}

interface State {
    cardNumber: string
    exMonth: string
    exYear: string
    cvc: string,
    expDay: string,
    loading: boolean
}

const initialState: State = {
    cardNumber: null,
    exMonth: null,
    exYear: null,
    cvc: null,
    expDay: null,
    loading: false
}

const defaultProps: Props = {}

class AddCartScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startAddCartScreenScreen(componentId: string, onAddDone: () => any, showModal?: boolean) {
        if (showModal)
            Navigation.showModal({
                component: {
                    name: ADD_CART_SCREEN,
                    passProps: {
                        onAddDone: onAddDone,
                        showModal: true
                    }
                }
            }).catch()
        else
            Navigation.push(componentId, {
                component: {
                    name: ADD_CART_SCREEN,
                    passProps: {
                        onAddDone: onAddDone
                    }
                }
            }).catch()
    }

    static options(): Options {
        return getDefaultTitleOptions(i18n.t('Payment information'), true, false)
    }

    render() {
        const {loading, cardNumber, cvc, expDay} = this.state
        const {showModal} = this.props
        // @ts-ignore
        return (
            <KeyboardAwareScrollView>

                <SafeAreaView style={styles.container}>
                    <View style={[styles.formContainer, {paddingTop: showModal ? 80 : 30}]}>
                        <Spinner visible={loading}
                                 color={PRIMARY_COLOR}
                        />
                        {/*//CARD NUMBER*/}
                        <CardView key={'card'}
                                  cardElevation={1}
                                  cardMaxElevation={2}
                                  cornerRadius={4}
                                  style={styles.sourceCard}>

                            <Text style={styles.inputTitle}>
                                {i18n.t('Card number')}
                            </Text>
                            <TextInput
                                placeholder={'XXXX XXXX XXXX XXXX'}
                                placeholderTextColor={TEXT_COLOR_HINT}
                                keyboardType={'numeric'}
                                value={cardNumber}
                                style={styles.inputField}
                                onChangeText={this.handleCardNumberText}
                            />

                            <View style={styles.dualRow}>

                                <View>
                                    <Text style={styles.inputTitleHalf}>
                                        {'CVV'}
                                    </Text>
                                    <TextInput
                                        placeholder={'***'}
                                        secureTextEntry={true}
                                        placeholderTextColor={TEXT_COLOR_HINT}
                                        keyboardType={'numeric'}
                                        value={cvc}
                                        onChangeText={this.handleCVVText}
                                        style={styles.inputFieldHalf}
                                    />
                                </View>
                                <View>
                                    <Text style={styles.inputTitleHalf}>
                                        {i18n.t('Expire date')}
                                    </Text>
                                    <TextInput
                                        placeholder={'MM/YY'}
                                        placeholderTextColor={TEXT_COLOR_HINT}
                                        keyboardType={'numeric'}
                                        onChangeText={this.handleExpireDateText}
                                        value={expDay}
                                        style={styles.inputFieldHalf}
                                    />
                                </View>
                            </View>
                        </CardView>
                        <RedButton
                            onPress={this.handleCreatePress}
                            title={i18n.t('Save')}/>
                    </View>
                    {showModal && <NavBarBack onPress={this.onBackPressed}/>}
                </SafeAreaView>
            </KeyboardAwareScrollView>
        )
    }

    handleCardNumberText = (cardNumber: string) => {
        this.setState({
            cardNumber: parseCartNum(cardNumber)
        })
    }

    handleCVVText = (cvv: string) => {
        if (cvv.length !== 4)
            this.setState({cvc: cvv})
    }

    handleExpireDateText = (expDay: string) => {
        const exMonth = expDay.replace('/', '').substring(0, 2)
        const exYear = expDay.replace('/', '').substring(2, 4)
        const finalStr = exMonth + (exYear ? '/' + exYear : '')
        this.setState({
            exMonth,
            exYear,
            expDay: finalStr
        })
    }

    setLoadingStatus = (isLoading: boolean, callback?: () => void) => {
        this.setState({loading: isLoading}, callback)
    }

    loadingError = (error: string) => {
        this.setLoadingStatus(false, () => {
            setTimeout(() => {
                alert(error)
            }, 1000)
        })
    }

    handleCreatePress = () => {
        this.setLoadingStatus(true)
        const cardNumber = this.state.cardNumber
        const exMonth = this.state.exMonth
        const exYear = this.state.exYear
        const cvc = this.state.cvc

        createToken({
            cardNumber: cardNumber,
            exMonth: exMonth,
            exYear: exYear,
            cvc: cvc,
        }).then((token) => {
            if (token.error) {
                this.loadingError(token.error.message)
                return
            }
            FirebaseApi.instance
                .pushToken(token)
                .then(() => {
                    FirebaseApi.instance.subscribeOnSourceAdd(() => {
                        const {onAddDone, componentId, getUserSources, showModal} = this.props
                        this.setLoadingStatus(false, () => {
                            onAddDone ? showModal ? Navigation.dismissModal(componentId).then(() => {
                                onAddDone()
                            }) : Navigation.pop(componentId).then(() => {
                                onAddDone()
                            }) : Navigation.pop(componentId)
                        })
                        getUserSources()
                    })
                })
                .catch((error: Error) => {
                    this.loadingError(error.message)
                })
        }).catch((error: Error) => {
            this.loadingError(error.message)
        })
    }

    onBackPressed = () => {
        Navigation.dismissModal(this.props.componentId).catch()
    }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.userStore.error
    }
}

const mapDispatchToProps: PropsFromDispatch = {
    updateUser,
    getUserSources,
    getUser
}

export default connect(mapStateToProps, mapDispatchToProps)(AddCartScreen)