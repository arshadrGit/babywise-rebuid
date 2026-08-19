import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onValueCreated } from "firebase-functions/v2/database";
import { consumeTokenByUserId } from "../token/token";
import { TokenType } from "../token/token.model";
import {
  sendNotificationByUserId,
  sendNotificationToAllHCP,
} from "../notifications/notification";
import { IUser } from "../user/user.model";
import { isUserAdmin } from "../admin/admin";
import moment = require("moment");
import { getUser } from "../user/user";
import * as settings from "../settings.json";
import { IChatHistoryUser, IChatHistory, IChatMessage } from "./chat.models";
// import { IChat } from "../interfaces/chat/IChat";

export const newChatCreated = onValueCreated(
  {
    ref: "/chatHistories/{chatId}",
    region: settings.functions.region,
  },
  async (event) => {
    if (settings.functions.disableTriggers) return;
    try {
      const chatId: string = event.params.chatId;
      const chatHistory = event.data.val() as IChatHistory;

      if (!chatHistory.uid) {
        throw new HttpsError(
          "invalid-argument",
          `Invalid user id (${chatHistory.uid ?? "no id"
          }) for chat history with id '${chatId}'`
        );
      }

      let tokenId = "";

      if (!chatHistory.fromAdmin) {
        tokenId = await consumeTokenByUserId(
          chatHistory.uid,
          undefined,
          TokenType.ChatToken
        );
      }

      if (!chatHistory.users[0]?.isMidwife && chatHistory.title) {
        const title = `Ny chat besked`;
        const msg = chatHistory.title;

        await sendNotificationToAllHCP(
          title,
          msg,
          undefined,
          "newChatThread",
          "default",
          { chatId: chatId }
        );
      }

      // add id if missing
      if (!chatHistory.id) {
        await admin
          .database()
          .ref(`/chatHistories/${chatId}`)
          .update({ id: chatId });
      }

      return tokenId;
    } catch (error) {
      console.error("newChatCreated encounted an error", error);
      throw error;
    }
  }
);

const sendMessage = async (
  senderId: string,
  chatId: string,
  message: string
) => {
  console.log("Arshad ka msg");
  const chatRef = admin.database().ref(`chat/${chatId}`);
  const chatExists = await chatRef.once("value").then((snap) => snap.exists);

  if (!chatExists) {
    throw new HttpsError(
      "not-found",
      `chat with id ${chatId} could not be found`
    );
  }

  const chatMessage: IChatMessage = {
    ct: moment().valueOf(),
    sid: senderId,
    txt: message,
  };

  const chatKey = await chatRef.push(chatMessage);
  console.log(chatKey.key, JSON.stringify(chatMessage));

  await admin
    .database()
    .ref(`chatHistories/${chatId}`)
    .update({ msg: { id: chatKey.key, ...chatMessage } });
};

export const sendChatMessage = onCall(
  { region: settings.functions.region },
  async (request) => {
    if (!request.data.chatId) {
      throw new HttpsError("invalid-argument", `Missing argument chatId`);
    }

    if (!request.data.message) {
      throw new HttpsError("invalid-argument", `Missing argument message`);
    }

    const current_uid = request.auth?.uid;

    if (!current_uid) {
      throw new HttpsError("unauthenticated", `Missing user id`);
    }

    const isCurrentUserAdmin = await isUserAdmin(current_uid);
    if (!isCurrentUserAdmin) {
      throw new HttpsError(
        "permission-denied",
        `Access denied, user id: "${request.auth?.uid}" is not allowed to perform role changes`
      );
    }

    await sendMessage(current_uid, request.data.chatId, request.data.message);
  }
);

export const InitiateChat = async (
  title: string,
  message: string,
  senderChatUser: IChatHistoryUser,
  recievingChatUser: IChatHistoryUser
) => {
  if (!senderChatUser?.id) {
    throw new HttpsError(
      "invalid-argument",
      `Missing chat sending user id ${JSON.stringify(senderChatUser)}`
    );
  }
  if (!recievingChatUser?.id) {
    throw new HttpsError(
      "invalid-argument",
      `Missing chat retriving user id ${JSON.stringify(recievingChatUser)}`
    );
  }

  // create chat history object
  const chatHistory: IChatHistory = {
    is_active: true,
    mid: senderChatUser.id,
    status: `ACTIVE_${senderChatUser.id}`,
    title: title,
    uid: recievingChatUser.id,
    users: [senderChatUser, recievingChatUser],
    fromAdmin: true,
  };

  console.log("InitiateChat", JSON.stringify(chatHistory));

  // create chat message
  const chatHistoriesKey = await admin
    .database()
    .ref(`chatHistories`)
    .push(chatHistory);

  if (chatHistoriesKey.key) {
    await sendMessage(senderChatUser.id, chatHistoriesKey.key, message);
  }
  return recievingChatUser.id;
};

