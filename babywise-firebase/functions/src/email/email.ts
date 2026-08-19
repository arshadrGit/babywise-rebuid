import * as nodemailer from "nodemailer";
import { IGiftCode } from "..";
import getMidwifeMail from "./templates/getMidwifeMail";
import getPregnantMail from "./templates/getPregnantMail";
import mailTemplateHTMLBody from "./templates/templateWrapper";
import getWooOrderComplete from "./templates/woo/wooOrderComplete.template";

const senderEmail = "kvittering@babywise.dk"; //"info@babywise.dk",
const from = `Babywise <${senderEmail}>`;

const mailTransport = nodemailer.createTransport({
  host: "send.one.com",
  port: 587,
  secure: false,
  auth: {
    user: senderEmail,
    pass: "HxFHTRRT84ad8RN",
  },
  debug: true,
});

const constructTo = (name: string, email: string) => {
  return name ? `${name} <${email}>` : email;
};

export async function sendMidwifeEMail(
  emailToSend: string,
  startTime: string,
  endTime: string,
  patientName: string,
  midwifeName: string = "midwife"
) {
  const mailOptions: any = {
    from: from,
    to: constructTo(patientName, emailToSend),
  };

  mailOptions.subject = `Kvittering for konsultation den ${startTime}`;
  mailOptions.html = getMidwifeMail(
    midwifeName,
    patientName,
    startTime,
    endTime
  );
  return mailTransport.sendMail(mailOptions);
}

export async function sendPregnantEMail(
  emailToSend: string,
  startTime: string,
  endTime: string,
  patientName: string,
  midwifeName: string = "midwife"
) {
  const mailOptions: any = {
    from: from,
    to: constructTo(patientName, emailToSend),
  };

  mailOptions.subject = `Kvittering for konsultation den ${startTime}`;
  mailOptions.html = getPregnantMail(patientName, midwifeName, startTime);
  return mailTransport.sendMail(mailOptions);
}

export async function sendGiftCodeMail(
  emailToSend: string,
  data: { name: string; codes: IGiftCode[] }
) {
  const mailOptions: any = {
    from: senderEmail,
    to: constructTo(data.name, emailToSend),
  };

  const innerHTML = getWooOrderComplete(data.name, data.codes);
  const fullHTML = mailTemplateHTMLBody(innerHTML);

  mailOptions.subject = `Babywise - gavekort kode`;
  mailOptions.html = fullHTML;

  return mailTransport.sendMail(mailOptions);
}
