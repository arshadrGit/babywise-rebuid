import * as admin from "firebase-admin";
import { archiveChats, inactiveChats } from "../chat/chat";
import { cleanTokens } from "../token/token";
import { onSchedule } from "firebase-functions/v2/scheduler";
import * as settings from "../settings.json";

export interface IintroChatSettings {
  introMessage: string;
  introTitle: string;
  senderId: string;
}

export const deleteFromIntroChatQueue = async (ids: string[]) => {
  if (Array.isArray(ids)) {
    const curChatQueue = await admin
      .database()
      .ref("settings/introChatQueue")
      .orderByKey()
      .once("value")
      .then((snap) => snap.val() as { [key: string]: string });

    const userIds = curChatQueue ? Object.values(curChatQueue) : [];

    if (userIds) {
      const deleteQueue: Promise<void>[] = [];
      for (const id of userIds) {
        const queueKey = Object.keys(curChatQueue).find(
          (key) => curChatQueue[key] === id
        );
        if (queueKey) {
          console.log(
            `deleting id: '${id}' with key '${queueKey}' from introChatQueue`
          );
          deleteQueue.push(
            admin.database().ref(`settings/introChatQueue/${queueKey}`).remove()
          );
        }
      }
      await Promise.all(deleteQueue);
    }
  }
};

// const createIntroChatQueue = async (
//   senderUser: IUser,
//   userIds: string[],
//   message: string,
//   title: string
// ) => {
//   if (!senderUser?.id) {
//     throw new HttpsError("invalid-argument", `sender user is empty`);
//   }

//   const senderChatUser = convertUserToChatUser(senderUser);
//   const messageQueue: Promise<string>[] = [];
//   for (const id of userIds) {
//     try {
//       const retrievingUser = await getUser(id);
//       if (retrievingUser?.id) {
//         console.log('retrievingUser', JSON.stringify(retrievingUser));
//         const retrievingChatUser = convertUserToChatUser(retrievingUser);
//         console.log('retrievingChatUser', JSON.stringify(retrievingChatUser));
//         messageQueue.push(
//           InitiateChat(title, message, senderChatUser, retrievingChatUser)
//         );
//       }
//     } catch (error) {
//       console.error(
//         "createIntroChatQueue loop error",
//         `user id ${id} - ${JSON.stringify(error)}`
//       );
//       continue;
//     }
//   }

//   const introChatSendToUserId = await Promise.all(messageQueue).then(
//     (id) => id
//   );

//   console.log("introChatSendToUserId", JSON.stringify(introChatSendToUserId));
//   await deleteFromIntroChatQueue(introChatSendToUserId);
// };

// const InitiateChatQueue = async () => {
//   const introChatSettings = await admin
//     .database()
//     .ref("settings/introChat")
//     .once("value")
//     .then((snap) => snap.val() as IintroChatSettings);

//   const introChatQueue = await admin
//     .database()
//     .ref("settings/introChatQueue")
//     .once("value")
//     .then((snap) => snap.val() as { [key: string]: string });

//   const userIds = introChatQueue ? Object.values(introChatQueue) : [];
//   if (introChatSettings?.senderId && userIds?.length > 0) {
//     const senderUser = await getUser(introChatSettings.senderId);

//     if (!senderUser) {
//       throw new HttpsError(
//         "not-found",
//         `could not find sender user with id ${introChatSettings.senderId}`
//       );
//     }

//     return createIntroChatQueue(
//       senderUser,
//       userIds,
//       introChatSettings.introMessage,
//       introChatSettings.introTitle
//     );
//   }
// };

// const introChatReminder = async () => {
//   console.log("running introChatReminder");
//   return InitiateChatQueue();
// };


const archiveScheduler = async () => {
  console.log("running archiveScheduler");
  await inactiveChats();
  await cleanTokens();
  return archiveChats();
}

/*
exports.introChatReminderScheduler = functions.pubsub
  .schedule(`every 6 hours`)
  .onRun(introChatReminder);*/

export const archiveSchedulerFunction = onSchedule(
  {
    schedule: "every 24 hours",
    region: settings.functions.region
  },
  archiveScheduler
);
