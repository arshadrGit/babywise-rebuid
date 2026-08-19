import {Action} from '../ActionInterface'
import {GET_AVAILABLE_SPECS, SELECT_SPEC} from './actions'
import {FAILED, SUCCESS} from '../../appConstants'
import {Specialization} from '../../network/data/Specialization'

export interface SpecStore {
    readonly specs: Specialization[],
    readonly currentSpecId: string,
    readonly loading: boolean,
    readonly error?: string
}

const initState: SpecStore = {
    specs: [],
    currentSpecId: null,
    loading: false,
    error: null
}

const specStore = (state: SpecStore = initState, action: Action): SpecStore => {
    let newState: SpecStore = null
    switch (action.type) {
        case GET_AVAILABLE_SPECS:
            newState = {
                ...state,
                loading: true
            }
            break
        case `${GET_AVAILABLE_SPECS}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                specs: action.response,
                error: ''
            }
            break
        case `${GET_AVAILABLE_SPECS}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            }
            break
        case `${SELECT_SPEC}`:
            newState = {
                ...state,
                currentSpecId: action.payload
            }
    }
    return newState || state
}

export default specStore