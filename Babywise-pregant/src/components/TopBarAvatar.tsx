import {View, Platform} from 'react-native'
import React from 'react'
import {ACCENT_COLOR, AVATAR_ENABLE_COLOR, GRAY} from '../appConstants'
import {connect} from 'react-redux'
import {AppState} from '../store/rootReducer'
import FastImage from 'react-native-fast-image'
import {TOP_BAR_AVATAR} from '../screens/registerScreens'

export interface PropsFromDispatch {
    path: string
}

interface State {
}

const initialState: State = {}


class TopBarAvatar extends React.PureComponent<PropsFromDispatch, State> {
    readonly state: State = initialState

    render(): JSX.Element {
        return (
            <View style={styles.container}>
                {(this.props.path !== '') &&
                <FastImage
                    key={TOP_BAR_AVATAR}
                    source={{
                        uri: this.props.path,
                        priority: FastImage.priority.low
                    }}
                    // @ts-ignore
                    style={styles.img}
                    resizeMode={FastImage.resizeMode.cover}/>
                }
            </View>
        )
    }
}

const styles = {
    container: {
        width: '100%',
        height: '100%',
        backgroundColor: ACCENT_COLOR
    },
    img: {
        height: 36,
        width: 36,
        right: 15,
        top: Platform.OS === 'ios' ? 3 : 10,
        position: 'absolute',
        borderRadius: 18,
        backgroundColor: GRAY,
        borderColor: AVATAR_ENABLE_COLOR,
        borderWidth: 2,
    },
    marginView: {
        backgroundColor: ACCENT_COLOR,
        width: 15,
        height: '100%'
    }
}

// @ts-ignore
const mapStateToProps = (appState: AppState): PropsFromState => {
    return {path: appState.userStore.user.photoUrl}
}

export default connect(mapStateToProps, null)(TopBarAvatar)