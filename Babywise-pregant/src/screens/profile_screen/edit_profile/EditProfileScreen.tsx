import React from "react";
import {
  View,
  SafeAreaView,
  TouchableOpacity,
  Text,
  Alert,
} from "react-native";
import { Options } from "react-native-navigation/lib/dist/interfaces/Options";
import { getDefaultTitleOptions } from "../../../utils/NavigationUtils";
import styles from "./styles";
import { Navigation } from "react-native-navigation";
import { EDIT_PROFILE_SCREEN } from "../../registerScreens";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { AppState } from "../../../store/rootReducer";
import { getUser, updateUser } from "../../../store/user/actions";
import { connect } from "react-redux";
import { UserInterface } from "../../../network/data/UserInterface";
import FastImage from "react-native-fast-image";
import getImgByName from "../../../assets/imgs/getImgByName";
import { PRIMARY_COLOR } from "../../../appConstants";
import i18n from "../../../assets/localization/i18n";
import * as ImagePicker from "react-native-image-picker";
// @ts-ignore
import Spinner from "react-native-loading-spinner-overlay";
import FirebaseApi from "../../../network/FirebaseApi";
import CustomInputField from "../../../components/CustomInputField";
import { RedButton } from "../../../components/buttons/RedButton";

export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
  componentId?: string;
  email?: string;
}

interface PropsFromState {
  user: UserInterface;
  loading: boolean;
  error: string;
}

interface PropsFromDispatch {
  getUser: typeof getUser;
  updateUser: typeof updateUser;
}

interface State {
  name: string;
  surname: string;
  description: string;
  path: string;
  loading: boolean;
  updating: boolean;
}

const initialState: State = {
  name: "",
  surname: "",
  description: "",
  path: "",
  loading: false,
  updating: false,
};

const defaultProps: Props = {};

class EditProfileScreen extends React.Component<AllProps, State> {
  readonly state: State = initialState;
  static defaultProps: Props = defaultProps;

  static startEditProfileScreen(componentId: string) {
    Navigation.push(componentId, {
      component: {
        name: EDIT_PROFILE_SCREEN,
      },
    }).catch();
  }

  static options(): Options {
    return getDefaultTitleOptions(i18n.t("Edit profile"), true, false, { bottom: 0 });
  }

  componentDidMount(): void {
    const { name, surname, photoUrl, description } = this.props.user;
    this.setState({
      name,
      surname,
      description,
      path: photoUrl,
    });
  }

  componentWillReceiveProps(
    nextProps: Readonly<Props & PropsFromState & PropsFromDispatch>
  ): void {
    if (nextProps.loading === false && this.state.updating) {
      Navigation.pop(this.props.componentId || "");
      this.setState({
        loading: false,
      });
    }
  }

  render() {
    const { path, name, surname, description, loading } = this.state;
    const noPhotePlaceholder = getImgByName("ic_profile_picture");
    let source = {};
    if (path && path !== "") {
      source = {
        uri: path,
        priority: FastImage.priority.high,
      };
    } else {
      source = noPhotePlaceholder;
    }

    return (
      <KeyboardAwareScrollView style={styles.container}>
        <Spinner visible={loading} color={PRIMARY_COLOR} />
        <SafeAreaView>
          <View style={styles.formContainer}>
            <View style={styles.avatarContainer}>
              <FastImage
                source={source}
                style={styles.avatar}
                resizeMode={FastImage.resizeMode.cover}
              />
              <TouchableOpacity
                onPress={this.handlePhoto}
                style={styles.photoBtn}
              >
                <FastImage
                  source={getImgByName("ic_photo")}
                  style={styles.photoBtnImg}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </TouchableOpacity>
            </View>
            {/*//NAME*/}
            <Text style={styles.inputTitle}>{i18n.t("Name")}</Text>
            <CustomInputField
              placeholder={i18n.t("Name")}
              initialText={name}
              onChangeText={this.onNameChange}
            />
            {/*//SURNAME*/}
            <Text style={styles.inputTitle}>{i18n.t("Surname")}</Text>
            <CustomInputField
              placeholder={i18n.t("Surname")}
              initialText={surname}
              onChangeText={this.onSurNameChange}
            />
            {/*//DESCRIPTION*/}
            <Text style={styles.inputTitle}>{i18n.t("Short description")}</Text>
            <CustomInputField
              placeholder={i18n.t("Short description")}
              multiline={true}
              initialText={description}
              onChangeText={this.descriptionChange}
            />
          </View>
        </SafeAreaView>
        <RedButton onPress={this.handleUpdate} title={i18n.t("Update")} />
      </KeyboardAwareScrollView>
    );
  }

  onNameChange = (name: string) => this.setState({ name });
  descriptionChange = (description: string) => this.setState({ description });
  onSurNameChange = (surname: string) => this.setState({ surname });

  handleUpdate = () => {
    this.startLoading();
    this.props.updateUser({
      name: this.state.name || this.props.user.name,
      surname: this.state.surname || this.props.user.surname,
      description: this.state.description || this.props.user.description,
      photoUrl: this.state.path || this.props.user.photoUrl,
    });

    this.setState({ updating: true });
  };

  handlePhoto = () => {
    const options: any = {
      title: "Select Avatar",
      quality: 0.5,
      storageOptions: {
        skipBackup: true,
        path: "images",
      },
    };

    ImagePicker.launchImageLibrary(options, (response: any) => {
      if (response?.didCancel) {
        // ignore
      } else if (response?.errorMessage) {
        Alert.alert(response.errorMessage);
      } else {
        const { uri } = response.assets[0];
        this.uploadToFirebase(uri);
      }
    });
  };

  startLoading = () => {
    this.setState({
      loading: true,
    });
  };

  private uploadToFirebase(uri: string) {
    this.startLoading();
    FirebaseApi.instance
      .uploadPhoto(uri)
      .then((data: any) => {
        this.setState({
          path: data.downloadURL,
          loading: false,
        });
      })
      .catch(() => {
        this.setState({
          loading: false,
        });
      });
  }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
  return {
    user: appState.userStore.user,
    loading: appState.userStore.loading,
    error: appState.userStore.error || "",
  };
};

const mapDispatchToProps: PropsFromDispatch = {
  getUser,
  updateUser,
};

export default connect(mapStateToProps, mapDispatchToProps)(EditProfileScreen);
