/* eslint-disable no-restricted-syntax */
import React from 'react';
import {
    Image,
    Platform,
    SafeAreaView,
    Switch,
    Text,
    TouchableOpacity,
    View,
    Alert
} from 'react-native';
import { Options } from 'react-native-navigation/lib/dist/interfaces/Options';
import { getDefaultOptions } from '../../utils/NavigationUtils';
import styles from './styles';
import { Navigation } from 'react-native-navigation';
import { PROFILE_SCREEN } from '../registerScreens';
// @ts-ignore
import CardView from 'react-native-cardview';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
    deleteUserSource,
    getUser,
    getUserSources,
    goOffline,
    goOnline,
    updateUser,
    updateUserChildren,
    getWeightCurves
} from '../../store/user/actions';
import { UserInterface, ChildInterface } from '../../network/data/UserInterface';
import FastImage from 'react-native-fast-image';
import getImgByName from '../../assets/imgs/getImgByName';
import i18n from '../../assets/localization/i18n';
import EditProfileScreen from './edit_profile/EditProfileScreen';
import ChildScreen from './children/ChildScreen';
import AddCartScreen from './add_cart/AddCartScreen';
import { showDeleteCartDialog, showDeleteChildDialog } from '../../utils/AlertUtils';
import { AppState } from '../../store/rootReducer';
import { connect } from 'react-redux';
import { PaymentSourceInterface } from '../../network/data/PaymentSourceInterface';
import {
    ACTIVE_TINT,
    ACTIVE_TRACK,
    MID_GRAY,
    PRIMARY_COLOR,
    RED_BUTTON_COLOR
} from '../../appConstants';
// @ts-ignore
import Spinner from 'react-native-loading-spinner-overlay';
import { isDanishNow } from '../../utils/Utils';
import { getAvailableSpecs } from '../../store/spec/actions';
import { getAvailableConsult } from '../../store/consultation/actions';
import GetSubscriptionScreen from './subscription_screen/get_subscription/GetSubscriptionScreen';
import RedeemCodeScreen from './redeem_code/RedeemCodeScreen';
import CustomInputField from '../../components/CustomInputField';
import { RedButton } from '../../components/buttons/RedButton';
import { GrayButton } from '../../components/buttons/GrayButton';
import moment from 'moment';

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    email?: string;
}

interface PropsFromState {
    user: UserInterface;
    sources: PaymentSourceInterface[];
    loading: boolean;
    isOnline: boolean;
    subscriptionActive: boolean;
    error: string;
    mySpec: string;
}

interface PropsFromDispatch {
    getUser: typeof getUser;
    updateUser: typeof updateUser;
    getUserSources: typeof getUserSources;
    deleteUserSource: typeof deleteUserSource;
    goOffline: typeof goOffline;
    goOnline: typeof goOnline;
    getAvailableSpecs: typeof getAvailableSpecs;
    getAvailableConsult: typeof getAvailableConsult;
    updateUserChildren: typeof updateUserChildren;
    getWeightCurves: typeof getWeightCurves;
}

interface State {
    isOnline: boolean;
    addChild: boolean;
    child_name: string;
    child_dob: string;
    addChildIdx: number;
}

const initialState: State = {
    isOnline: false,
    addChild: false,
    child_name: '',
    child_dob: '',
    addChildIdx: -1
};

const defaultProps: Props = {
    componentId: ''
};

class ProfileScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    static startEditPaymentScreen(componentId: string) {
        Navigation.push(componentId, {
            component: {
                name: PROFILE_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(' ');
    }

    componentDidMount(): void {
        const {
            getWeightCurves,
            getUserSources,
            getAvailableSpecs,
            getAvailableConsult,
            isOnline
        } = this.props;
        getWeightCurves();
        getUserSources();
        getAvailableSpecs();
        getAvailableConsult();
        this.setState({ isOnline });
    }

    componentWillReceiveProps(nextProps: Readonly<AllProps>): void {
        const { isOnline: isOnlinePrev } = this.state;
        const oldUser = this.props.user;
        const { isOnline, user } = nextProps;
        user.children !== oldUser.children &&
            this.setState({
                addChildIdx: -1,
                addChild: false,
                child_dob: '',
                child_name: ''
            });
        isOnlinePrev !== isOnline && this.setState({ isOnline });
    }

    render() {
        const { user, loading, mySpec } = this.props;
        const placeholder = getImgByName('ic_profile_picture');
        let source = {};
        if (user.photoUrl) {
            source = {
                uri: user.photoUrl,
                priority: FastImage.priority.high
            };
        } else {
            source = placeholder;
        }

        const { name, surname, isMidwife } = user;
        return (
            <SafeAreaView style={styles.container}>
                <Spinner
                    visible={loading}
                    color={PRIMARY_COLOR}
                    animation={'fade'}
                />
                <KeyboardAwareScrollView>
                    <View style={styles.formContainer}>
                        <CardView
                            cardElevation={1}
                            cardMaxElevation={2}
                            cornerRadius={4}
                            style={styles.userCard}>
                            <View style={styles.containerCard}>
                                <FastImage
                                    source={source}
                                    style={styles.avatar}
                                    resizeMode={FastImage.resizeMode.cover}
                                />
                                <View style={styles.nameContainer}>
                                    <Text numberOfLines={1} style={styles.name}>
                                        {`${name || i18n.t('Name')} ${surname ||
                                            i18n.t('Surname')}`}
                                    </Text>
                                    {isMidwife && (
                                        <Text style={styles.roleText}>
                                            {mySpec}
                                        </Text>
                                    )}
                                </View>

                                <TouchableOpacity
                                    style={styles.imgButtonContainer}
                                    onPress={this.handleEditPress}>
                                    <FastImage
                                        source={getImgByName('ic_edit')}
                                        style={styles.imgButton}
                                        resizeMode={'contain'}
                                    />
                                </TouchableOpacity>
                                <Text style={styles.shortDescription}>
                                    {i18n.t('Short description')}
                                </Text>
                                <Text style={styles.shortDescriptionText}>
                                    {user.description || '...'}
                                </Text>
                            </View>
                        </CardView>
                        {user.isMidwife
                            ? this.changeStatusView()
                            : this.childInfo()}
                    </View>
                </KeyboardAwareScrollView>
            </SafeAreaView>
        );
    }

    changeStatusView = () => {
        // const isOnline = this.props.isOnline || this.state.isOnline
        const isOnline = this.state.isOnline;
        const thumbColor = isOnline ? ACTIVE_TINT : 'white';

        return (
            <CardView
                cardElevation={1}
                cardMaxElevation={2}
                cornerRadius={4}
                style={styles.statusCard}>
                <View style={styles.containerCard}>
                    <View style={styles.switchContainer}>
                        <Text style={styles.commonTitle}>
                            {isOnline ? 'Online' : 'Offline'}
                        </Text>
                        <Switch
                            style={styles.switchStyle}
                            value={isOnline}
                            trackColor={
                                Platform.OS === 'android'
                                    ? { true: ACTIVE_TRACK, false: MID_GRAY }
                                    : undefined
                            }
                            thumbColor={
                                Platform.OS === 'android'
                                    ? thumbColor
                                    : undefined
                            }
                            onValueChange={this.handleChangeStatus}
                        />
                    </View>
                    <View style={styles.separatorInCart} />
                    <View style={styles.statusDescriptionContainer}>
                        <Text style={styles.statusDescription}>
                            {isOnline
                                ? i18n.t('Ready for consultation')
                                : i18n.t('Not available')}
                        </Text>
                    </View>
                </View>
            </CardView>
        );
    };

    subscribe = () => {
        const { componentId, subscriptionActive } = this.props;
        return (
            <>
                <TouchableOpacity
                    activeOpacity={0.9}
                    style={styles.containerCard}
                    onPress={() => {
                        GetSubscriptionScreen.startGetSubscriptionScreen(
                            componentId
                        );
                    }}>
                    <CardView
                        cardElevation={1}
                        cardMaxElevation={2}
                        cornerRadius={4}
                        style={[styles.commonCard, styles.subscribeBtn]}>
                        <Text style={styles.redeemBtnTxt}>
                            {i18n.t('Subscription Status')}:{' '}
                            <Text
                                style={{
                                    color: subscriptionActive
                                        ? ACTIVE_TINT
                                        : RED_BUTTON_COLOR
                                }}>
                                {i18n.t(
                                    subscriptionActive ? 'Actively' : 'Passive'
                                )}
                            </Text>
                        </Text>
                        <Image
                            style={styles.rightArrow}
                            source={getImgByName('right_arrow')}
                        />
                    </CardView>
                </TouchableOpacity>
                {this.redeem()}
                {this.childInfo()}
            </>
        );
    };

    redeem = () => {
        const { componentId } = this.props;
        return (
            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.containerCard}
                onPress={() => {
                    RedeemCodeScreen.startRedeemCodeScreen(componentId);
                }}>
                <CardView
                    cardElevation={1}
                    cardMaxElevation={2}
                    cornerRadius={4}
                    style={[styles.commonCard, styles.subscribeBtn]}>
                    <Text style={styles.redeemBtnTxt}>
                        {i18n.t('Redeem discount code or gift card')}
                    </Text>
                    <Image
                        style={styles.rightArrow}
                        source={getImgByName('ic_add')}
                    />
                </CardView>
            </TouchableOpacity>
        );
    };

    cart = () => {
        const { sources } = this.props;
        if (sources && sources[0]) {
            return this.cartComponent(sources[0]);
        } else {
            return this.noCartComponent();
        }
    };

    cartComponent = (cart: PaymentSourceInterface) => {
        const { last4, brand, exp_month, exp_year } = cart;
        const expMonth = exp_month < 10 ? `0${exp_month}` : `${exp_month}`;
        const expYear = exp_year.toString().substring(2, 4);
        const brandSrc = brand === 'Visa' ? 'ic_visa' : 'ic_master_card';
        return (
            <CardView
                key={'card'}
                cardElevation={1}
                cardMaxElevation={2}
                cornerRadius={4}
                style={styles.sourceCard}>
                <Text style={styles.commonTitle}>
                    {i18n.t('Payment information')}
                </Text>
                <View style={styles.containerCard}>
                    <TouchableOpacity
                        style={[styles.imgButtonContainer, { top: 20 }]}
                        onPress={this.handleRemoveCart}>
                        <FastImage
                            source={getImgByName('ic_trash')}
                            style={styles.imgButton}
                            resizeMode={'contain'}
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.cartContainer}>
                    <Text style={styles.titleCart}>
                        {i18n.t('Card number')}
                    </Text>
                    <View style={styles.cartNumContainer}>
                        <Text style={styles.cartNum}>
                            {' XXXX - XXXX - XXXX - ' + last4}
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <View>
                            <Text style={styles.titleCart}>
                                {i18n.t('Type')}
                            </Text>
                            <View style={styles.cartTypeContainer}>
                                <Image
                                    style={styles.cartImg}
                                    resizeMode={'contain'}
                                    source={getImgByName(brandSrc)}
                                />
                            </View>
                        </View>
                        <View style={styles.exDateRight}>
                            <Text style={styles.titleCart}>
                                {i18n.t('Expiry date')}
                            </Text>
                            <View style={styles.exDateContainer}>
                                <Text style={styles.exDateText}>
                                    {`${expMonth} / ${expYear}`}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </CardView>
        );
    };

