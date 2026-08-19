import {ACTIONS_PACKAGE} from '../../appConstants'
import {Action} from '../ActionInterface'

export const ADD_USER_TO_QUEUE = `${ACTIONS_PACKAGE}.ADD_USER_TO_QUEUE`
export const REMOVE_USER_QUEUE = `${ACTIONS_PACKAGE}.REMOVE_USER_QUEUE`
export const GET_QUEUE = `${ACTIONS_PACKAGE}.GET_QUEUE`
export const SUBSCRIBE_ON_QUEUE = `${ACTIONS_PACKAGE}.SUBSCRIBE_ON_QUEUE`

export function addUserToQueue(userId: string): Action {
    return {
        type: ADD_USER_TO_QUEUE,
        payload: {
            userID: userId
        }
    }
}

export function removeUserFromQueue(userId: string) {
    return {
        type: REMOVE_USER_QUEUE,
        payload: {
            userID: userId
        }
    }
}

export function getQueue() {
    return {
        type: GET_QUEUE
    }
}
export function subscribeOnQueueChange() {
    return {
        type: SUBSCRIBE_ON_QUEUE
    }
}
