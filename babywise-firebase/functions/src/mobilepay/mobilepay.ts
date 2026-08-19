import { onRequest } from "firebase-functions/v2/https";
import { Request, Response } from "express";
import * as settings from "../settings.json";

const MobilePayRedirect = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log("Mobilepay subscription Nofication", JSON.stringify(req.body));
        res.status(200).send("OK");
    } catch (error) {
        // error
        console.error(error);
        res.status(500).send(error);
    }
}

export const mpRedirect = onRequest(
    { region: settings.functions.region },
    MobilePayRedirect
);