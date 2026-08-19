import {ACTIONS_PACKAGE} from '../../appConstants'
import {Action} from '../ActionInterface'

export const GET_AVAILABLE_CONSULTATION_FORM = `${ACTIONS_PACKAGE}.GET_AVALIABLE_CONSULTATION_FORM`;
export const SELECT_CONSULTATION_FORM = `${ACTIONS_PACKAGE}.SELECT_CONSULTATION_FORM`;

export function getAvailableConsult(): Action {
    return {
        type: GET_AVAILABLE_CONSULTATION_FORM,
    };
}

export function selectConsult(consultId: string): Action {
    return {
        type: SELECT_CONSULTATION_FORM,
        payload: consultId,
    };
}
