import * as admin from "firebase-admin";
import { onCall, onRequest, CallableRequest, HttpsError } from "firebase-functions/v2/https";
import { isUserAdmin } from "../admin/admin";
import { deleteFromIntroChatQueue } from "../schedules/schedules";
import { IUser } from "./user.model";
import * as settings from "../settings.json";

const cleanupUserData = async (userId: string) => {
  if (!userId) {
    throw new HttpsError("not-found", `Missing or invalid user id ${userId}`);
  }

  const userRef = admin.database().ref(`/users/${userId}`);
  const user = await userRef
    .once("value")
    .then((snapshot) => snapshot.val() as IUser);

  const deleteUserDataPromise = userRef.remove();
  const removeOnlineStatusPromise = admin
    .database()
    .ref(`/onlineMidwife/${userId}`)
    .remove();

  // TODO: delete images
  const matchArr = user.photoUrl?.match(
    /babywise-80aad.appspot.com\/o\/(.*)%2F(.*)\?/
  );
  if (matchArr && matchArr.length > 2) {
    // Did it match?
    await admin
      .storage()
      .bucket()
      .file(`${matchArr[1]}/${matchArr[2]}`)
      .delete();
  }
  console.log(`Looking for file ${user.photoUrl}`, matchArr);

  const deleteIntroChatPromise = deleteFromIntroChatQueue([userId]);

  const tokenRef = admin.database().ref("tokens");
  const deleteTokenDataPromise: Promise<void>[] = [];

  await tokenRef
    .orderByChild("userId")
    .equalTo(userId)
    .once("value")
    .then((snapshot: any) => {
      snapshot.forEach((childSnapshot: any) => {
        //remove each child
        deleteTokenDataPromise.push(tokenRef.child(childSnapshot.key).remove());
      });
    });

  return Promise.all([
    removeOnlineStatusPromise,
    deleteIntroChatPromise,
    deleteUserDataPromise,
    ...deleteTokenDataPromise,
  ]);
};

const deleteUserById = (userId: string) => {
  if (!userId) {
    throw new HttpsError("not-found", `Missing or invalid user id ${userId}`);
  }
  const deleteAuthPromise = admin.auth().deleteUser(userId);
  return Promise.all([cleanupUserData(userId), deleteAuthPromise]);
};

// When a user deletes their account, clean up after them
exports.cleanupUser = onRequest(
  { region: settings.functions.region },
  async (req, res) => {
    try {
      const user = req.body;
      if (!user?.uid) {
        throw new HttpsError("invalid-argument", "No user ID provided");
      }
      await deleteUserById(user.uid);
      res.status(200).send("User deleted successfully");
    } catch (error) {
      console.error("Error in cleanupUser:", error);
      res.status(500).send(error);
    }
  }
);

const deleteUserHandler = async (request: CallableRequest<{ uid: string }>) => {
  try {
    console.log("delete user data", request.data);
    if (!request.data?.uid) {
      throw new HttpsError(
        "not-found",
        `Missing or invalid user id ${request.data?.uid}`
      );
    }
    if (!request.auth?.uid) {
      throw new HttpsError("unauthenticated", "Unauthorized");
    }
    if (!isUserAdmin(request.auth.uid)) {
      throw new HttpsError(
        "permission-denied",
        `Access denied, user id: "${request.auth.uid}" is not allowed to perform role changes`
      );
    }
    await deleteUserById(request.data.uid);
  } catch (error) {
    console.error("Deleting user", error);
    throw error;
  }
};

exports.deleteUser = onCall(
  { region: settings.functions.region },
  deleteUserHandler
);
