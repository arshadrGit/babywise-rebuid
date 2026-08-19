import { Action } from '../ActionInterface';
import { GET_VIDEO_CATEGORIES, GET_VIDEOS } from './actions';
import { FAILED, SUCCESS } from '../../appConstants';
import { LibraryVideo, VideoCategory } from '../../network/data/LibraryVideo';

export interface LibraryStore {
    readonly loading: boolean;
    readonly error?: string | null;
    readonly componentId: string;
    readonly videos: LibraryVideo[];
    readonly videoCategories: { [key: string]: VideoCategory };
}

const initState: LibraryStore = {
    loading: false,
    componentId: '',
    error: null,
    videos: [],
    videoCategories: {}
};

const libraryStore = (
    state: LibraryStore = initState,
    action: Action
): LibraryStore => {
    let newState: LibraryStore = state;
    switch (action.type) {
        case GET_VIDEO_CATEGORIES:
            newState = {
                ...state,
                loading: true
            };
            break;
        case `${GET_VIDEO_CATEGORIES}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                videoCategories: action.response,
                error: ''
            };
            break;
        case `${GET_VIDEO_CATEGORIES}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
        case GET_VIDEOS:
            newState = {
                ...state,
                loading: true
            };
            break;
        case `${GET_VIDEOS}${SUCCESS}`:
            newState = {
                ...state,
                loading: false,
                videos: action.response,
                error: ''
            };
            break;
        case `${GET_VIDEOS}${FAILED}`:
            newState = {
                ...state,
                loading: false,
                error: action.response
            };
            break;
    }
    return newState;
};

export default libraryStore;
