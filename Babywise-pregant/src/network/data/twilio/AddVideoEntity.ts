import {Participant} from './Participant'
import {Track} from './Track'

export interface AddVideoEntity {
    participant: Participant,
    track: Track
}