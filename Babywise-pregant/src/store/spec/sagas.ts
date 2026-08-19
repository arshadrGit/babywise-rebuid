import {call, put} from 'redux-saga/effects'
import {GET_AVAILABLE_SPECS} from './actions'
import {Action} from '../ActionInterface'
import {FAILED, SUCCESS} from '../../appConstants'
import FirebaseApi from '../../network/FirebaseApi'
import {Specialization} from '../../network/data/Specialization'

const firebaseApi: FirebaseApi = FirebaseApi.instance

export function* getAvailableSpecs() {
    try {
        const specs: Specialization[] = yield call(firebaseApi.getAvailableSpecializations)
        const action: Action = {
            type: `${GET_AVAILABLE_SPECS}${SUCCESS}`,
            response: specs
        }
        yield put(action)
    } catch (e) {
        const action: Action = {
            type: `${GET_AVAILABLE_SPECS}${FAILED}`,
            response: e.message
        }
        yield put(action)
    }
}
