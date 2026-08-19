import React, {ReactElement} from 'react'
import {Navigation, Options} from 'react-native-navigation'
import {connect} from 'react-redux'
import {Text, ScrollView, SafeAreaView, View} from 'react-native'
import {getDefaultOptions} from '../../utils/NavigationUtils'
import {MIDWIFE_DETAIL_SCREEN} from '../registerScreens'
import i18n from '../../assets/localization/i18n'
// @ts-ignore
import CardView from 'react-native-cardview'
import FastImage from 'react-native-fast-image'
import {RedButton} from '../../components/buttons/RedButton'
import styles from './styles'
import {AppState} from '../../store/rootReducer'
import {emptyUser, UserInterface} from '../../network/data/UserInterface'
import {requestPermissions} from '../../utils/PermissionUtils'
import FirebaseApi from '../../network/FirebaseApi'
import TermsScreen from '../terms_screen/TermsScreen'
import CallScreen from '../call_screen/CallScreen'
import NavBarBack from '../../components/common/nav_bar_back/NavBarBack'
import {PRIMARY_COLOR} from '../../appConstants'
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay'
import getImgByName from '../../assets/imgs/getImgByName'
import {isDanishNow, timeout} from '../../utils/Utils'
import {Specialization} from '../../network/data/Specialization'

export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId?: string,
    id?: string
}

interface PropsFromState {
    currentUser: UserInterface,
    queue: any[],
    specs: Specialization[]
}

interface PropsFromDispatch {
}

interface State {
    user: UserInterface,
    loading: boolean
}

const initialState: State = {
    user: emptyUser,
    loading: false,
}

const defaultProps: Props = {}

class MidwifeDetailScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startMidwifeDetailScreen(id: string) {
        Navigation.showModal({
            component: {
                name: MIDWIFE_DETAIL_SCREEN,
                passProps: {
                    id: id
                }
            }
        }).catch()
    }


    async componentDidMount() {
        await timeout(500)
        this.getUserData()
    }

    holdUserIfCurrentUserIsMidwife = () => {
        const {id, currentUser} = this.props
        // CHECK IS USER  MIDWIFE OR NOT
        if (currentUser.isMidwife)
        // IF CURRENT USER IS MIDWIFE, WE WILL HOLD THIS USER,
        // BY OFFLINE STATUS FOR AVOID OTHER MIDWIVES CALLS
            FirebaseApi.instance
                .updateUserById({status: 'Offline'}, id)
                .catch()
    }

    getUserIndex = (): number => {
        const {queue, id} = this.props
        return queue.indexOf({userID: id})
    }

    getUserData = (onNext?: (user: UserInterface) => void) => {
        const {id} = this.props
        FirebaseApi.instance.getUser(id).then((user: UserInterface) => {
            if (user.status === 'Online' || onNext)
                this.setState({user}, () => {
                    this.holdUserIfCurrentUserIsMidwife()
                    onNext && onNext(user)
                })
            else
                this.getAnotherUser(this.getUserIndex())
        })
    }

    getAnotherUser = (index: number) => {
        const user = this.props.queue[index]
        if (!user) {
            Navigation.dismissModal(this.props.componentId).catch()
            return
        }

        FirebaseApi.instance.getUser(user.userID).then((user: UserInterface) => {
            if (user.status === 'Online')
                this.setState({user}, () => this.holdUserIfCurrentUserIsMidwife())
            else
                this.getAnotherUser(++index)
        })
    }


    static options(): Options {
        return getDefaultOptions(' ', true, true)
    }

    getSpecTitle = (): string => {
        const {user} = this.state
        const {specs} = this.props
        let mySpec = 'Specialist'
        specs.forEach((spec) => {
            if (spec.id === user.specId)
                mySpec = isDanishNow() ? spec.title_da : spec.title_en
        })
        return mySpec
    }

    render(): ReactElement<any> {
        const {user, loading} = this.state

        const {name, surname, photoUrl, description, status} = user

        const noPhotoPlaceholder = getImgByName('ic_profile_picture')
        let source = {}
        if (photoUrl && photoUrl !== '') {
            source = {
                uri: photoUrl || '',
                priority: FastImage.priority.high
            }
        } else {
            source = noPhotoPlaceholder
        }



        return (
            <SafeAreaView style={styles.container}>
                <Spinner visible={loading}
                         color={PRIMARY_COLOR}/>
                <View style={{flex: 1}}>
                    <ScrollView>

                        <CardView
                            cardElevation={1}
                            cardMaxElevation={0}
                            cornerRadius={4}
                            style={styles.cardView}>

                            <Text style={styles.name}>
                                {`${name} ${surname}`}
                            </Text>
                            <Text style={styles.userRole}>
                                {user.isMidwife ? this.getSpecTitle() : i18n.t('Pregnant')}
                            </Text>
                            <Text style={styles.descriptionTitle}>
                                {i18n.t('Short description')}
                            </Text>
                            <Text style={styles.descriptionText}>
                                {description}
                            </Text>

                        </CardView>
                        <FastImage
                            source={source}
                            style={styles.avatar}
                            resizeMode={FastImage.resizeMode.cover}/>
                        <RedButton
                            title={status === 'Online' ? i18n.t('Start the call') : i18n.t('User is busy now')}
                            isEnable={status === 'Online'}
                            onPress={this.onStartCallPress}
                        />
                    </ScrollView>
                    <NavBarBack onPress={this.onBackPressed}/>
                </View>
            </SafeAreaView>

        )
    }

    onStartCallPress = () => {
        const {currentUser, componentId} = this.props

        this.getUserData((user) => {
            requestPermissions().then((granted) => {
                if (granted) {
                    if (!currentUser.isMidwife)
                    // @ts-ignore
                        TermsScreen.startTermsScreen(true, user)
                    else {
                        Navigation.dismissModal(componentId).then(() => {
                            // @ts-ignore
                            CallScreen.startCallScreen(currentUser, user)
                        })
                    }
                }
            })
        })
    }

    onBackPressed = () => {
        const {componentId} = this.props
        this.updateUserToOnline()
        Navigation.dismissModal(componentId).catch()
    }

    startLoading = () => {
        this.setState({loading: true})
    }

    stopLoading = () => {
        this.setState({loading: false})
    }

    updateUserToOnline = () => {
        if (this.state.user.id)
            FirebaseApi.instance
                .updateUserById({status: 'Online'}, this.state.user.id)
                .catch()
    }

    componentWillUnmount(): void {
        this.updateUserToOnline()
    }
}

// @ts-ignore
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        currentUser: appState.userStore.user,
        queue: appState.queueStore.queue,
        specs: appState.specStore.specs
    }
}

const mapDispatchToProps: PropsFromDispatch = {}

export default connect(mapStateToProps, mapDispatchToProps)(MidwifeDetailScreen)