import { ACTIONS_PACKAGE } from '../../appConstants';
import { Action } from '../ActionInterface';

export const GET_VIDEO_CATEGORIES = `${ACTIONS_PACKAGE}.GET_VIDEO_CATEGORIES`;
export const GET_VIDEOS = `${ACTIONS_PACKAGE}.GET_VIDEOS`;

export function getVideoCategories(): Action {
    return {
        type: GET_VIDEO_CATEGORIES,
        payload: {}
    };
}

export function getVideos(): Action {
    return {
        type: GET_VIDEOS,
        payload: {}
    };
}
