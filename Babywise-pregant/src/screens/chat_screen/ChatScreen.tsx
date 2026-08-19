import React from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Keyboard,
  Image,
  Platform,
  Dimensions,
  PermissionsAndroid,
  Alert,
} from "react-native";
// @ts-ignore
import Spinner from "react-native-loading-spinner-overlay";
// @ts-ignore
import ImageZoom from "@synconset/react-native-image-zoom";
import { Options } from "react-native-navigation/lib/dist/interfaces/Options";
import { getDefaultOptions } from "../../utils/NavigationUtils";
import styles from "./styles";
import { Navigation } from "react-native-navigation";
import { CHAT_SCREEN } from "../registerScreens";
// @ts-ignore
import { AppState } from "../../store/rootReducer";
import { connect } from "react-redux";
import i18n from "../../assets/localization/i18n";
import { TopBarComponent } from "../../components/TopBarComponent";
import getImgByName from "../../assets/imgs/getImgByName";
import { UserInterface } from "../../network/data/UserInterface";
// @ts-ignore
import CardView from "react-native-cardview";
import * as color from "../../appConstants";
import KeyboardSpacer from "../../components/KeyboardSpacer";
import ScalableImage from "../../components/ScalableImage";
import AutoGrowingTextInput from "../../components/AutoGrowingTextInput";
import { ChatHistory, ChatUser } from "../../network/data/ChatHistory";
import { ChatInterface } from "../../network/data/Chat";
import { updateChatHistory } from "../../store/chatHistory/actions";
import { addChatMsg, addChatImg } from "../../store/chat/actions";
import FirebaseApi from "../../network/FirebaseApi";
import { showDialog } from "../../utils/AlertUtils";
import moment from "moment";
import FastImage from "react-native-fast-image";
import * as ImagePicker from "react-native-image-picker";
import { requestCameraPermission } from "../../utils/PermissionUtils";
export type AllProps = Props & PropsFromState & PropsFromDispatch;

interface Props {
  componentId: string;
  setCallback: any;
  email?: string;
}

interface PropsFromState {
  chatHistory: ChatHistory;
  error?: string | null | undefined;
  loading: boolean;
  currentUser: UserInterface;
}

interface PropsFromDispatch {
  addChatMsg: typeof addChatMsg;
  addChatImg: typeof addChatImg;
  updateChatHistory: typeof updateChatHistory;
}

interface State {
  chatHistory: ChatHistory;
  scrollEnabled: boolean;
  messages: ChatInterface[];
  inputBarText: any;
  isTxtBoxFocused: boolean;
  image: {
    uri: string;
    width: number;
    height: number;
  } | null;
}

const initialState: State = {
  chatHistory: {
    title: "",
    is_active: true,
    status: "PENDING",
    users: [],
  },
  messages: [],
  scrollEnabled: true,
  inputBarText: "",
  isTxtBoxFocused: false,
  image: null,
};

const defaultProps: Props = {
  componentId: "",
};
const firebaseApi = FirebaseApi.instance;
class ChatScreen extends React.Component<AllProps, State> {
  readonly state: State = initialState;
  static defaultProps: Props = defaultProps;
  keyboardDidShowListener: any;
  keyboardDidHideListener: any;
  scrollView: any;

  static startChatScreen(componentId: string, setCallback: any) {
    Navigation.push(componentId, {
      component: {
        name: CHAT_SCREEN,
        passProps: {
          setCallback,
        },
      },
    }).catch();
  }

  static options(): Options {
    return getDefaultOptions(null);
  }

