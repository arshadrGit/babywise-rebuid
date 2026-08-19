
import FirebaseApi from './FirebaseApi'
import IncomingCallScreen from '../screens/incoming_call_screen/IncomingCallScreen'

export function startCallListener() {
    setTimeout(() => {
        FirebaseApi.instance.stetIncomingCallListener((snapshot) => {
            const call = snapshot.val()
            // @ts-ignore
            call && IncomingCallScreen.showIncomingCallScreen(call.userId, call.callRoom, call.consultationId)
        })
    }, 3000)

}