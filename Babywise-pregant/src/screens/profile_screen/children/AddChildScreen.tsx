import React from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Options } from "react-native-navigation/lib/dist/interfaces/Options";
import { getDefaultOptions } from "../../../utils/NavigationUtils";
import styles from "./styles";
import { Navigation } from "react-native-navigation";
import { ADD_CHILD_SCREEN } from "../../registerScreens";
import { AppState } from "../../../store/rootReducer";
import { connect } from "react-redux";
import { ChildInterface, UserInterface } from "../../../network/data/UserInterface";
import i18n from "../../../assets/localization/i18n";
import { SKY_BLUE_DARK, TEXT_COLOR_HINT } from "../../../appConstants";
import { updateUserChildren } from "../../../store/user/actions";
import CustomInputField from "../../../components/CustomInputField";
import DatePicker from "react-native-date-picker";
import moment from "moment";
import { isDanishNow } from "../../../utils/Utils";

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
    componentId: string;
    showModal?: string;
}

interface PropsFromState {
    user: UserInterface;
    error: string | null;
}

interface PropsFromDispatch {
    updateUserChildren: typeof updateUserChildren;
}

interface State {
    showError: boolean;
    addChild: boolean;
    child_name: string;
    child_dob: string;
    child_gender: string;
    weight: string;
    openDate: boolean;
    date: Date;
}

const initialState: State = {
    showError: false,
    addChild: false,
    child_name: '',
    child_dob: '',
    child_gender: '',
    weight: '',
    openDate: false,
    date: new Date()
};

const defaultProps: Props = {
    componentId: ''
};

class AddChildScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;
    static startAddChildScreen(componentId: string, showModal = false) {
        if (showModal !== true) {
            Navigation.push(componentId, {
                component: {
                    name: ADD_CHILD_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        } else {
            Navigation.showModal({
                component: {
                    name: ADD_CHILD_SCREEN,
                    passProps: {
                        showModal
                    }
                }
            }).catch();
        }
    }

    static options(): Options {
        return getDefaultOptions('');
    }

    render() {
        const { child_name, child_dob, weight, child_gender, openDate, date } = this.state;
        const isDanish = isDanishNow();
        return (
            <>
                <View style={{flex: 1, backgroundColor: 'white'}}>
                    <View style={[styles.curve, { top: 50 }]} />
                    <View style={styles.content}>
                        <View style={styles.childForm}>
                            <Text style={styles.title}>{i18n.t('Create children')}</Text>
                            <CustomInputField
                                style={styles.addChildInput}
                                placeholder={i18n.t('Child name')}
                                initialText={child_name}
                                onChangeText={this.onNameChange}
                            />
                            {/* <CustomInputField
                                style={styles.addChildInput}
                                placeholder={`${i18n.t(
                                    'Date of birth'
                                )} (##-##-####)`}
                                keyboardType={'number-pad'}
                                initialText={child_dob}
                                onChangeText={this.onDOBChange}
                            /> */}
                            <TouchableOpacity
                                activeOpacity={0.8}
                                style={styles.weightDateBox}
                                onPress={() => this.setState({ openDate: true, date: child_dob ? moment(child_dob, 'DD-MM-YYYY').toDate() : new Date() })}>
                                <Text style={[styles.weightDateTxt, !child_dob && { color: TEXT_COLOR_HINT }]}>
                                    {(child_dob ? moment(child_dob, "DD-MM-YYYY").format("YYYY-MM-DD") : null) || `${i18n.t("Date")} (####-##-##)`}
                                </Text>
                            </TouchableOpacity>
                            <View style={styles.birthWeightBox}>
                                <View style={styles.birthWeight}>
                                    <CustomInputField
                                        multiline={true}
                                        style={{
                                            ...styles.birthWeightInput,
                                            ...(!weight ? { fontSize: 16, maxWidth: 200 } : {})
                                        }}
                                        placeholder={`${i18n.t('Enter Birth Weight')}`}
                                        keyboardType={'number-pad'}
                                        initialText={weight}
                                        onChangeText={this.onWeightChange}
                                    />
                                    {weight ? <Text style={styles.birthWeightPrefix}>gr.</Text> : null}
                                </View>
                                <View>
                                    <TouchableOpacity style={styles.birthWeightBtn} onPress={this.onWeightPlus}>
                                        <Text style={styles.birthWeightBtnTxt}>+</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.birthWeightBtn} onPress={this.onWeightMinus}>
                                        <Text style={[styles.birthWeightBtnTxt, { fontSize: 36, lineHeight: 32 }]}>-</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            <View style={styles.genderBtnGrp}>
                                <TouchableOpacity style={[styles.genderBtn, child_gender === 'M' && { backgroundColor: SKY_BLUE_DARK }]} onPress={() => this.onGender('M')}>
                                    <Text style={styles.genderBtnTxt}>{i18n.t('Boy')}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.genderBtn, child_gender === 'F' && { backgroundColor: SKY_BLUE_DARK }]} onPress={() => this.onGender('F')}>
                                    <Text style={styles.genderBtnTxt}>{i18n.t('Girl')}</Text>
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity style={styles.addBtn} onPress={this.addChild}>
                                <Text style={styles.addBtnTxt}>{i18n.t('Create children')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <DatePicker
                    modal
                    mode={'date'}
                    maximumDate={new Date()}
                    open={openDate}
                    date={date}
                    locale={isDanish ? 'da' : 'en'}
                    onConfirm={(date) => {
                        this.setState({ openDate: false, date: date, child_dob: moment(date).format('DD-MM-YYYY') });
                    }}
                    onCancel={() => {
                        this.setState({ openDate: false });
                    }}
                />
            </>
        );
    }
    onNameChange = (text: string) => {
        this.setState({ child_name: text });
    };

    onWeightChange = (text: string) => {
        this.setState({ weight: text });
    };

    onWeightPlus = () => {
        const weight = this.state.weight ? Number(this.state.weight) : 0;
        console.log(weight);

        this.setState({ weight: (weight + 1).toString() });
    };

    onWeightMinus = () => {
        const weight = this.state.weight ? Number(this.state.weight) : 0;
        const txt = weight > 1 ? (weight - 1).toString() : ' ';
        this.setState({ weight: txt });
    };

    onGender = (gender: string) => {
        this.setState({ child_gender: gender });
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

    addChild = () => {
        const { child_name, child_dob, child_gender, weight } = this.state;
        if (child_name?.trim() === '') {
            Alert.alert('Error', 'Name is required!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else if (child_dob?.trim() === '' || moment(child_dob, 'DD-MM-YYYY').isValid() === false) {
            Alert.alert('Error', 'Invalid date!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else if (weight?.trim() === '' || isNaN(Number(weight))) {
            Alert.alert('Error', 'Invalid Weight!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else if (child_gender?.trim() === '') {
            Alert.alert('Error', 'Please select gender!', [
                {
                    text: i18n.t('OK')
                }
            ]);
        } else {
            const { user, updateUserChildren } = this.props;
            let children: ChildInterface[] = user.children || [];
            const child: ChildInterface = {
                name: child_name,
                dob: child_dob,
                gender: child_gender,
                weight_curves: [{
                    date: child_dob,
                    weight: Number(weight),
                }]
            }
            children.push(child);
            updateUserChildren(children);
        }

    }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
    return {
        user: appState.userStore.user,
        error: appState.userStore.error || null
    };
};

const mapDispatchToProps: PropsFromDispatch = {
    updateUserChildren
};

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(AddChildScreen);