  componentDidMount() {
    this.setChatHistory();
    this.keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      this.keyboardDidShow.bind(this)
    );
    this.keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      this.keyboardDidHide.bind(this)
    );
    setTimeout(() => this.scrollView?.scrollToEnd(), 500);
  }

  componentDidUpdate() {
    setTimeout(() => this.scrollView?.scrollToEnd());
  }

  componentWillUnmount() {
    firebaseApi.closeChat();
    this.keyboardDidShowListener.remove();
    this.keyboardDidHideListener.remove();
  }

  keyboardDidShow() {
    this.scrollView?.scrollToEnd();
    this.setState({ isTxtBoxFocused: true });
    Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null, false, true, { bottom: 0 }) as any);
  }

  keyboardDidHide() {
    this.scrollView?.scrollToEnd();
    this.setState({ isTxtBoxFocused: false });
    Navigation.mergeOptions(this.props.componentId, getDefaultOptions(null) as any);
  }

  setChatHistory() {
    try {
      const { currentUser, chatHistory, setCallback } = this.props;
      if (
        setCallback &&
        currentUser.isMidwife === true &&
        chatHistory.mid &&
        chatHistory.mid !== currentUser.id
      ) {
        setCallback(this.onBackPressed);
      }
      let newChatHistory = JSON.parse(JSON.stringify(chatHistory));
      if (!chatHistory) {
        const newId: any = firebaseApi.getChatHistoryId();
        newChatHistory = {
          id: newId,
          title: "",
          is_active: true,
          status: "PENDING",
          users: [
            {
              id: currentUser.id,
              name: currentUser.name,
              surname: currentUser.surname,
              isMidwife: currentUser.isMidwife,
              photoUrl: currentUser.photoUrl,
            },
          ],
        };
      } else {
        const idx = newChatHistory.users.findIndex(
          (user: ChatUser) => currentUser.id === user.id
        );
        if (idx !== -1) {
          const { updateChatHistory } = this.props;
          newChatHistory.users[idx] = {
            id: currentUser.id,
            name: currentUser.name,
            surname: currentUser.surname,
            isMidwife: currentUser.isMidwife,
            photoUrl: currentUser.photoUrl,
          };
          updateChatHistory(newChatHistory);
        }
      }
      if (newChatHistory.id) {
        firebaseApi.openChat(newChatHistory.id, (messages: ChatInterface[]) => {
          this.setState({ messages });
          const { chatHistory } = this.props;
          let tmpChatHistory = JSON.parse(JSON.stringify(chatHistory));
          this.setState({
            chatHistory: tmpChatHistory,
          });
        });
      }
      this.setState({ chatHistory: newChatHistory });
    } catch (error) {
      // eslint-disable-next-line no-restricted-syntax
      console.log(error);
    }
  }

  sendMessage() {
    try {
      const { inputBarText, chatHistory } = this.state;
      let tmpChatHistory = JSON.parse(JSON.stringify(chatHistory));
      if (!inputBarText.trim()) {
        return;
      }
      if (!(tmpChatHistory.title || "").trim()) {
        showDialog("Error", "Please enter topic", () => {});
        return;
      }
      const { currentUser, addChatMsg, updateChatHistory } = this.props;
      const chatMsg: ChatInterface = {
        txt: inputBarText,
        ct: new Date().getTime(),
        sid: currentUser.id,
      };
      const idx = tmpChatHistory.users.findIndex(
        (user: ChatUser) => currentUser.id === user.id
      );
      let update = false;
      if (idx === -1) {
        tmpChatHistory.users.push({
          id: currentUser.id,
          name: currentUser.name,
          surname: currentUser.surname,
          isMidwife: currentUser.isMidwife,
          photoUrl: currentUser.photoUrl,
        });
        update = true;
      }
      if (!tmpChatHistory.uid && currentUser.isMidwife !== true) {
        tmpChatHistory.uid = currentUser.id;
        update = true;
      }
      if (!tmpChatHistory.mid && currentUser.isMidwife === true) {
        tmpChatHistory.mid = currentUser.id;
        tmpChatHistory.status = "ACTIVE_" + currentUser.id;
        update = true;
      }
      if (update === true) {
        updateChatHistory(tmpChatHistory);
      }
      addChatMsg(chatMsg);
      this.setState({
        inputBarText: "",
      });
    } catch (error) {
      // eslint-disable-next-line no-restricted-syntax
      console.log(error);
    }
  }
  sendImage(response: any) {
    if (response.didCancel) {
      // ignore
      return;
    } else if (response.error) {
      // @ts-ignore
      alert(response.error);
      return;
    }
    const { uri } = response?.assets[0];
    let { chatHistory } = this.state;
    let tmpChatHistory = JSON.parse(JSON.stringify(chatHistory));
    if (!uri) {
      return;
    }
    if (!(tmpChatHistory.title || "").trim()) {
      showDialog("Error", "Please enter topic", () => {});
      return;
    }
    const { currentUser, addChatImg, updateChatHistory } = this.props;
    const chatMsg: ChatInterface = {
      img: uri,
      ct: new Date().getTime(),
      sid: currentUser.id,
    };
    const idx = tmpChatHistory.users.findIndex(
      (user: ChatUser) => currentUser.id === user.id
    );
    if (idx === -1) {
      tmpChatHistory.users.push({
        id: currentUser.id,
        name: currentUser.name,
        surname: currentUser.surname,
        isMidwife: currentUser.isMidwife,
        photoUrl: currentUser.photoUrl,
      });
      updateChatHistory(tmpChatHistory);
    }
    if (!tmpChatHistory.uid && currentUser.isMidwife !== true) {
      tmpChatHistory.uid = currentUser.id;
      updateChatHistory(tmpChatHistory);
    }
    if (!tmpChatHistory.mid && currentUser.isMidwife === true) {
      tmpChatHistory.mid = currentUser.id;
      tmpChatHistory.status = "ACTIVE_" + currentUser.id;
      updateChatHistory(tmpChatHistory);
    }
    addChatImg(chatMsg);
    this.setState({
      inputBarText: "",
    });
  }

  onChangeInputBarText(text: any) {
    this.setState({
      inputBarText: text,
    });
  }

  onChangeTitle(text: string) {
    let { chatHistory } = this.state;
    chatHistory.title = text;
    this.setState({
      chatHistory,
    });
  }

  onBlur() {
    this.setState({ isTxtBoxFocused: false });
    let { chatHistory } = this.state;
    const { updateChatHistory, currentUser } = this.props;
    if (!!chatHistory.uid && currentUser.isMidwife !== true) {
      updateChatHistory(chatHistory);
    }
  }
  onChangeStatus() {
    let { chatHistory } = this.state;
    chatHistory = JSON.parse(JSON.stringify(chatHistory));
    const { updateChatHistory, currentUser } = this.props;
    if (!!chatHistory.uid && currentUser.isMidwife === true) {
      chatHistory.is_active = !chatHistory.is_active;
      chatHistory.status = `${chatHistory.is_active ? "ACTIVE" : "INACTIVE"}_${
        chatHistory.mid
      }`;
      updateChatHistory(chatHistory);
    }
  }

  onInputSizeChange() {
    setTimeout(() => this.scrollView?.scrollToEnd({ animated: false }), 500);
  }

  render() {
    let messagesBubbles: any = [];
    const { messages, isTxtBoxFocused, chatHistory, image } = this.state;
    const { currentUser, loading } = this.props;
    let msgDateTime: any = null;
    messages.forEach((message, index) => {
      let datTimeStr = moment(message.ct).format("DD-MM-YYYY HH:mm");
      if (msgDateTime !== datTimeStr) {
        msgDateTime = datTimeStr;
        messagesBubbles.push(
          <Text key={"datetime_" + index} style={styles.updatedAt}>
            {msgDateTime}
          </Text>
        );
      }
      messagesBubbles.push(
        <MessageBubble
          key={index}
          message={message}
          chatHistory={chatHistory}
          currentUser={currentUser}
          selectImg={(image) => this.setState({ image })}
          onLoadEnd={() => this.scrollView?.scrollToEnd()}
        />
      );
    });
    return (
      <>
        <Spinner visible={loading} color={color.PRIMARY_COLOR} />
        <SafeAreaView style={styles.chatContainer}>
          <View style={{ height: 60, width: "100%" }}>
            <TopBarComponent onPress={this.onBackPressed} />
          </View>
          <View
            style={{
              borderBottomWidth: 3,
              borderBottomColor: color.MAIN_COLOR,
            }}
          >
            <CardView
              cardElevation={0}
              cardMaxElevation={5}
              cornerRadius={4}
              style={styles.enterTopic}
            >
              <TextInput
                editable={!currentUser.isMidwife}
                placeholder={i18n.t("Enter topic here")}
                placeholderTextColor={color.LIGHT_GRAY}
                style={styles.enterTopicTxt}
                value={chatHistory.title || ""}
                returnKeyType={"done"}
                onChangeText={(text: any) => this.onChangeTitle(text)}
                onFocus={() => {
                  this.setState({ isTxtBoxFocused: true });
                }}
                onBlur={() => this.onBlur()}
              />
            </CardView>
          </View>
          <ScrollView
            ref={(ref) => {
              this.scrollView = ref;
            }}
            style={styles.messages}
          >
            {messagesBubbles}
            <View style={{ marginBottom: 10 }} />
          </ScrollView>
          <InputBar
            isTxtBoxFocused={isTxtBoxFocused}
            text={this.state.inputBarText}
            currentUser={currentUser}
            chatHistory={this.props.chatHistory}
            // @ts-ignore
            sendImage={this.sendImage.bind(this)}
            changeStatus={() => this.onChangeStatus()}
            onSendPressed={() => this.sendMessage()}
            onSizeChange={() => this.onInputSizeChange()}
            onChangeText={(text: any) => this.onChangeInputBarText(text)}
            onFocus={() => {
              this.setState({ isTxtBoxFocused: true });
            }}
            onBlur={() => {
              this.setState({ isTxtBoxFocused: false });
            }}
          />
          {Platform.OS === "ios" && <KeyboardSpacer />}
        </SafeAreaView>
        {image && (
          <View style={styles.viewImage}>
            <ImageZoom
              cropWidth={Dimensions.get("window").width}
              cropHeight={Dimensions.get("window").height}
              imageWidth={image.width}
              imageHeight={image.height}
            >
              <FastImage
                style={[
                  styles.messageBubbleImg,
                  { width: image.width, height: image.height },
                ]}
                source={{ uri: image.uri }}
              />
            </ImageZoom>
            <TouchableOpacity
              style={styles.viewImageCloseBtn}
              onPress={() => this.setState({ image: null })}
            >
              <Text style={styles.viewImageCloseTxt}>x</Text>
            </TouchableOpacity>
          </View>
        )}
      </>
    );
  }

  onBackPressed = () => {
    const { componentId } = this.props;
    Navigation.pop(componentId).catch();
  };
}