export const convertUserToChatUser = (user: IUser) => {
  if (!user?.id) {
    console.error("missing user data", JSON.stringify(user));
    throw new HttpsError("invalid-argument", `user is undefined`);
  }

  const chatUser: IChatHistoryUser = {
    id: user.id,
    isMidwife: user.isMidwife ?? false,
    name: user.name,
  };

  // add surname if exisits
  if (typeof user.surname === "string") {
    user.surname = user.surname;
  }

  // add photo if exisits
  if (typeof user.photoUrl === "string") {
    user.photoUrl = user.photoUrl;
  }

  return chatUser;
};

export const createChatThread = onCall(
  { region: settings.functions.region },
  async (request) => {
    if (!request.data.recieptentUid) {
      throw new HttpsError("invalid-argument", `Missing argument recieptentUid`);
    }

    if (!request.data.message) {
      throw new HttpsError("invalid-argument", `Missing argument message`);
    }

    if (!request.data.title) {
      throw new HttpsError("invalid-argument", `Missing argument title`);
    }

    const current_uid = request.auth?.uid;

    if (!current_uid) {
      throw new HttpsError("unauthenticated", `Missing user id`);
    }

    const isCurrentUserAdmin = await isUserAdmin(current_uid);
    if (!isCurrentUserAdmin) {
      throw new HttpsError(
        "permission-denied",
        `Access denied, user id: "${request.auth?.uid}" is not allowed to perform role changes`
      );
    }

    const currentUser = await getUser(current_uid);
    if (!currentUser) {
      throw new HttpsError(
        "not-found",
        `Unable to find chat sender with id ${current_uid}`
      );
    }

    const recieptentUser = await getUser(request.data.recieptentUid);
    if (!recieptentUser) {
      throw new HttpsError(
        "not-found",
        `Unable to find chat receiver with id ${request.data.recieptentUid}`
      );
    }

    const senderChatUser = convertUserToChatUser(currentUser);
    const recievingChatUser = convertUserToChatUser(recieptentUser);

    return InitiateChat(
      request.data.title,
      request.data.message,
      senderChatUser,
      recievingChatUser
    );
  }
);

// export const newChatMessageOld = onValueCreated(
//   {
//     ref: "/chat/{chatId}/{messageId}",
//     region: settings.functions.region,
//   },
//   async (event) => {
//     if (settings.functions.disableTriggers) return;
//     try {
//       const chatId: string = event.params.chatId;
//       const messageId: string = event.params.messageId;
//       const chatMessage = event.data.val() as IChatMessage;

//       if (!chatMessage.sid) {
//         throw new HttpsError(
//           "invalid-argument",
//           `Invalid sender id (${
//             chatMessage.sid ?? "no id"
//           }) for chat message with id '${messageId}'`
//         );
//       }

//       if (!chatMessage.txt) {
//         throw new HttpsError(
//           "invalid-argument",
//           `Missing message text for chat message with id '${messageId}'`
//         );
//       }

//       const chatHistory = await admin
//         .database()
//         .ref(`chatHistories/${chatId}`)
//         .once("value")
//         .then((snap) => snap.val() as IChatHistory);

//       if (!chatHistory) {
//         throw new HttpsError(
//           "not-found",
//           `chat history with id ${chatId} could not be found`
//         );
//       }

//       const title = `Ny chat besked`;
//       const msg = chatMessage.txt;

//       const notificationUsers = chatHistory.users.filter(
//         (u) => u.id !== chatMessage.sid
//       );

//       for (const user of notificationUsers) {
//         if (user.id) {
//           await sendNotificationByUserId(
//             user.id,
//             title,
//             msg,
//             "newChatMessage",
//             "default",
//             { chatId }
//           );
//         }
//       }

//       return messageId;
//     } catch (error) {
//       console.error("newChatMessage encounted an error", error);
//       throw error;
//     }
//   }
// );

