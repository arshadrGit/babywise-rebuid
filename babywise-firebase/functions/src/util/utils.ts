const arrayHasNanValue = (arr: Array<any>) => {
  for (const value of arr) {
    // tslint:disable-next-line:no-use-before-declare
    if (checkForInvalidData(value)) {
      console.log(
        "invalid array value",
        `${JSON.stringify(value)} is invalid in ${JSON.stringify(arr)}`
      );
      return true;
    }
  }
  return false;
};

const objectHasNanValue = (obj: object) => {
  if (Array.isArray(obj)) {
    return arrayHasNanValue(obj);
  }
  for (const [key, value] of Object.entries(obj)) {
    // tslint:disable-next-line:no-use-before-declare
    if (checkForInvalidData(value)) {
      console.log(
        "invalid object key value",
        `${key}: ${JSON.stringify(value)}`
      );
      return true;
    }
  }
  return false;
};

export function userFacingMessage(error: any) {
  return error.type
    ? error.message
    : "An error occurred, developers have been alerted";
}

export const checkForInvalidData = (data: any) => {
  return (
    typeof data === "undefined" ||
    data === null ||
    (typeof data === "object" && objectHasNanValue(data)) ||
    (typeof data === "number" && isNaN(data)) ||
    typeof data === "function"
  );
};
