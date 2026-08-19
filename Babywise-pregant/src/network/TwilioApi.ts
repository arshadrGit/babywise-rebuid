import axios from 'axios'
import {getId} from '../utils/Utils'

class TwilioApi {
    getToken = (): Promise<void> => {
        return axios.get(`https://yellow-crocodile-6305.twil.io/video-token?identity=${getId()}`)
            .then(() => {})
    }
}

export default TwilioApi