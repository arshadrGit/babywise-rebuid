import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { createNewGiftCode, IGiftCode } from "../giftcode/giftcode";
import { IWooOrder } from "./woo-order.interface";
import { sendGiftCodeMail } from "../email/email";
import * as settings from "../settings.json";
import { onRequest } from "firebase-functions/v2/https";
import { Response } from "express";

const wooOrder = async (
  req: functions.https.Request,
  resp: Response
) => {
  try {
    if (!req.body || req.body === "") {
      resp.status(204).send("No content");
      return;
    }

    let requestObject: any = {};

    if (typeof req.body === "string") {
      requestObject = JSON.parse(req.body);
    } else if (typeof req.body === "object") {
      requestObject = req.body;
    } else {
      resp.status(500).send("Invalid JSON object");
      return;
    }

    if (
      Object.keys(requestObject).length === 0 &&
      requestObject.constructor === Object
    ) {
      resp.status(204).send("No content");
      return;
    }

    if (requestObject.webhook_id || requestObject.status !== "completed") {
      console.log('Status check', requestObject.webhook_id || requestObject.status)
      resp.status(200).send("OK");
      return;
    }

    console.log("woo data", JSON.stringify(requestObject));
    const order = requestObject as IWooOrder;

    if (
      !order.line_items ||
      !(order.line_items instanceof Array) ||
      order.line_items.length < 1
    ) {
      resp.status(204).send("No content");
    }

    const createdGiftCodes: IGiftCode[] = [];
    const emptyGiftCodes = [];

    for (const lineItem of order.line_items) {
      if (!lineItem?.sku) {
        console.error(`No sku for`, JSON.stringify(lineItem));
        continue;
      }

      const giftCode = await admin
        .database()
        .ref(`shop/products/${lineItem.sku}`)
        .once("value")
        .then((li) => li.val() as IGiftCode);

      if (!giftCode) {
        emptyGiftCodes.push(`No matching giftcode ${JSON.stringify(lineItem)}`);
        continue;
      }

      const createdGiftCode = await createNewGiftCode(
        giftCode.videoTokenAmount,
        giftCode.chatTokenAmount,
        giftCode.maxUsages,
        giftCode.codeExpiration,
        giftCode.tokenExpiration
      );
      console.log("created gift code", JSON.stringify(createdGiftCode));
      createdGiftCodes.push(createdGiftCode);
    }

    if (emptyGiftCodes.length > 0) {
      console.warn(
        `Skipped gift codes due to errors`,
        JSON.stringify(emptyGiftCodes)
      );
    }

    if (createdGiftCodes.length === 0) {
      const warning = `No giftcodes created`;
      console.warn(warning);
      resp.status(200).send(warning);
      return;
    }

    let fullname = order?.billing?.first_name;
    if (fullname && order?.billing?.last_name) {
      fullname += ` ${order?.billing?.last_name}`;
    }

    if (order?.billing?.email) {
      await sendGiftCodeMail(order.billing.email, {
        name: fullname,
        codes: createdGiftCodes,
      });
    }

    resp
      .status(201)
      .send(JSON.stringify(createdGiftCodes.map((gc) => gc.code)));
  } catch (error) {
    console.error(error);
    resp.status(500);
  }
};

const wooProductCreate = (
  req: functions.https.Request,
  resp: Response
) => {
  if (!req.body || req.body === "") {
    resp.status(204).send("No content");
    return;
  }

  let requestObject: any = {};

  if (typeof req.body === "string") {
    requestObject = JSON.parse(req.body);
  } else if (typeof req.body === "object") {
    requestObject = req.body;
  } else {
    console.log("woo product created", req.body);
    resp.status(500).send("Invalid JSON object");
    return;
  }

  if (
    Object.keys(requestObject).length === 0 &&
    requestObject.constructor === Object
  ) {
    resp.status(204).send("No content");
    return;
  }

  if (requestObject.webhook_id) {
    resp.status(200).send("OK");
    return;
  }

  console.log("woo product create", JSON.stringify(requestObject));
  resp.status(201).send("Created");
};

const wooProductDelete = (
  req: functions.https.Request,
  resp: Response
) => {
  if (!req.body || req.body === "") {
    resp.status(204).send("No content");
    return;
  }

  let requestObject: any = {};

  if (typeof req.body === "string") {
    requestObject = JSON.parse(req.body);
  } else if (typeof req.body === "object") {
    requestObject = req.body;
  } else {
    console.log("woo product deleted", req.body);
    resp.status(500).send("Invalid JSON object");
    return;
  }

  if (
    Object.keys(requestObject).length === 0 &&
    requestObject.constructor === Object
  ) {
    resp.status(204).send("No content");
    return;
  }

  if (requestObject.webhook_id) {
    resp.status(200).send("OK");
    return;
  }

  console.log("woo product deleted", JSON.stringify(requestObject));
  resp.status(200).send("OK");
};

exports.wooOrder = onRequest({ region: settings.functions.region }, wooOrder);
exports.wooProductCreate = onRequest({ region: settings.functions.region }, wooProductCreate);
exports.wooProductDelete = onRequest({ region: settings.functions.region }, wooProductDelete);
