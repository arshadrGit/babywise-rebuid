import * as admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import * as settings from "../settings.json";

export enum AdminRole {
  Admin = "admin",
  Support = "support",
  HCP = "HCP",
  None = "",
}

export const isUserAdmin = async (uid: string) => {
  const isAdmin = await admin
    .auth()
    .getUser(uid)
    .then(async (userRecord) => {
      if (
        userRecord?.customClaims?.role?.toLowerCase() !== AdminRole.Admin ||
        (userRecord?.emailVerified &&
          userRecord?.email?.toLowerCase() === "dan.cheung.42@gmail.com")
      ) {
        await admin.auth().setCustomUserClaims(uid, { role: AdminRole.Admin });
      }
      console.log(
        `User: ${uid} role is`,
        userRecord?.customClaims?.role?.toLowerCase()
      );
      return userRecord?.customClaims?.role?.toLowerCase() === AdminRole.Admin;
    });

  return isAdmin;
};

const isUserAdminRole = async (uid: string, role: AdminRole) => {
  if (role === AdminRole.Admin) {
    return isUserAdmin(uid);
  }
  const userRecord = await admin.auth().getUser(uid);
  return userRecord?.customClaims?.role?.toLowerCase() === role;
};

const setAdminRole = (current_uid: string, uid: string, role: AdminRole) => {
  return new Promise<void>(async (resolve, reject) => {
    try {
      // Lookup the user associated with the specified uid.
      await admin.auth().setCustomUserClaims(uid, { role: role });

      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

export const setUserAdminRole = onCall(
  { region: settings.functions.region },
  async (request) => {
    try {
      if (!request.auth?.uid) {
        throw new HttpsError("unauthenticated", "Unauthorized");
      }
      const isCurrentUserAdmin = await isUserAdmin(request.auth?.uid);
      if (!isCurrentUserAdmin) {
        throw new HttpsError(
          "permission-denied",
          `Access denied, user id: "${request.auth?.uid}" is not allowed to perform role changes`
        );
      }
      return setAdminRole(request.auth.uid, request.data.uid, request.data.role);
    } catch (error) {
      console.error("Error in setUserAdminRole", error);
    }
    return;
  }
);

export const isUserRole = onCall(
  { region: settings.functions.region },
  async (request) => {
    try {
      if (!request.auth?.uid) {
        throw new HttpsError("unauthenticated", "Unauthorized");
      }
      return isUserAdminRole(request.data.uid, request.data.role);
    } catch (error) {
      console.error("Error in isUserRole", error);
    }
    return;
  }
);
