export interface ConsultationInterface {
    endTime: string;
    isFinished: boolean;
    midwifeId: string;
    pregnantId: string;
    startTime: string;
    patientName: string;
}

export const emptyConsultation = {
    endTime: '',
    isFinished: false,
    midwifeId: '',
    pregnantId: '',
    startTime: '',
    patientName: ''
};