interface MessageBubbleAllProps {
  message: ChatInterface;
  chatHistory: ChatHistory;
  currentUser: UserInterface;
  onLoadEnd: () => void;
  selectImg: (img: { uri: string; width: number; height: number }) => void;
}

const noPhotePlaceholder = getImgByName("ic_profile_picture");
class MessageBubble extends React.PureComponent<MessageBubbleAllProps, State> {
  pinZoomLayoutRef = React.createRef();
  render() {
    const { message, chatHistory, onLoadEnd, selectImg, currentUser } =
      this.props;
    const sender =
      chatHistory.users.filter(
        (user: ChatUser) => user.id === message.sid
      )[0] || {};
    const image = message.img ? (
      <ScalableImage
        key={"_scalableImage_" + message.id}
        style={styles.messageBubbleImg}
        source={{ uri: message.img }}
        resizeMode={FastImage.resizeMode.cover}
        selectImg={selectImg}
        onLoadEnd={onLoadEnd}
      />
    ) : null;

    return (
      <View
        style={[
          styles.messageBubble,
          currentUser.id === sender.id && styles.messageRightBubble,
        ]}
      >
        {currentUser.id !== sender.id && (
          <FastImage
            source={
              sender && sender.photoUrl
                ? { uri: sender.photoUrl }
                : noPhotePlaceholder
            }
            style={styles.defaultAvatar}
            resizeMode={"cover"}
          />
        )}
        <CardView
          cardElevation={1}
          cardMaxElevation={5}
          cornerRadius={12}
          style={[
            styles.messageConatiner,
            currentUser.id === sender.id && styles.messageRightConatiner,
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.nameTxt,
              currentUser.id === sender.id && styles.nameRightTxt,
            ]}
          >
            {sender.name} {sender.surname}
          </Text>
          {message.img && image}
          {message.txt && (
            <Text style={styles.messageBubbleText}>{message.txt}</Text>
          )}
        </CardView>
      </View>
    );
  }
}

