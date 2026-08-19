import * as admin from "firebase-admin";
import * as time from "../util/time";
import * as settings from "../settings.json";
// import { sendMidwifeEMail } from "../email/email";
import { consumeTokenByUserId } from "../token/token";
import { TokenType } from "../token/token.model";
import { IVideoCall } from "./Twilio.model";
import { HttpsError } from "firebase-functions/v2/https";
import { onValueCreated, DatabaseEvent, DataSnapshot } from "firebase-functions/v2/database";
// import { MessagingDevicesResponse } from "firebase-admin/messaging";
// import * as apn from "apn";
// import { v4 as uuidv4 } from 'uuid';

// const PRIVATE_APN_KEY =
//   "-----BEGIN PRIVATE KEY-----\n" +
//   "MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQgSXWkvHox7Z9CHvyL\n" +
//   "zCH5mtkTEjxoVyqk0qM4AKB4dLCgCgYIKoZIzj0DAQehRANCAASO5vkFlcupW2hj\n" +
//   "DGeKFRctppl0DWsoQzc0PTlaeCkz2QGnrvsDonvF+0bsJLxnSstjhcmzZfbqeIZf\n" +
//   "rEDmyit2\n" +
//   "-----END PRIVATE KEY-----";

// function sendVoip(apnToken: string, callerName: string) {
//   const config = {
//     production: true,
//     token: {
//       key: PRIVATE_APN_KEY,
//       keyId: "9RX2C2QMR4",
//       teamId: "49B7C7375Q",
//     },
//   };
//   const apnProvider = new apn.Provider(config);
//   const notification = new apn.Notification();

//   const recepients: string[] = [];
//   recepients.push(apn.token(apnToken));

//   notification.topic = "com.apios.BabyWise.voip";
//   notification.payload = {
//     callerName: callerName,
//     sound: "ring_phone.wav",
//     uuid : uuidv4()
//   };

//   return apnProvider.send(notification, recepients);
// }

export const subscribeHangupCall = async (
  event: DatabaseEvent<DataSnapshot>
) => {
  if(settings.functions.disableTriggers) return;
  try {
    const { destId, userName } = event.data.val() as IVideoCall;

    const userSnapshot = await admin
      .database()
      .ref(`users/${destId}`)
      .once("value");
    
    const { token } = userSnapshot.val();
    
    const payloadData = {
      data: {
        callerName: userName,
      },
    };


    const payload = {
      notification: {
        title: `Incoming call from ${userName}`,
        body: "Tap here to check it out!",
        sound: "ring_phone.wav",
        color: "#e74242",
        tag: "incoming_call",
        android_channel_id: "babywise_ring_phone",
      },
      data: {
        callerName: userName,
      },
    };

    await admin.messaging().send({ ...payloadData, token });
    await admin.messaging().send({ ...payload, token });

  } catch (error) {
    console.error('Error in subscribeHangupCall:', error);
    throw error;
  }
};

export const subscribeIncommingCall = async (
  event: DatabaseEvent<DataSnapshot>
) => {
  if(settings.functions.disableTriggers) return;
  try {
    const { consultationId } = event.data.val() as IVideoCall;
    const ref = admin.database().ref(`consultations/${consultationId}`);
    
    ref.on("value", async (snapshot) => {
      if (snapshot === null) {
        throw new HttpsError("failed-precondition","no snapshot");
      }

      const {
        isFinished,
        endTime,
        started,
        pregnantId,
      } = snapshot.val();

      if (isFinished && endTime) {
        console.log(
          `consultation finished ${isFinished} - endtime ${endTime}`
        );
        ref.off();

        if (started === undefined || started) {
          if (!pregnantId) {
            console.error("no user id to consume token", snapshot.val());
            throw new HttpsError("failed-precondition", "no user id for caller");
          }
          console.log(
            `finished ${isFinished} - endtime ${endTime}`,
            pregnantId
          );
          const consumedTokenId = await consumeTokenByUserId(
            pregnantId,
            undefined,
            TokenType.VideoToken
          );

          console.log(`Consumed token`, consumedTokenId);
        }
      } else if (isFinished) {
        const endTimeUpdate = time.now().toISOString();
        console.log("updating end time", endTimeUpdate);
        await ref.update({ endTime: endTimeUpdate });
      }
    });
    
    const startTimeUpdate = time.now().toISOString();
    console.log("updating start time", startTimeUpdate);
    await ref.update({ startTime: startTimeUpdate });
    return true;
  } catch (error) {
    console.error('Error in subscribeIncommingCall:', error);
    throw error;
  }
};

export const suscribeIncomingCall = onValueCreated("/calls/{userId}", subscribeIncommingCall);

export const suscribeIncomingCallCancel = onValueCreated("/calls/{userId}", subscribeHangupCall);
