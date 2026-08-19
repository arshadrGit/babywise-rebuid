import {ACTIONS_PACKAGE} from '../../appConstants'
import {Action} from '../ActionInterface'

export const GET_AVAILABLE_SPECS = `${ACTIONS_PACKAGE}.GET_AVALIABLE_SPECS`
export const SELECT_SPEC = `${ACTIONS_PACKAGE}.SELECT_SPEC`

export function getAvailableSpecs(): Action {
    return {
        type: GET_AVAILABLE_SPECS
    }
}

export function selectSpec(specId: string): Action {
    return {
        type: SELECT_SPEC,
        payload: specId
    }
}
