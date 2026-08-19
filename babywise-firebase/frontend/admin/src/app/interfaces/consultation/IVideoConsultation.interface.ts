export interface IVideoConsultation {
    id?: string;
    endTime: string;
    isFinished: boolean;
    midwifeEmail: string;
    midwifeId: string;
    midwifeName: string;
    midwifeUtcOffset: number;
    patientName: string;
    pregnantEmail: string;
    pregnantId: string;
    pregnantUtcOffset: number;
    startTime: string;
    started: boolean;
}
