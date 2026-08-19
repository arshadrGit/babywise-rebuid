import React, {ReactElement} from 'react'
import {Navigation, Options} from 'react-native-navigation'
import {Text, View} from 'react-native'
import i18n from '../../assets/localization/i18n'
import {RedButton} from '../../components/buttons/RedButton'
import styles from './styles'
import {END_MIDWIFE_CALL_SCREEN} from '../registerScreens'
import {getDefaultOptions} from '../../utils/NavigationUtils'
// @ts-ignore
import CardView from 'react-native-cardview'
import {ConsultationInterface} from '../../network/data/ConsultationInterface'
import moment from 'moment'

export type AllProps = Props

interface Props {
    componentId?: string
    consultation?: ConsultationInterface
}

interface State {
}

const initialState: State = {}
const defaultProps: Props = {}

class EndMidwifeCallScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState
    static defaultProps: Props = defaultProps

    static startEndMidwifeCallScreen(consultation: ConsultationInterface) {
        Navigation.showModal({
            component: {
                name: END_MIDWIFE_CALL_SCREEN,
                passProps: {
                    consultation: consultation
                }
            }
        }).catch()
    }

    static options(): Options {
        return getDefaultOptions(' ')
    }

    render(): ReactElement<any> {
        const {consultation} = this.props
        

        const startTimeUTC = moment.utc(consultation.startTime);
        const startTime  = startTimeUTC.local()
        const endTimeUTC = moment.utc(consultation.endTime);
        const endTime  = endTimeUTC.local()


        const dateStr = startTime.format( 'DD/MM/YYYY')
        const startTimeStr = startTime.format('HH:mm')
        const endTimeStr = endTime.format( 'HH:mm')
        return (
            <View style={styles.containerNotCentered}>
                <View>
                    <Text style={styles.titleEmpty}>
                        {i18n.t('Thank you for the consultation')}
                    </Text>

                    <CardView key={'card'}
                              cardElevation={1}
                              cardMaxElevation={2}
                              cornerRadius={4}
                              style={styles.cardView}>
                        <View style={styles.cardViewContainer}>
                            <Text style={styles.receiptTitle}>
                                {i18n.t('Consultation receipt')}
                            </Text>
                            <Text style={styles.consultationDateTitle}>
                                {dateStr}
                            </Text>

                            <View style={styles.horizontalDataContainer}>
                                <View style={styles.largeRow}>
                                    <Text style={styles.dataTitle}>
                                        {i18n.t('Patient')}
                                    </Text>
                                    <Text style={styles.dataText}>
                                        {consultation.patientName}
                                    </Text>
                                </View>
                                <View style={styles.row}>
                                    <Text style={styles.dataTitle}>
                                        {i18n.t('Started')}
                                    </Text>
                                    <Text style={styles.dataText}>
                                        {startTimeStr}
                                    </Text>
                                </View>
                                <View style={styles.row}>
                                    <Text style={styles.dataTitle}>
                                        {i18n.t('Finished')}
                                    </Text>
                                    <Text style={styles.dataText}>
                                        {endTimeStr}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </CardView>
                    <RedButton
                        title={i18n.t('Finish consultation')}
                        onPress={this.handleFinishPress}
                    />
                </View>

            </View>
        )
    }

    handleFinishPress = (): void => {
        Navigation.dismissModal(this.props.componentId).catch()
    }
}

export default EndMidwifeCallScreen