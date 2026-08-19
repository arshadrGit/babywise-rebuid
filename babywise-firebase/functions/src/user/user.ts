import * as admin from "firebase-admin";
import { IUser } from "./user.model";
import { beforeUserCreated } from "firebase-functions/v2/identity";

export const getUser = async (uid: string) => {
  console.log("getUser", `users/${uid}`);
  return admin
    .database()
    .ref(`users/${uid}`)
    .once("value")
    .then((snap) => snap.val() as IUser)
    .catch((error) => {
      console.error("getuser", JSON.stringify(error));
      return undefined;
    });
};

export const newUser = beforeUserCreated(async (event) => {
  if (!event.data) {
    throw new Error('No user data available');
  }

  const user = event.data;
  const userData: IUser = {
    email: user.email ?? "",
    id: user.uid,
    isMidwife: false,
    name: user.displayName ?? "",
    utcOffset: 120,
    subscription: {
      active: false,
      is_trial_period: false,
      is_in_intro_offer_period: false,
    },
  };

  // user to intro chat queue
  await admin.database().ref("settings/introChatQueue").push(user.uid);

  await admin
    .database()
    .ref("users/" + user.uid)
    .set(userData);

  return { customClaims: {} };
});
