import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { ITwillioStatus, IVideoCall } from "./Twilio.model";
import { HttpsError, onRequest } from "firebase-functions/v2/https";
import { Response } from "express";
import * as settings from "../settings.json";

const closeTwilioRoom = async (roomName: string) => {
  if (typeof roomName !== "string") {
    throw new HttpsError(
      "invalid-argument",
      `Room name was not of type string but ${typeof roomName}`
    );
  }
  try {
    await admin
      .database()
      .ref(`calls`)
      .orderByChild("callRoom")
      .equalTo(roomName)
      .once("value", async (snap) => {
        if (snap.exists()) {
          const call = snap.val() as IVideoCall;
          console.log("closing call", JSON.stringify(call));
          const callRef = snap.ref;
          await callRef.remove();
        } else {
          throw new HttpsError(
            "not-found",
            `Could not find call with room name ${roomName}`
          );
        }
      });
  } catch (error) {
    // error
    console.error(error);
  }
};

const twillioStatusCallback = async (
  req: functions.https.Request,
  res: Response
) => {
  try {
    const twilioStatus = req.body as ITwillioStatus;
    if (twilioStatus.ParticipantStatus === "disconnected") {
      console.log(
        "Twillio participant disconnected",
        JSON.stringify({
          Pid: twilioStatus.ParticipantIdentity,
          RoomName: twilioStatus.RoomName,
          RoomStatus: twilioStatus.RoomStatus,
        })
      );
      await closeTwilioRoom(twilioStatus.RoomName);
    } else {
      console.log("Twillio status callback", JSON.stringify(twilioStatus));
    }
    res.status(200).send("OK");
  } catch (error) {
    // error
    console.error(error);
    res.status(500).send(error);
  }
};

exports.twillioStatusCallback = onRequest(
  { region: settings.functions.region },
  twillioStatusCallback
);
