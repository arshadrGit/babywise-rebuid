import * as admin from "firebase-admin";
import * as settings from "../settings.json";
import { IUser } from "../user/user.model";
import { sendNotificationToAllHCP } from "../notifications/notification";
import { onValueCreated, DatabaseEvent, DataSnapshot } from "firebase-functions/v2/database";

const NewUserInQueue = async (
  event: DatabaseEvent<DataSnapshot>
) => {
  if(settings.functions.disableTriggers) return;
  try {
    const { userId } = event.params;

    // get user for user's name
    const user = await admin
      .database()
      .ref(`users/${userId}`)
      .once("value")
      .then((UserSnapshot) => UserSnapshot.val() as IUser);

    // get queue for length
    const queue = await event.data.ref.parent
      ?.once("value")
      .then((queueSnapshot) => queueSnapshot.val() as []);

    // construct message and title
    const username = (user?.name && user?.surname) ? `${user.name}${user.surname}` : "";
    const title =
      queue && queue.length > 1
        ? `${queue.length} brugere i kø`
        : `Ny bruger i kø`;
    const msg = `${
      username.length > 1 && username !== "undefined" ? username : "En bruger"
    } venter i kø til en video-konsultation`;

    await sendNotificationToAllHCP(title, msg);

    return user;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const queueUpdate = onValueCreated("/queue/{userId}", NewUserInQueue);
