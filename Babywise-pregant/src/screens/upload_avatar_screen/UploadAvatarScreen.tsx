import React from "react";
import {
  View,
  SafeAreaView,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Options } from "react-native-navigation/lib/dist/interfaces/Options";
import { getDefaultOptions } from "../../utils/NavigationUtils";

import styles from "./styles";
import { ButtonGreen } from "../../components/buttons/ButtonGreen";
import { Navigation } from "react-native-navigation";
import { UPLOAD_AVATAR_SCREEN } from "../registerScreens";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import i18n from "../../assets/localization/i18n";
import { PRIMARY_COLOR } from "../../appConstants";
import getPlatformFont from "../../assets/fonts/getFontByPlatform";
import * as ImagePicker from "react-native-image-picker";
// @ts-ignore
import Spinner from "react-native-loading-spinner-overlay";
import getImgByName from "../../assets/imgs/getImgByName";
import EditPaymentScreen from "../edit_payment_screen/EditPaymentScreen";
import { AppState } from "../../store/rootReducer";
import { getUser, updateUser } from "../../store/user/actions";
import { connect } from "react-redux";
import { UserInterface } from "../../network/data/UserInterface";
import FastImage from "react-native-fast-image";
import FirebaseApi from "../../network/FirebaseApi";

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
  path: string;
  loading: boolean;
}

const initialState: State = {
  path: "",
  loading: false,
};

const defaultProps: Props = {};

class UploadAvatarScreen extends React.Component<AllProps, State> {
  readonly state: State = initialState;
  static defaultProps: Props = defaultProps;

  static startUploadAvatarScreen(componentId: string) {
    Navigation.push(componentId, {
      component: {
        name: UPLOAD_AVATAR_SCREEN,
      },
    }).catch();
  }

  static options(): Options {
    return getDefaultOptions("Title", true);
  }

  render() {
    const { photoUrl } = this.props.user;
    const path = photoUrl !== "" ? photoUrl : this.state.path;
    const loading = this.props.loading || this.state.loading;
    return (
      <KeyboardAwareScrollView style={styles.container}>
        <Spinner visible={loading} color={PRIMARY_COLOR} animation={"fade"} />
        <SafeAreaView>
          <View style={styles.logoContainer}>
            <Text style={styles.textTitle}>{i18n.t("Upload photo")}</Text>
          </View>
          <View style={styles.formContainer}>
            <View>
              <TouchableOpacity
                style={styles.uploadBtn}
                onPress={this.handleUploadPress}
              >
                {path ? this.getPhotoBody() : this.getNoPhotoBody()}
              </TouchableOpacity>
              <ButtonGreen
                title={i18n.t("Next")}
                marginTop={80}
                onPress={this.handleCreatePress}
              />
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAwareScrollView>
    );
  }

  getNoPhotoBody = (): JSX.Element => {
    return (
      <View>
        <FastImage
          key={"placeholder"}
          source={getImgByName("upload")}
          style={styles.uploadPhoto}
          resizeMode={FastImage.resizeMode.stretch}
        />
        <Text
          style={{
            color: PRIMARY_COLOR,
            fontSize: 13,
            position: "absolute",
            bottom: 15,
            ...getPlatformFont("jellee_roman"),
            alignSelf: "center",
          }}
        >
          {"upload"}
        </Text>
      </View>
    );
  };

  getPhotoBody = (): JSX.Element => {
    return (
      <View>
        <FastImage
          key={"photo"}
          source={{
            uri: this.state.path || this.props.user.photoUrl,
            priority: FastImage.priority.high,
          }}
          style={styles.containedPhoto}
          resizeMode={FastImage.resizeMode.cover}
        />
        <Text style={styles.uploadText}>{"upload"}</Text>
      </View>
    );
  };

  handleCreatePress = () => {
    this.props.updateUser({
      photoUrl: this.state.path || this.props.user.photoUrl,
    });
    // @ts-ignore
    EditPaymentScreen.startEditPaymentScreen(this.props.componentId);
  };

  handleUploadPress = () => {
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

export default connect(mapStateToProps, mapDispatchToProps)(UploadAvatarScreen);
