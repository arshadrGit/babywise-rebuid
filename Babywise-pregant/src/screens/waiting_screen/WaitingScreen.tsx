import React, {ReactElement} from 'react'
import {Navigation, Options} from 'react-native-navigation'
import {connect} from 'react-redux'
import {Text, View} from 'react-native'
import getImgByName from '../../assets/imgs/getImgByName'
import FastImage from 'react-native-fast-image'
import styles from './styles'
import {WAITING_SCREEN} from '../registerScreens'
import {getDefaultOptions} from '../../utils/NavigationUtils'
import {AppState} from '../../store/rootReducer'
import {UserInterface} from '../../network/data/UserInterface'
import {addUserToQueue, subscribeOnQueueChange} from '../../store/queue/actions'

export type AllProps = Props & PropsFromState & PropsFromDispatch

interface Props {
    componentId?: string
}

interface PropsFromState {
    queue: any[],
    user: UserInterface
}

interface PropsFromDispatch {
    addUserToQueue: typeof addUserToQueue,
    subsribeOnQueueChange: typeof subscribeOnQueueChange
}

interface State {
}

const initialState: State = {}
const defaultProps: Props = {}

class WaitingScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startWaitingScreen(componentId: string) {
        Navigation.showModal({
            component: {
                name: WAITING_SCREEN
            }
        }).catch()
    }

    componentDidMount(): void {
        const {user} = this.props
        this.props.addUserToQueue(user.id)
    }

    static options(): Options {
        return getDefaultOptions(' ')
    }

    render(): ReactElement<any> {
        const position = this._getUserPosition()
        return (
            <View style={styles.container}>
                <View>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}/>
                    <Text style={styles.titleEmpty}>
                        {`You are the ${position} in line`}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {`We expect a few minutes for your consultation to start with next available midwife`}
                    </Text>
                </View>
            </View>
        )
    }

    _getUserPosition = () => {
        const {queue, user} = this.props
        let position = 0
        queue.forEach((queueUser: any, index: number) => {
            if (queueUser.userID === user.id)
                position = index + 1
        })
        return position
    }

}

// @ts-ignore
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        queue: appState.queueStore.queue,
        user: appState.userStore.user
    }
}

const mapDispatchToProps: PropsFromDispatch = {
    addUserToQueue: addUserToQueue,
    subsribeOnQueueChange: subscribeOnQueueChange

}

export default connect(mapStateToProps, mapDispatchToProps)(WaitingScreen)
