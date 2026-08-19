import { ACTIONS_PACKAGE } from '../../appConstants';
import { Action } from '../ActionInterface';

export const GET_AVALIABLE_MIDWIFES = `${ACTIONS_PACKAGE}.GET_AVALIABLE_MIDWIFES`;

export function getAvailableMidwifes(
    currentSpecId: string = '',
    componentId: string = ''
): Action {
    return {
        type: GET_AVALIABLE_MIDWIFES,
        payload: { currentSpecId, componentId }
    };
}