    onNameChange = (text: string) => {
        this.setState({ child_name: text });
    };

    onDOBChange = (text: string) => {
        let child_dob = text
            .replace(/\s+/g, '')
            .replace(/[^0-9]/gi, '')
            .substr(0, 8);
        child_dob =
            child_dob.length < 5
                ? child_dob.replace(/(\d{2})(\d{1,2})/, '$1-$2')
                : child_dob.replace(/(\d{2})(\d{1,2})(\d{1,4})/, '$1-$2-$3');

        this.setState({ child_dob });
    };


    saveChild = () => {
        const { child_name, child_dob, addChildIdx } = this.state;
        if (child_name?.trim() === '') {
            Alert.alert('Error', 'Name is required!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else if (child_name?.trim() === '' || moment(child_dob, 'DD-MM-YYYY').isValid() === false) {
            Alert.alert('Error', 'Invalid date!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else {
            const { user, updateUserChildren } = this.props;
            let children: ChildInterface[] = user.children || [];
            // const child: ChildInterface = {
            //     name: child_name,
            //     dob: child_dob
            // };
            // children[addChildIdx] = child;
            updateUserChildren(children);
        }

    }
    removeChild = (addChildIdx: any) => {
        const { user, updateUserChildren } = this.props;
        let children: ChildInterface[] = (user.children || []).filter((c: ChildInterface, i: number) => i !== addChildIdx);
        showDeleteChildDialog(() => updateUserChildren(children));

    }

    childInfo = () => {
        const { addChild, child_name, child_dob, addChildIdx } = this.state;
        const { user, componentId } = this.props;
        return (
            <CardView
                key={'card'}
                cardElevation={1}
                cardMaxElevation={2}
                cornerRadius={4}
                style={[
                    styles.sourceCard,
                    { height: null, paddingVertical: 20 }
                ]}>
                <View style={styles.containerCard}>
                    <Text style={styles.addChildTitle}>
                        {i18n.t('Children information')}
                    </Text>
                    <View style={styles.separatorInCart} />
                    {user.children?.map((child: ChildInterface, idx: number) => child ?
                        <View key={`${child.name}_${idx}`} >
                            <View style={styles.addChildBtn}>
                                <Text style={styles.addChildBtnTxt}>
                                    {child.name}
                                </Text>
                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            this.removeChild(idx);
                                        }}>
                                        <Image
                                            style={styles.trashIcon}
                                            source={getImgByName('ic_trash')}
                                        />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() => {
                                            ChildScreen.startChildScreen(componentId, false, idx);
                                        }}>
                                        <Image
                                            style={
                                                addChildIdx === idx
                                                    ? styles.addChildBtnIcon
                                                    : styles.rightArrow
                                            }
                                            source={getImgByName(addChildIdx !== idx ? 'right_arrow' : 'ic_add')}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>
                            {addChildIdx === idx && (
                                <View style={styles.addChildForm}>
                                    <CustomInputField
                                        style={styles.addChildInput}
                                        placeholder={i18n.t('Child name')}
                                        initialText={child_name}
                                        onChangeText={this.onNameChange}
                                    />
                                    <CustomInputField
                                        style={styles.addChildInput}
                                        placeholder={`${i18n.t('Date of birth')} (##-##-####)`}
                                        keyboardType={'number-pad'}
                                        initialText={child_dob}
                                        onChangeText={this.onDOBChange}
                                    />
                                    <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
                                        <RedButton
                                            style={styles.addBtn}
                                            onPress={this.saveChild}
                                            title={i18n.t('Save')}
                                        />
                                        <GrayButton
                                            style={styles.addBtn}
                                            onPress={this.removeChild}
                                            title={i18n.t('Remove')}
                                        />
                                    </View>
                                </View>
                            )}
                        </View> : null
                    )}
                    <View style={styles.addChildBtn}>
                        <Text style={styles.addChildBtnTxt}>
                            {' '}
                            {i18n.t('Add child')}
                        </Text>
                        <TouchableOpacity
                            onPress={() => {
                                ChildScreen.startChildScreen(componentId);
                            }}>
                            <Image
                                style={
                                    addChild
                                        ? styles.addChildBtnIcon
                                        : styles.rightArrow
                                }
                                source={getImgByName('ic_add')}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </CardView>
        );
    };

    noCartComponent = () => {
        return (
            <CardView
                key={'empty'}
                cardElevation={1}
                cardMaxElevation={2}
                cornerRadius={4}
                style={styles.commonCard}>
                <Text style={styles.commonTitle}>{i18n.t('Add a cart')}</Text>
                <View style={styles.containerCard}>
                    <TouchableOpacity
                        style={[styles.imgButtonContainer, { top: 20 }]}
                        onPress={this.handleAddCart}>
                        <FastImage
                            source={getImgByName('ic_add')}
                            style={styles.imgButton}
                            resizeMode={'contain'}
                        />
                    </TouchableOpacity>
                </View>
            </CardView>
        );
    };

    handleEditPress = () => {
        // @ts-ignore
        EditProfileScreen.startEditProfileScreen(this.props.componentId);
    };

    handleAddCart = () => {
        // @ts-ignore
        AddCartScreen.startAddCartScreenScreen(this.props.componentId);
    };

    handleRemoveCart = () => {
        showDeleteCartDialog(() => this.props.deleteUserSource());
    };

    handleChangeStatus = () => {
        this.setState(
            {
                isOnline: !this.state.isOnline
            },
            () => {
                const { isOnline, goOffline, goOnline } = this.props;
                isOnline ? goOffline() : goOnline();
            }
        );
    };

}

const mapStateToProps = (appState: AppState): PropsFromState => {
    let mySpec = 'Specialist';
    const user = appState.userStore.user;
    appState.specStore.specs.forEach(spec => {
        if (spec.id === user.specId) {
            mySpec = isDanishNow() ? spec.title_da : spec.title_en;
        }
    });

    return {
        user: user,
        sources: appState.userStore.sources,
        loading: appState.userStore.loading,
        isOnline: appState.userStore.isOnline || false,
        // subscriptionActive: appState.userStore.subscriptionActive || false,
        subscriptionActive: appState.userStore.user?.subscription?.active || false,
        mySpec: mySpec,
        error: appState.userStore.error || ''
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    getUser,
    updateUser,
    getUserSources,
    deleteUserSource,
    goOffline,
    goOnline,
    getAvailableSpecs,
    getAvailableConsult,
    updateUserChildren,
    getWeightCurves
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(ProfileScreen);
