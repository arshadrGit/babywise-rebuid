/* eslint-disable no-restricted-syntax */
import React from 'react';
import { SafeAreaView, Text, View, ActivityIndicator } from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { VIDEO_DETAIL_SCREEN } from '../registerScreens';
// @ts-ignore
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { UserInterface } from '../../network/data/UserInterface';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { PRIMARY_COLOR } from '../../appConstants';
// @ts-ignore
import { LibraryVideo } from '../../network/data/LibraryVideo';
// @ts-ignore
import VideoPlayer from 'react-native-video-player';
import { TopBarComponent } from '../../components/TopBarComponent';
import ProfileScreen from '../profile_screen/ProfileScreen';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    video: LibraryVideo;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    isOnline: boolean;
    error: string;
}

interface PropsFromDispatch {}

interface State {
    loading: boolean;
}

const initialState: State = {
    loading: false
};

const defaultProps: Props = {
    componentId: '',
    video: {
        title: '',
        description: '',
        videoUrl: '',
        thumbnailImageUrl: '',
        minMonthAge: 0,
        maxMonthAge: 12,
        categories: []
    }
};

class VideoDetailScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    static startVideoDetailScreen(componentId: string, video: LibraryVideo) {
        Navigation.push(componentId, {
            component: {
                name: VIDEO_DETAIL_SCREEN,
                passProps: {
                    video
                }
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    render() {
        const { user, video, componentId, isOnline } = this.props;
        const { loading } = this.state;
        return (
            <>
                <SafeAreaView style={styles.container}>
                    <View style={{ height: 60, width: '100%' }}>
                        <TopBarComponent
                            // eslint-disable-next-line react/jsx-sort-props
                            onPress={this.onBackPressed}
                            user={user}
                            isOnline={isOnline}
                            onProfilePress={() => {
                                ProfileScreen.startEditPaymentScreen(
                                    componentId
                                );
                            }}
                        />
                    </View>
                    <KeyboardAwareScrollView>
                        <View>
                            <VideoPlayer
                                fullscreenAutorotate
                                video={{ uri: video.videoUrl }}
                                thumbnail={{ uri: video.thumbnailImageUrl }}
                                onLoadStart={() =>
                                    this.setState({ loading: true })
                                }
                                onLoad={() => this.setState({ loading: false })}
                            />
                            {loading && (
                                <View
                                    style={{
                                        backgroundColor: 'rgba(33,33,33,0.4)',
                                        position: 'absolute',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        top: 0,
                                        bottom: 0,
                                        left: 0,
                                        right: 0
                                    }}>
                                    <ActivityIndicator
                                        animating
                                        size="large"
                                        color={PRIMARY_COLOR}
                                    />
                                </View>
                            )}
                        </View>
                        <Text style={styles.videoDetailTitle}>
                            {video.title}
                        </Text>
                        <Text style={styles.videoDetailDesc}>
                            {video.description}
                        </Text>
                    </KeyboardAwareScrollView>
                </SafeAreaView>
            </>
        );
    }

    onBackPressed = () => {
        const { componentId } = this.props;
        Navigation.pop(componentId).catch();
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    const user = appState.userStore.user;
    return {
        user: user,
        error: appState.userStore.error || '',
        isOnline: appState.userStore.isOnline || false
    };
};

const mapDispatchToProps: PropsFromDispatch = {};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(VideoDetailScreen);
