import RNLanguages from 'react-native-languages';
import { Alert, Dimensions, PermissionsAndroid, Platform } from 'react-native';
import moment from 'moment';
const { height, width } = Dimensions.get('window');

export function getRndInteger(min: number, max: number) {
    return Math.floor(Math.random() * (max - min)) + min
}

export function getId() {
    return '_' + Math.random().toString(36).substr(2, 9)
}

export const isIphone = Platform.OS === 'ios'

export function parseCartNum(num: string): string {
    let finalNumber: string = ''
    let matchedCard = num
        .replace(/\s+/g, '')
        .match(/(\d{0,4})(\d{0,4})(\d{0,4})(\d{0,4})/)

    if (matchedCard[1])
        finalNumber = finalNumber.concat(matchedCard[1])
    if (matchedCard[2])
        finalNumber = finalNumber.concat(' ' + matchedCard[2])
    if (matchedCard[3])
        finalNumber = finalNumber.concat(' ' + matchedCard[3])
    if (matchedCard[4])
        finalNumber = finalNumber.concat(' ' + matchedCard[4])
    return finalNumber
}

export const timeToString = (millis: number) => {
    const minutes = Math.trunc(millis / 1000 / 60)
    const seconds = Math.trunc((millis - (minutes * 60 * 1000)) / 1000)

    const minutesStr = minutes < 10 ? '0' + minutes : minutes
    const secondsStr = seconds < 10 ? '0' + seconds : seconds
    return `${minutesStr} : ${secondsStr}`
}

export function timeout(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

export function isDanishNow() {
    return RNLanguages.language.indexOf('da') !== -1
}

export function arrayDiff(a: any[], b: any[]) {
    return [
        ...a.filter(x => !b.includes(x)),
        ...b.filter(x => !a.includes(x))
    ]
}

export function isIphoneX() {
    return (
        Platform.OS === 'ios' &&
        (height >= 812 || width >= 812)
    );
};

export const timeDiff = msgTime => {
    const RESET_DATE = moment('2023-10-31', 'YYYY-MM-DD'); // Timestamp of 31-oct-2023
    const msgMoment = moment(msgTime);
    const diff = RESET_DATE.diff(msgMoment, 'minutes');
    console.log('msg difference ', diff);
    return diff <= 0;
    // return diff <= 12 * 60; // Will check for 12 hours
};