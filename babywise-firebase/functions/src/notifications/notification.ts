import * as admin from "firebase-admin";
import { IUser } from "../user/user.model";
import { INotification } from "./notification.interface";
import { HttpsError, onCall, CallableRequest } from "firebase-functions/v2/https";
import { onValueCreated } from "firebase-functions/v2/database";
// import { Message } from "firebase-admin/messaging";
import * as settings from "../settings.json";

export const sendNotification = (
  fcmToken: string,
  title: string,
  message: string,
  tag: string = "general_notification",
  sound: string = "default",
  metaData: object = {}
) => {
  if (typeof title !== "string") {
    throw new HttpsError(
      "internal",
      `Title was not of type string, but ${typeof title}`
    );
  }
  if (typeof message !== "string") {
    throw new HttpsError(
      "internal",
      `Message body was not of type string, but ${typeof message}`
    );
  }
  if (typeof fcmToken !== "string") {
    throw new HttpsError(
      "internal",
      `fcm Token  was not of type string, but ${typeof fcmToken}`
    );
  }

  const payloadMetaData = {
    ...metaData,
    callerName: "Babywise",
  };
  
  const notificationMessage: any = {
    notification: {
      title: title,
      body: message,
    },
    data: payloadMetaData,
    android: {
      notification: {
        sound: sound,
        color: "#e74242",
        tag: tag
      }
    },
    token: fcmToken
  };

  return admin.messaging().send(notificationMessage);
};

export const sendNotificationByUserId = (
  toUserId: string,
  title: string,
  message: string,
  tag: string = "general_notification",
  sound: string = "default",
  metaData: object = {}
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const user = await admin
        .database()
        .ref(`/users/${toUserId}`)
        .once("value")
        .then((snapshot) => {
          return snapshot.val() as IUser;
        });

      if (!user?.token) {
        throw new HttpsError(
          "not-found",
          `No valid fcm token - user: ${JSON.stringify(user)}`
        );
      }

      const response = await sendNotification(
        user.token,
        title,
        message,
        tag,
        sound,
        metaData
      );
      resolve(response);
    } catch (error) {
      reject(error);
    }
  });
};

const sendNotificationToUser = async (
  request: CallableRequest<{
    toUserId: string;
    title: string;
    message: string;
    tag?: string;
    sound?: string;
    metaData?: object;
  }>
) => {
  const userId = request.auth?.uid;
  if (!userId) {
    throw new HttpsError("unauthenticated", "Not authorized");
  }

  return sendNotificationByUserId(
    request.data.toUserId,
    request.data.title,
    request.data.message,
    request.data.tag,
    request.data.sound,
    request.data.metaData
  );
};

export const sendNotificationToAllHCP = (
  title: string,
  message: string,
  specializationId: string | undefined = undefined,
  tag: string = "general_notification",
  sound: string = "default",
  metaData: object = {}
) => {
  return new Promise<void>(async (resolve, reject) => {
    try {
      const hcpTokens: string[] = [];
      let specializationExists = false;

      if (specializationId) {
        // does specialization with specializationId exists
        specializationExists = (
          await admin
            .database()
            .ref(`/specialization/${specializationId}`)
            .once("value")
        ).exists();
      }

      let orderByChild: "isMidwife" | "specId" = "isMidwife";
      let whereValueIs: boolean | string = true;

      if (specializationId && specializationExists) {
        orderByChild = "specId";
        whereValueIs = specializationId;
      }

      await admin
        .database()
        .ref(`/users`)
        .orderByChild(orderByChild)
        .equalTo(whereValueIs)
        .once("value")
        .then((snapshot) => {
          snapshot.forEach((childSnapshot) => {
            const childData = childSnapshot.val() as IUser;
            if (childData.token) {
              hcpTokens.push(childData.token);
            }
          });
        });

      const notificationPromises: Promise<string>[] = [];

      for (const token of hcpTokens) {
        notificationPromises.push(
          sendNotification(token, title, message, tag, sound, metaData)
        );
      }

      if (notificationPromises.length > 0) {
        await Promise.all(notificationPromises);
      }
      resolve();
    } catch (error) {
      console.error("sendNotificationToAllHCP", error);
      reject(error);
    }
  });
};

const notificationSender = async (event: { data: admin.database.DataSnapshot }) => {
  if(settings.functions.disableTriggers) return;
  try {
    const notification = event.data.val() as INotification;
    const { userId, title, message } = notification;
    await sendNotificationByUserId(userId, title, message);
    return notification;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const sendNotificationByUserIdFunction = onCall(
  { region: settings.functions.region },
  sendNotificationToUser
);

export const notificationListener = onValueCreated(
  {
    ref: "/notification/{notificationId}",
    region: settings.functions.region
  },
  notificationSender
);
