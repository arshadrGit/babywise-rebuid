import React from 'react';
import { Text, ScrollView, View, TouchableOpacity, Alert, Keyboard, EmitterSubscription } from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { CHILD_SCREEN } from '../../registerScreens';
import { AppState } from '../../../store/rootReducer';
import { connect } from 'react-redux';
import { ChildInterface, UserInterface } from '../../../network/data/UserInterface';
import Container from '../../../components/Container';
import { LIGHT_GRAY, PINKISH_RED, PRIMARY_COLOR, SKY_BLUE_DARK } from '../../../appConstants';
import Spinner from 'react-native-loading-spinner-overlay';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AddChildScreen from './AddChildScreen';
import AddWeightScreen from './AddWeightScreen';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: string;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
    loading: boolean;
}

interface PropsFromDispatch {
    idx: number | null;
}

interface State {
    child: ChildInterface | null;
    index: number | null;
    keyboardVisible: boolean;
}

const initialState: State = {
    child: null,
    index: null,
    keyboardVisible: false
};

const defaultProps: Props = {
    componentId: ''
};

class ChildScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    private keyboardDidShowListener?: EmitterSubscription;
    private keyboardDidHideListener?: EmitterSubscription;

    static startChildScreen(componentId: string, showModal = false, idx: number | null = null) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: CHILD_SCREEN,
                    passProps: {
                        showModal,
                        idx
                    }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: CHILD_SCREEN,
                    passProps: {
                        showModal,
                        idx
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions('');
    }
    componentDidMount() {
        const { user, idx } = this.props;
        const { index } = this.state;
        console.log(user, idx);
        if (index === null && user && user.children && user.children.length > 0) {
            const _idx = idx === null ? idx : (idx|| 0);
            this.setState({ child: _idx !== null ? user.children[_idx] : null, index: _idx })
        }

        this.keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
            this.setState({ keyboardVisible: true });
            Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null, false, true, { bottom: 0 }) as any);
        });
        this.keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
            this.setState({ keyboardVisible: false });
            Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null) as any);
        });
    }
    componentWillUnmount() {
        this.keyboardDidShowListener && this.keyboardDidShowListener.remove();
        this.keyboardDidHideListener && this.keyboardDidHideListener.remove();
    }
    componentWillReceiveProps(nextProps: Readonly<AllProps>): void {
        const oldUser = this.props.user;
        const { index } = this.state;
        const { user } = nextProps;
        if (index === null && user && user.children && user.children !== oldUser.children) {
            const idx = (user.children.length || 1) - 1;
            this.setState({ child: user.children[idx] || null, index: idx || null })
        }
    }
    render() {
        const { loading, user } = this.props;
        const { child, index } = this.state;
        return (
            <Container containerStyle={styles.container}>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <KeyboardAwareScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
                    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator={false} style={styles.childTabScroll}>
                        <View style={[
                            styles.childTabBox,
                            child === null && { borderBottomColor: LIGHT_GRAY },
                            child?.gender === 'M' && { borderBottomColor: SKY_BLUE_DARK },
                        ]}>
                            {user?.children?.map((c, i) => (
                                <TouchableOpacity key={`child_${c.name}`}
                                    style={[
                                        styles.childTab,
                                        c.gender === 'M' && styles.childTabBoy,
                                        child?.name === c.name && c.gender === 'M' && { backgroundColor: SKY_BLUE_DARK },
                                        child?.name === c.name && c.gender === 'F' && { backgroundColor: PINKISH_RED }
                                    ]} onPress={() => this.setState({ child: c, index: i })}>
                                    <Text style={styles.childTabTxt}>{c.name}</Text>
                                </TouchableOpacity>
                            ))}
                            <TouchableOpacity style={styles.childAddTab} onPress={() => this.setState({ child: null, index: null })}>
                                <Text style={styles.childAddTabTxt}>+</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                    {index === null && <AddChildScreen />}
                    {index !== null && <AddWeightScreen index={index} />}
                </KeyboardAwareScrollView>
            </Container>
        );
    }
    onBackPressed = () => {
        const { componentId, showModal } = this.props;
        if (showModal) {
            Navigation.dismissModal(componentId).catch();
        } else {
            Navigation.pop(componentId).catch();
        }
    };
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.userStore.error || null,
        loading: appState.userStore.loading
    };
};


export default connect(
    mapStateToProps,
)(ChildScreen);
