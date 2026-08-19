import * as moment from "moment";

export const TIME_FORMAT = "DD.MM.YYYY, HH:mm:ss";
export const DEFAULT_UTC_OFFSET = 120; // DANISH OFFSET

// COMMON METHODS
export const getLocalTime = (endTime: string, midwifeUtcOffset: number) => {
  return moment(endTime)
    .utcOffset(midwifeUtcOffset || DEFAULT_UTC_OFFSET);
};

export const now = () => {
    return moment()
    .utcOffset(DEFAULT_UTC_OFFSET);
}

export const compareDate = (date1: Date | string, date2: Date | string, format: string) => {
    return moment(date1, format).isBefore(date2);
}

export const isDateInPast = (date: Date | string) => {
    return moment().isAfter(date);
}