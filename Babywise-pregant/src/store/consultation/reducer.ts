import {Action} from '../ActionInterface'
import {GET_AVAILABLE_CONSULTATION_FORM, SELECT_CONSULTATION_FORM} from './actions'
import {FAILED, SUCCESS} from '../../appConstants'
import {ConsultationForm} from '../../network/data/ConsultationForm';

export interface ConsultStore {
  readonly consults: ConsultationForm[];
  readonly currentSpecId: string;
  readonly loading: boolean;
  readonly error?: string;
}

const initState: ConsultStore = {
    consults: [],
    currentConsultId: null,
    loading: false,
    error: null,
};

const ConsultStore = (state: ConsultStore = initState, action: Action): ConsultStore => {
    let newState: ConsultStore = null
    switch (action.type) {
      case GET_AVAILABLE_CONSULTATION_FORM:
        newState = {
            ...state,
            loading: true,
        };
        break;
      case `${GET_AVAILABLE_CONSULTATION_FORM}${SUCCESS}`:
        newState = {
            ...state,
            loading: false,
            consults: action.response,
            error: '',
        };
        break;
      case `${GET_AVAILABLE_CONSULTATION_FORM}${FAILED}`:
        newState = {
            ...state,
            loading: false,
            error: action.response,
        };
        break;
      case `${SELECT_CONSULTATION_FORM}`:
        newState = {
            ...state,
            currentConsultId: action.payload,
        };
    }
    return newState || state
}

export default ConsultStore