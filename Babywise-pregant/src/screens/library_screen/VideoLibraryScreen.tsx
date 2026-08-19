/* eslint-disable no-restricted-syntax */
import React from 'react';
import {
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { VIDEO_LIBRARY_SCREEN } from '../registerScreens';
// @ts-ignore
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { UserInterface } from '../../network/data/UserInterface';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { MAIN_COLOR, MID_GRAY, PRIMARY_COLOR } from '../../appConstants';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import { isDanishNow } from '../../utils/Utils';
import { LibraryVideo, VideoCategory } from '../../network/data/LibraryVideo';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import i18n from '../../assets/localization/i18n';
import VideoDetailScreen from './VideoDetailScreen';
import { TopBarComponent } from '../../components/TopBarComponent';
import ProfileScreen from '../profile_screen/ProfileScreen';
const { width } = Dimensions.get('window');
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    category?: string;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    loading: boolean;
    isOnline: boolean;
    error: string;
    videos: LibraryVideo[];
    videoCategories: { [key: string]: VideoCategory };
}

interface PropsFromDispatch {}
interface State {
    category: string;
    minAge: number;
    maxAge: number;
}

const initialState: State = {
    category: '',
    minAge: 0,
    maxAge: 48
};

const defaultProps: Props = {
    componentId: ''
};

class VideoLibraryScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    static startVideoLibraryScreen(componentId: string, category?: string) {
        Navigation.push(componentId, {
            component: {
                name: VIDEO_LIBRARY_SCREEN,
                passProps: {
                    category
                }
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(null);
    }

    componentWillMount = () => {
        const { category, videoCategories } = this.props;
        category &&
            Object.keys(videoCategories).map(c => {
                if (videoCategories[c].en === category) {
                    this.setState({ category: c });
                }
            });
    };

    getFilterVideo = (): LibraryVideo[] => {
        const { videos } = this.props;
        const { category, maxAge, minAge } = this.state;
        console.log(category);
        return videos.filter((video: LibraryVideo) => {
            if (category !== '') {
                // @ts-ignore
                if (video.categories.includes(category) === false) {
                    return false;
                }
            }
            return (
                (minAge <= video.minMonthAge && video.minMonthAge <= maxAge) ||
                (maxAge >= video.maxMonthAge && video.maxMonthAge >= minAge)
            );
        });
    };

    render() {
        const {
            user,
            loading,
            videoCategories,
            componentId,
            isOnline
        } = this.props;
        const { category: selectedCategory, minAge, maxAge } = this.state;
        const filterVideos: LibraryVideo[] = this.getFilterVideo();
        const isDanish = isDanishNow();
        return (
            <>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <SafeAreaView style={styles.container}>
                    <View style={{ height: 60, width: '100%' }}>
                        <TopBarComponent
                            user={user}
                            onPress={this.onBackPressed}
                            isOnline={isOnline}
                            onProfilePress={() => {
                                ProfileScreen.startEditPaymentScreen(
                                    componentId
                                );
                            }}
                        />
                    </View>
                    <KeyboardAwareScrollView style={styles.videoList}>
                        {filterVideos.map(
                            (video: LibraryVideo, index: number) => (
                                <TouchableOpacity
                                    style={[
                                        styles.videoTab,
                                        filterVideos.length === index + 1 && {
                                            marginBottom: 50
                                        }
                                    ]}
                                    key={'_video_' + index + '_' + video.title}
                                    onPress={() => {
                                        VideoDetailScreen.startVideoDetailScreen(
                                            componentId,
                                            video
                                        );
                                    }}>
                                    <Image
                                        style={styles.videoImg}
                                        source={{
                                            uri: video.thumbnailImageUrl
                                        }}
                                    />
                                    <View style={styles.videoDetail}>
                                        <Text
                                            numberOfLines={1}
                                            style={styles.videoTitle}>
                                            {video.title}
                                        </Text>
                                        <Text
                                            numberOfLines={2}
                                            style={styles.videoDescription}>
                                            {video.description}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )
                        )}
                    </KeyboardAwareScrollView>
                    <View style={styles.videoFilterView}>
                        <View style={{ alignItems: 'center' }}>
                            <Text style={styles.sliderLable}>
                                {`${minAge}m ${i18n.t('to')} ${maxAge} mdr`}
                            </Text>
                            <MultiSlider
                                allowOverlap
                                values={[minAge, maxAge]}
                                sliderLength={width - 60}
                                selectedStyle={{
                                    backgroundColor: MAIN_COLOR
                                }}
                                unselectedStyle={{
                                    backgroundColor: MID_GRAY
                                }}
                                containerStyle={{
                                    height: 30
                                }}
                                trackStyle={{
                                    height: 5,
                                    backgroundColor: MAIN_COLOR
                                }}
                                touchDimensions={{
                                    height: 24,
                                    width: 24,
                                    borderRadius: 12,
                                    slipDisplacement: 24
                                }}
                                markerStyle={{
                                    height: 24,
                                    width: 24,
                                    borderRadius: 12,
                                    slipDisplacement: 24,
                                    backgroundColor: MAIN_COLOR,
                                    top: 1
                                }}
                                min={0}
                                max={48}
                                step={1}
                                onValuesChange={val =>
                                    this.setState({
                                        minAge: val[0],
                                        maxAge: val[1]
                                    })
                                }
                            />
                        </View>
                        <ScrollView
                            horizontal
                            style={styles.videoCategories}
                            showsHorizontalScrollIndicator={false}>
                            {Object.keys(videoCategories).map(
                                (category: string, idx: number) => (
                                    <TouchableOpacity
                                        key={'_category_' + category}
                                        style={[
                                            styles.videoCategoryBtn,
                                            selectedCategory === category && {
                                                backgroundColor: MAIN_COLOR
                                            },
                                            Object.keys(videoCategories)
                                                .length ===
                                                idx + 1 && {
                                                marginRight: 50
                                            }
                                        ]}
                                        onPress={() =>
                                            this.setState({
                                                category:
                                                    selectedCategory !==
                                                    category
                                                        ? category
                                                        : ''
                                            })
                                        }>
                                        <Text style={styles.videoCategoryTxt}>
                                            {
                                                videoCategories[category][
                                                    isDanish ? 'da' : 'en'
                                                ]
                                            }
                                        </Text>
                                    </TouchableOpacity>
                                )
                            )}
                        </ScrollView>
                    </View>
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
        loading: appState.userStore.loading || false,
        error: appState.userStore.error || '',
        videos: appState.libraryStore.videos || [],
        videoCategories: appState.libraryStore.videoCategories || {},
        isOnline: appState.userStore.isOnline || false
    };
};

const mapDispatchToProps: PropsFromDispatch = {};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(VideoLibraryScreen);
