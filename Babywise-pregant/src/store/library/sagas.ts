import { call, put } from 'redux-saga/effects';
import { GET_VIDEOS, GET_VIDEO_CATEGORIES } from './actions';
import { Action } from '../ActionInterface';
import { FAILED, SUCCESS } from '../../appConstants';
import FirebaseApi from '../../network/FirebaseApi';
import { LibraryVideo, VideoCategory } from '../../network/data/LibraryVideo';

const firebaseApi: FirebaseApi = FirebaseApi.instance;

export function* getVideoCategories() {
    try {
        const categories: VideoCategory[] = yield call(
            firebaseApi.getVideoCategories
        );
        const action: Action = {
            type: `${GET_VIDEO_CATEGORIES}${SUCCESS}`,
            response: categories
        };
        yield put(action);
    } catch (e) {
        const action: Action = {
            type: `${GET_VIDEO_CATEGORIES}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}

export function* getVideos() {
    try {
        console.log("Call LibraryVideo");
        const videos: LibraryVideo[] = yield call(firebaseApi.getVideos);
        const action: Action = {
            type: `${GET_VIDEOS}${SUCCESS}`,
            response: videos
        };
        yield put(action);
    } catch (e) {
        console.log(e);
        const action: Action = {
            type: `${GET_VIDEOS}${FAILED}`,
            response: e.message
        };
        yield put(action);
    }
}
