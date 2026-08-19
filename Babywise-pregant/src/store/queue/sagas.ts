import {call, fork, put, select, take} from 'redux-saga/effects'
import {eventChannel} from 'redux-saga'
import {
    ADD_USER_TO_QUEUE,
    REMOVE_USER_QUEUE,
    GET_QUEUE,
} from './actions'
import {Action} from '../ActionInterface'
import {FAILED, SUCCESS} from '../../appConstants'
import * as actions from './actions'
import FirebaseApi from '../../network/FirebaseApi'
import firebase from '@react-native-firebase/app';
import {AppState} from '../rootReducer'

const firebaseApi: FirebaseApi = FirebaseApi.instance

export const getSpecStore = (state: AppState) => state.specStore


export function* getQueue() {
    try {
        const queue: any[] = yield call(firebaseApi.getQueue)
        const action: Action = {
            type: `${GET_QUEUE}${SUCCESS}`,
            response: queue
        }
        yield put(action)
    } catch (e) {
        const action: Action = {
            type: `${GET_QUEUE}${FAILED}`,
            response: e.message
        }
        yield put(action)
    }
}

export function* addUserToQueue(action: Action) {
    let {currentSpecId} = yield select(getSpecStore)
    let {userID} = action.payload
    try {
        yield call(firebaseApi.addUserToQueue, userID, currentSpecId)
        const action: Action = {
            type: `${ADD_USER_TO_QUEUE}${SUCCESS}`
        }
        yield put(action)
    } catch (e) {
        const action: Action = {
            type: `${ADD_USER_TO_QUEUE}${FAILED}`,
            response: e.message
        }
        yield put(action)
    }
}

export function* removeUserFromQueue(action: Action) {
    let {userID} = action.payload
    try {
        yield call(() => firebaseApi.removeUserFromQueue(userID))
        const action: Action = {
            type: `${REMOVE_USER_QUEUE}${SUCCESS}`
        }
        yield put(action)
    } catch (e) {
        const action: Action = {
            type: `${REMOVE_USER_QUEUE}${FAILED}`,
            response: e.message
        }
        yield put(action)
    }
}

export function* subscribeOnQueue() {
    yield fork(startListener)
}

export function* startListener() {
    // @ts-ignore
    const channel = new eventChannel(emiter => {
        const listenerAdd: any = firebase.database().ref(`/queue`).on('child_added', () => {
            emiter({})
        })
        const listenerRemove: any = firebase.database().ref(`/queue`).on('child_removed', () => {
            emiter({})
        })

        return () => {
            listenerAdd.off()
            listenerRemove.off()
        }
    })

    while (true) {
        yield take(channel)
        yield put(actions.getQueue())
    }
}
