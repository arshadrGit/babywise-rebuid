import React, {ReactElement} from 'react'
import {Modal, TouchableOpacity, View} from 'react-native'
import {WebView} from 'react-native-webview'
import {WebViewNavigation} from 'react-native-webview/lib/WebViewTypes'
// @ts-ignore
import CardView from 'react-native-cardview'
import getImgByName from '../../assets/imgs/getImgByName'
import FastImage from 'react-native-fast-image'

export interface Props {
    emailLink: string,
    onDoneListener?: Function
}

interface State {
    emailLink: string
}

const initialState: State = {
    emailLink: null
}
const defaultProps: Props = {
    emailLink: null,
    onDoneListener: null
}

class FirebaseLinksModal extends React.Component<Props, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps


    componentWillReceiveProps(nextProps: Readonly<Props>): void {
        this.setState({
            emailLink: nextProps.emailLink
        })
    }

    render(): ReactElement<any> {
        const {emailLink} = this.state
        const {onDoneListener} = this.props
        return <Modal
            animationType={'slide'}
            transparent={true}
            visible={emailLink !== null}>
            <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>

                <CardView
                    cardElevation={5}
                    cardMaxElevation={5}
                    cornerRadius={7}
                    style={{height: 400, width: 300, backgroundColor: 'white'}}
                >
                    <TouchableOpacity
                        style={{position: 'absolute', top: 10, right: 10, width: 16, height: 16, zIndex: 100}}
                        onPress={() => {
                            this.setState({
                                emailLink: null
                            }, () => {
                                onDoneListener()
                            })
                        }}>
                        <FastImage source={getImgByName('cancel')}
                                   style={{width: 16, height: 16}}
                                   resizeMode={FastImage.resizeMode.cover}/>
                    </TouchableOpacity>
                    <WebView
                        source={{uri: emailLink || 'https://google.com/'}}
                        onShouldStartLoadWithRequest={(event: WebViewNavigation) => {
                            if (event.url === 'https://localhost/') {
                                this.setState({
                                    emailLink: null
                                }, () => {
                                    onDoneListener()
                                })
                                return false
                            } else {
                                return true
                            }
                        }}
                    />

                </CardView>
            </View>
        </Modal>
    }
}

export default FirebaseLinksModal