export const newChatMessageV2 = onValueCreated(
  {
    ref: "/chat/{chatId}/{messageId}",
    region: settings.functions.region,
  },
  async (event) => {
    if (settings.functions.disableTriggers) return;
    try {


      const chatId: string = event.params.chatId;
      const messageId: string = event.params.messageId;
      const chatMessage = event.data.val() as IChatMessage;

      // add id if missing
      if (!chatMessage.id) {
        await admin
          .database()
          .ref(`/chat/${chatId}/${messageId}`)
          .update({ id: messageId });
      }
      console.log('newChatMessageV3', event);
      console.log('newChatMessageV2 meet', JSON.stringify(chatMessage));

      // if (!chatMessage.sid) {
      //   throw new HttpsError(
      //     "invalid-argument",
      //     `Invalid sender id (${chatMessage.sid ?? "no id"
      //     }) for chat message with id '${messageId}'`
      //   );
      // }

      // if (!chatMessage.txt) {
      //   throw new HttpsError(
      //     "invalid-argument",
      //     `Missing message text for chat message with id '${messageId}'`
      //   );
      // }

      const chatHistory = await admin
        .database()
        .ref(`chatHistories/${chatId}`)
        .once("value")
        .then((snap) => snap.val() as IChatHistory);

      if (!chatHistory) {
        throw new HttpsError(
          "not-found",
          `chat history with id ${chatId} could not be found`
        );
      }

      const { uid, mid, title, is_active } = chatHistory;
      const { txt, msg, sid } = chatMessage;

      console.log(`newChatMessageV2 arshad: is_active: ${is_active}, chatId: ${chatId}, messageId: ${messageId}, sid: ${sid}, mid: ${mid}, uid: ${uid}, title: ${title}, txt: ${txt}, msg: ${msg}`);

      // if (is_active) {
      //   // reciever is opposite of sender
      //   const receivingId = sid === mid ? uid : mid;
      //   const recievingUser = await admin
      //     .database()
      //     .ref(`/users/${receivingId}`)
      //     .once("value")
      //     .then((snapshot) => {
      //       return snapshot.val() as IUser;
      //     });

      //   // dont send notification if there is no reciever
      //   // occurs (correctly) on first message
      //   if (typeof recievingUser?.token === "string") {
      //     const senderUser = await admin
      //       .database()
      //       .ref(`/users/${sid}`)
      //       .once("value")
      //       .then((snapshot) => {
      //         return snapshot.val() as IUser;
      //       });

      //     // const parent = await chatMessageSnap.ref.parent?.once("value");
      //     const parent = await admin.database().ref(`/chat/${chatId}/${messageId}`).parent?.once("value");
      //     const siblingsAmount = parent?.numChildren() || 0;

      //     const isSenderHCP = sid === mid;
      //     const appendedTilte = typeof title === "string" ? "til " + title : "";
      //     const senderName =
      //       senderUser?.name?.trim() ||
      //       (isSenderHCP ? "Sundhedspjelersken" : "En bruger");
      //     const firstMessageNotification = `${senderName} har startet chatten ${appendedTilte}`;
      //     const secondMessageNotification = isSenderHCP
      //       ? `${senderName} har svaret på dit spørgsmål ${appendedTilte}`
      //       : `${senderName} har skrevet en besked ${appendedTilte}`;
      //     const notificationTitle =
      //       siblingsAmount > 1
      //         ? firstMessageNotification
      //         : secondMessageNotification;

      //     let messageBody = "Du har modtaget en besked";
      //     if (msg) {
      //       const messageKey = `${messageId}.${settings.APP_SECRET}`.replace(
      //         /[^a-zA-Z0-9]+/g,
      //         "-"
      //       );
      //       const body = CryptoJS.AES.decrypt(msg, messageKey).toString(
      //         CryptoJS.enc.Utf8
      //       );

      //       const chatMessageObj = JSON.parse(body) as IChatMessage;
      //       if (chatMessageObj?.txt) {
      //         messageBody = chatMessageObj.txt;
      //       } else {
      //         console.warn(`No message found`, body);
      //       }
      //     } else if (txt) {
      //       messageBody = txt;
      //     }

      //     messageBody = messageBody.replace("\\n", " ");

      //     console.log(
      //       `Chat reply from ${sid} to ${receivingId}`,
      //       `${JSON.stringify(notificationTitle)}  - ${JSON.stringify(messageBody)}`
      //     );

      //     // await sendNotification(
      //     //   recievingUser.token,
      //     //   notificationTitle,
      //     //   messageBody,
      //     //   "chat_reply",
      //     //   "default",
      //     //   {
      //     //     chatId: chatId,
      //     //     messageId: messageId,
      //     //   }
      //     // );
      //   }
      // }


      // const title = `Ny chat besked`;
      // const msg = chatMessage.txt;

      // const notificationUsers = chatHistory.users.filter(
      //   (u) => u.id !== chatMessage.sid
      // );

      // for (const user of notificationUsers) {
      //   if (user.id) {
      //     await sendNotificationByUserId(
      //       user.id,
      //       title,
      //       msg,
      //       "newChatMessage",
      //       "default",
      //       { chatId }
      //     );
      //   }
      // }

      return messageId;
    } catch (error) {
      console.error("newChatMessage encounted an error", error);
      console.log('newChatMessageV2Arshad')
      throw error;
    }
  }
);

