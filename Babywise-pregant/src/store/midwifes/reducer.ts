import { Action } from '../ActionInterface';
import { GET_AVALIABLE_MIDWIFES } from './actions';
import { FAILED, SUCCESS } from '../../appConstants';
import { UserInterface } from '../../network/data/UserInterface';

export interface AvailableMidwifesStore {
    readonly midwifes: UserInterface[];
    readonly loading: boolean;
    readonly error?: string | null;
    readonly componentId: string;
}

const initState: AvailableMidwifesStore = {
    midwifes: [],
    loading: false,
    componentId: '',
    error: null
};

const availableMidwifeStore = (
    state: AvailableMidwifesStore = initState,
    action: Action
): AvailableMidwifesStore => {
    let newState: AvailableMidwifesStore = null;
    switch (action.type) {
        case GET_AVALIABLE_MIDWIFES:
            newState = {
                ...state,
                loading: true,
                componentId: action.payload.componentId
            };
            break;
        case `${GET_AVALIABLE_MIDWIFES}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                midwifes: action.response,
                error: ''
            };
            break;
        case `${GET_AVALIABLE_MIDWIFES}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
    }
    // alert(JSON.stringify(newState))
    return newState || state;
};

export default availableMidwifeStore;
