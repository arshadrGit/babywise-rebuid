import * as admin from "firebase-admin";
import { onCall, CallableRequest } from "firebase-functions/v2/https";
import { OnlineMidwife } from "./onlineMidwife.model";
import * as settings from "../settings.json";

export const setMidwifeOnline = async (user: string | OnlineMidwife) => {
  const userId = typeof user === "string" ? user : undefined;
  const userData = userId
    ? user
    : await admin
        .database()
        .ref("users/" + userId)
        .once("value")
        .then((userSnapshot) => {
          const userValue = userSnapshot.val() as OnlineMidwife;
          userValue.status = "Online";
          return userValue;
        });
  return admin
    .database()
    .ref("onlineMidwifes/" + userId)
    .set(userData);
};

export const setMidwifeOffline = async (userId: string) => {
  return admin
    .database()
    .ref("onlineMidwifes/" + userId)
    .remove();
};

export const toggleOnlineStatus = (userId: string) => {
  return new Promise<string>(async (resolve, reject) => {
    try {
      let status = "unknown";
      await admin
        .database()
        .ref("onlineMidwifes/" + userId)
        .once("value")
        .then(async (userSnapshot) => {
          if (userSnapshot.exists()) {
            status = "Offline";
            await setMidwifeOffline(userId);
          } else {
            status = "Online";
            await setMidwifeOnline(userId);
          }
        });
      console.log(`toggleOnlineStatus user as ${status}`, userId);
      resolve(status);
    } catch (error) {
      reject(error);
    }
  });
};

// Handler functions for v2 callable endpoints
const setOfflineHandler = async (request: CallableRequest<string>) => {
  if (!request.auth?.uid) {
    throw new Error("Unauthorized");
  }
  return setMidwifeOffline(request.data);
};

const setOnlineHandler = async (request: CallableRequest<string | OnlineMidwife>) => {
  if (!request.auth?.uid) {
    throw new Error("Unauthorized");
  }
  return setMidwifeOnline(request.data);
};

const toggleOnlineStatusHandler = async (request: CallableRequest<string>) => {
  if (!request.auth?.uid) {
    throw new Error("Unauthorized");
  }
  return toggleOnlineStatus(request.data);
};

exports.setOffline = onCall(
  { region: settings.functions.region },
  setOfflineHandler
);

exports.setOnline = onCall(
  { region: settings.functions.region },
  setOnlineHandler
);

exports.toggleOnlineStatus = onCall(
  { region: settings.functions.region },
  toggleOnlineStatusHandler
);
