import { call, put } from 'redux-saga/effects';
import { GET_AVALIABLE_MIDWIFES } from './actions';
import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
import { UserInterface } from '../../network/data/UserInterface';

const firebaseApi: FirebaseApi = FirebaseApi.instance;

export function* getAvailableMidwives(action: Action) {
    let specId = action.payload.currentSpecId;
    try {
        const midwifes: UserInterface[] = yield call(
            firebaseApi.getAvailableMidwives,
            specId
        );
        const action: Action = {
            type: `${GET_AVALIABLE_MIDWIFES}${SUCCESS}`,
            response: midwifes
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_AVALIABLE_MIDWIFES}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