export const deleteChatHistory = onCall(
  { region: settings.functions.region },
  async (request) => {
    const current_uid = request.auth?.uid;

    if (!current_uid) {
      throw new HttpsError("unauthenticated", `Missing user id`);
    }

    const isCurrentUserAdmin = await isUserAdmin(current_uid);
    if (!isCurrentUserAdmin) {
      throw new HttpsError(
        "permission-denied",
        `Access denied, user id: "${request.auth?.uid}" is not allowed to perform role changes`
      );
    }

    const chatIds = Array.isArray(request.data) ? request.data : [request.data];

    for (const chatId of chatIds) {
      await admin.database().ref(`chat/${chatId}`).remove();
      await admin.database().ref(`chatHistories/${chatId}`).remove();
    }
  }
);

export const archiveChats = async () => {
  // Setup
  const chatDeletes: any = {};
  const chatArchiveUpdates: any = {};

  const chatHistoryArchiveRef = admin.database().ref(`/archive/chatHistories`);
  const chatHistoriesQuery = admin.database().ref("chatHistories");

  await chatHistoriesQuery
    .orderByKey()
    .once("value")
    .then((chatHistoriesSnapshot) => {
      chatHistoriesSnapshot.forEach(
        (chatHistorySnap: { key: any; val: () => any }) => {
          const chatHistoryKey = chatHistorySnap.key;
          const chatHistory = chatHistorySnap.val();

          // no key for chat history
          if (!chatHistoryKey) return;

          // is the chatHistoryOlder than 1 year
          const lastMessageTime = chatHistory.msg?.ct;

          // no last message time
          if (!lastMessageTime) return;

          const lastMessageMoment = moment(lastMessageTime);
          if (!lastMessageMoment.isValid()) {
            console.log(
              "lastMessageTime is invalid",
              lastMessageMoment.toString()
            );
            return;
          }
          const isLastMessageToOld = moment().isAfter(
            lastMessageMoment.add(1, "month")
          );

          if (!isLastMessageToOld) return;

          // chat histories to archive
          chatArchiveUpdates[chatHistoryKey] = chatHistory;

          // delete old entry from non-archive
          chatDeletes[chatHistoryKey] = null;
        }
      );
      // functions.logger.log("Total chats", chatHistoriesSnapshot.numChildren());
      // functions.logger.log(
      //   "Chats to archive",
      //   Object.keys(chatArchiveUpdates).length
      // );
      // functions.logger.log("Chats to delete", Object.keys(chatDeletes).length);
    });
  await chatHistoryArchiveRef.update(chatArchiveUpdates);
  await chatHistoriesQuery.update(chatDeletes);
};

export const inactiveChats = async () => {
  const chatsToInactivate: any = {};
  const chatQuery = admin.database().ref("chat");
  // const chatHistoriesQuery = admin.database().ref("chatHistories");

  await chatQuery
    .orderByKey()
    .once("value")
    .then((chatSnapshot) => {
      chatSnapshot.forEach((chats) => {
        if (!chatSnapshot.key || chatSnapshot.key == null) return;
        const allChatsVal = chats.val();
        console.log(
          `allChats is ${typeof allChatsVal}, isArray ${Array.isArray(
            allChatsVal
          )}`,
          JSON.stringify(allChatsVal)
        );

        let allChats: IChatMessage[] = [];

        if (typeof allChatsVal === "object" && !Array.isArray(allChatsVal)) {
          allChats = Object.values(allChatsVal);
        } else if (Array.isArray(allChatsVal)) {
          allChats = allChatsVal;
        }

        if (!allChats || !Array.isArray(allChats) || allChats.length > 0)
          return;

        // find the latest message
        const lastMessageTime = Math.max(...allChats.map((c) => c.ct));

        // no last message time
        if (!lastMessageTime) return;

        const lastMessageMoment = moment(lastMessageTime);
        if (!lastMessageMoment.isValid()) {
          console.log(
            "lastMessageTime is invalid",
            lastMessageMoment.toString()
          );
          return;
        }
        const isLastMessageOlderThan1Month = moment().isAfter(
          lastMessageMoment.add(1, "month")
        );

        if (!isLastMessageOlderThan1Month) return;

        chatsToInactivate[chatSnapshot.key] = {
          is_active: false,
          status: `INACTIVE_${chatSnapshot.key || ""}`,
        };
      });
    });
  console.log("Chats to inactivate ", JSON.stringify(chatsToInactivate));

  // inactive chats
  // await chatHistoriesQuery.update(chatsToInactivate);
};
