import * as admin from "firebase-admin";

export * from "./admin/admin"
export * from "./chat/chat";
export * from "./consultations/consultations"
export * from "./giftcode/giftcode";
export * from "./mobilepay/mobilepay";
export * from "./notifications/notification";
export * from "./schedules/schedules";
export * from "./shop/shop";
//  export * from "./stripe/stripe";
export * from "./subscriptions/subscriptions";
export * from "./token/token";
export * from "./user/user";
export * from "./user/onlineStatus";
export * from "./user/deleteUser";
export * from "./video-call/Twilio";
export * from "./video-call/VideoCall";
export * from "./video-queue/queue";

const serviceAccount = require("../babywise.admin.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  // databaseURL: "https://babywise-80aad.firebaseio.com",
  // storageBucket: "babywise-80aad.appspot.com"
  databaseURL: "http://127.0.0.1:9001?ns=babywise-80aad"
});