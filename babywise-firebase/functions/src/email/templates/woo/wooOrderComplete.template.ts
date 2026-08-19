import { IGiftCode } from "../../../giftcode/giftcode";

const translateUnit = (
  unitAmount: { amount: number; unit: moment.DurationInputArg2 } | undefined
) => {
  if (!unitAmount?.unit) return "";
  switch (unitAmount.unit) {
    case "month":
    case "months":
      return unitAmount.amount > 1
        ? `${unitAmount.amount} m&aring;neder`
        : `${unitAmount.amount} m&aring;ned`;
    case "weeks":
    case "week":
      return unitAmount.amount > 1
        ? `${unitAmount.amount} uger`
        : `${unitAmount.amount} uge`;
    case "day":
    case "days":
      return unitAmount.amount > 1
        ? `${unitAmount.amount} dage`
        : `${unitAmount.amount} dag`;
    default:
      return ``;
  }
};

const splitGiftcode = (code: string) => {
  let splitCode = code;
  let splitEveryN = 0;

  if (code.length % 4 === 0) splitEveryN = 4;
  if (code.length % 3 === 0) splitEveryN = 3;
  if (splitEveryN > 0)
    splitCode = [...code]
      .map((d, i) => (i % splitEveryN === 0 ? " " + d : d))
      .join("")
      .trim();

  return splitCode;
};

const giftCodesToHTML = (codes: IGiftCode[]) => {
  return codes
    .map(
      (c) => `  
      <table
      role="presentation"
      cellpadding="0"
      cellspacing="0"
      width="430px"
      height="270px"
      style="background-color: #1d1d1d; display: inline-block;">
    <tr>
        <td width="430px" style="padding: 10px 25px; color: #F3F3F3; text-align: center;">
            <h2 style="text-transform: uppercase;">Gavekort - ${translateUnit(
              c.tokenExpiration
            )}</h3>
            <p>Din aktiveringskode</p>
            <p style="background-color: #F3F3F3; font-size: 1.5em; color: #6D6D6D; text-transform: uppercase; padding: 0.25em;">
            ${splitGiftcode(c.code)}
            </p>
            <i style="font-size: 0.5em;">Gyldig ${translateUnit(
              c.codeExpiration
            )} efter k&oslash;bsdato</i></td>       
      </tr>
      </table>
  `
    )
    .join("<br/> ");
};

// const nameToHTML = (name: string) => {
//   return name ? `<p>K&oslash;re ${name}</p><br>` : "";
// };

const getWooOrderComplete = (name: string, codes: IGiftCode[]) => {
  return `
  <table
  role="presentation"
  cellpadding="0"
  cellspacing="0"
  width="100%">
<tr>
  <td>&nbsp;</td>
  <td style="text-transform: uppercase; text-align: center;">
      <h1>Tillykke med dit <br/><strong style="font-size: 2.5em;">gavekort</strong></h1>
  </td>
  <td>&nbsp;</td>
</tr>
<tr>
  <td>&nbsp;</td>
  <td style="text-align: center;">
  ${giftCodesToHTML(codes)}
  </td>
  <td>&nbsp;</td>
</tr>
<tr>
  <td>&nbsp;</td>
  <td style="text-align: center;">
    <table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    style="display: inline-block;">
        <tr>
            <td>
                <h3>S&aring;dan aktiveres BabyWise-gavekortet</h3>
                <ol style="text-align: left;">
                    <li>Download BabyWise p&aring; Appstore el. Google Play</li>
                    <li>&aring;ben BabyWise og tryk "F&aring; adgang nu"</li>
                    <li>Udfyld e-mail og adgangskode</li>
                    <li>Tryk p&aring; "Jeg har en aktiveringskode"</li>
                    <li>Indtast aktiveringskoden og tryk "Aktiver gavekort"</li>
                    <li>Nu er du klar til at gøre brug af BabyWise</li>
                </ol>
            </td>
        </tr>
    </table>
  </td>
  <td>&nbsp;</td>
</tr>
</table>
`;
};

export default getWooOrderComplete;
