import * as admin from "firebase-admin";
import { HttpsError, onCall, CallableRequest } from "firebase-functions/v2/https";
import { isUserAdmin } from "../admin/admin";
import * as settings from "../settings.json";

const deleteConsultations = async (
  request: CallableRequest<string | string[]>
) => {
  const id = request.data;
  if (typeof id !== "string" || Array.isArray(id)) {
    throw new HttpsError(
      "invalid-argument",
      `Argument is not string, but typeof ${typeof id}`
    );
  }

  const isAdmin = request.auth?.uid
    ? await isUserAdmin(request.auth?.uid)
    : false;

  if (!isAdmin) {
    throw new HttpsError(
      "permission-denied",
      `User ${request.auth?.uid} does not have the correct authority`
    );
  }

  const ids: string[] = Array.isArray(id) ? [...id] : typeof id === "string" ? [id] : [];

  ids.map(async (_id) => {
    if (typeof _id === "string") {
      console.log(`Removing consultations/${_id}`);
      await admin.database().ref(`consultations/${_id}`).remove();
    }
  });
};

export const deleteConsultation = onCall(
  { region: settings.functions.region },
  deleteConsultations
);