interface InputBarAllProps {
  isTxtBoxFocused: any;
  onBlur: any;
  onFocus: any;
  onChangeText: any;
  onSendPressed: any;
  onSizeChange: any;
  text: any;
  currentUser: UserInterface;
  chatHistory: ChatHistory | undefined | null;
  changeStatus: () => void;
  sendImage: () => any;
}
class InputBar extends React.PureComponent<InputBarAllProps, State> {
  autogrowInput: any;
  render() {
    const {
      isTxtBoxFocused,
      onBlur,
      onFocus,
      onChangeText,
      onSendPressed,
      onSizeChange,
      text,
      currentUser,
      chatHistory,
      changeStatus,
      sendImage,
    } = this.props;
    const galleryIcon = getImgByName("gallery");
    const cameraIcon = getImgByName("camera");
    const options = {
      title: "Select Image",
      quality: 1,
      maxWidth: 800,
      maxHeight: 800,
      storageOptions: {
        skipBackup: true,
        path: "images",
      },
    };

    return (
      <>
        {chatHistory && currentUser.isMidwife && (
          <TouchableOpacity
            style={[
              styles.bottomBtn,
              !chatHistory.is_active && styles.bottomInActiveBtn,
              isTxtBoxFocused && styles.marginBottom0,
            ]}
            onPress={changeStatus}
          >
            {chatHistory.is_active && (
              <Text style={styles.bottomBtnTxt}>{i18n.t("End dialogue")}</Text>
            )}
            {!chatHistory.is_active && (
              <Text style={[styles.bottomBtnTxt, styles.inActiveBottomBtnTxt]}>
                {i18n.t("Dialogue has ended")}
              </Text>
            )}
          </TouchableOpacity>
        )}
        <View
          style={[
            styles.bottomContainer,
            isTxtBoxFocused && styles.marginBottom0,
          ]}
        >
          <TouchableOpacity
            onPress={async () => {
              const isPermitted = await requestCameraPermission();
              if (isPermitted) {
                ImagePicker.launchCamera(options, sendImage);
              }
              if(Platform.OS === 'android'){
                ImagePicker.launchCamera(options, sendImage);
              }
            }}
          >
            <CardView
              cardElevation={1}
              cornerRadius={17.5}
              style={styles.selectImgBtn}
            >
              <Image style={styles.cameraIcon} source={cameraIcon} />
            </CardView>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              ImagePicker.launchImageLibrary(options, sendImage);
            }}
          >
            <CardView
              cardElevation={1}
              cornerRadius={17.5}
              style={styles.selectImgBtn}
            >
              <Image style={styles.pictureIcon} source={galleryIcon} />
            </CardView>
          </TouchableOpacity>
          <CardView
            style={styles.inputBar}
            cardElevation={1}
            cardMaxElevation={5}
            cornerRadius={20}
          >
            <AutoGrowingTextInput
              multiline
              ref={(ref) => {
                this.autogrowInput = ref;
              }}
              style={styles.textBox}
              maxHeight={68}
              defaultHeight={30}
              placeholder={i18n.t("Write a message")}
              placeholderTextColor={color.MID_GRAY}
              value={text}
              onContentSizeChange={onSizeChange}
              onFocus={onFocus}
              onBlur={onBlur}
              onChangeText={(textVal: any) => onChangeText(textVal)}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => onSendPressed()}
            >
              <Text style={styles.sendTxt}>Send</Text>
            </TouchableOpacity>
          </CardView>
        </View>
      </>
    );
  }
}

const mapStateToProps = (appState: AppState): PropsFromState => {
  return {
    // @ts-ignore
    chatHistory: appState.chatHistoryStore.chatHistory,
    loading: appState.chatStore.loading,
    error: appState.chatStore.error,
    currentUser: appState.userStore.user,
  };
};

const mapDispatchToProps: PropsFromDispatch = {
  addChatMsg: addChatMsg,
  addChatImg: addChatImg,
  updateChatHistory: updateChatHistory,
};

export default connect(mapStateToProps, mapDispatchToProps)(ChatScreen);
