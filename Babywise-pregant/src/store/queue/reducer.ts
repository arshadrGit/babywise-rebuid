import {Action} from '../ActionInterface'
import {ADD_USER_TO_QUEUE,
    REMOVE_USER_QUEUE,
    GET_QUEUE} from './actions'
import {FAILED, SUCCESS} from '../../appConstants'

export interface QueueStore {
    readonly queue: any[],
    readonly loading: boolean,
    readonly error?: string
}

const initState: QueueStore = {
    queue: [],
    loading: false,
    error: null
}

const  queueStore = (state: QueueStore = initState, action: Action): QueueStore => {
    let newState: QueueStore = null
    switch (action.type) {
        case ADD_USER_TO_QUEUE:
            newState = {
                ...state,
                loading: true
            }
            break
        case `${ADD_USER_TO_QUEUE}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                error: ''
            }
            break
        case `${ADD_USER_TO_QUEUE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            }
            break
        case REMOVE_USER_QUEUE:
            newState = {
                ...state,
                loading: true
            }
            break
        case `${REMOVE_USER_QUEUE}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                error: ''
            }
            break
        case `${REMOVE_USER_QUEUE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            }
            break
        case GET_QUEUE:
            newState = {
                ...state,
                loading: true,
            }
            break
        case `${GET_QUEUE}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                queue: action.response,
                error: ''
            }
            break
        case `${GET_QUEUE}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            }
            break
    }
    return newState || state
}

export default queueStore