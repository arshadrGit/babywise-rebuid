import {call, put} from 'redux-saga/effects'
import {GET_AVAILABLE_CONSULTATION_FORM} from './actions'
import {Action} from '../ActionInterface'
import {FAILED, SUCCESS} from '../../appConstants'
import FirebaseApi from '../../network/FirebaseApi'
import {ConsultationForm} from '../../network/data/ConsultationForm';

const firebaseApi: FirebaseApi = FirebaseApi.instance

export function* getAvailableConsult() {
    try {
        const consults: ConsultationForm[] = yield call(
            firebaseApi.getAvailableConsultationForm,
        );
        const action: Action = {
            type: `${GET_AVAILABLE_CONSULTATION_FORM}${SUCCESS}`,
            response: consults,
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_AVAILABLE_CONSULTATION_FORM}${FAILED}`,
            response: e.message,
        };
        yield put(action);
    }
}
