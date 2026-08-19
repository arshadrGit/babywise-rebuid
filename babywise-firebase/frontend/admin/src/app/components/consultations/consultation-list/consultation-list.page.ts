import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { IVideoConsultation } from 'src/app/interfaces/consultation/IVideoConsultation.interface';
import { VideoConsultationService } from 'src/app/services/consultations/video-consultation.service';
import { UserService } from 'src/app/services/user/user.service';

@Component({
  selector: 'app-consultation-list',
  templateUrl: './consultation-list.page.html',
  styleUrls: ['./consultation-list.page.scss'],
})
export class ConsultationListPage implements OnInit {
  public consultations: IVideoConsultation[] = [];
  public consultationMatrix = [];
  public columnHeaders = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24,
  ];
  public rowHeaders = [];
  public days = {};
  public hours = {};
  public unfinishedConsultations: IVideoConsultation[] = [];

  public midwifeByMonths = {};
  public monthsLabels = Array.apply(0, Array(12)).map(
    (_: any, i: string | number) => {
      return moment().month(i).format('MMMM');
    }
  );
  public years: {
    value: string;
    viewValue: string;
  }[] = [
    { value: 'all', viewValue: 'Alle' },
    { value: '2021', viewValue: '2021' },
    { value: '2020', viewValue: '2020' },
    { value: '2019', viewValue: '2019' },
  ];

  public selectedYearOption = 'all';

  constructor(
    private videoConsultationService: VideoConsultationService,
    private userService: UserService
  ) {}

  public ngOnInit() {
    this.videoConsultationService.videoConsultation$.subscribe((c) => {
      this.consultations = c.filter(
        (vc) =>
          vc.startTime &&
          vc.endTime &&
          moment(vc.endTime).minute() !== moment(vc.startTime).minute(),
      );
      this.unfinishedConsultations = c.filter(
        (vc) => vc.startTime && !vc.endTime,
      );
      this.days = this.groupBy(c, 'dddd');
      this.hours = this.groupBy(c, 'H');
      this.rowHeaders = ['hour', ...Object.keys(this.days)];
      this.midwifeByMonths = this.groupByMidwifeAndDateFormat(c, 'MMMM');
      this.consultationMatrix = this.columnHeaders.map((h) => {
        const obj = {};
        const hourPerDay = this.groupBy(this.hours[h] ?? [], 'dddd');
        this.rowHeaders.map((day) => {
          const consultationPerHour = (hourPerDay[day] ?? []).length;
          obj[day] = `${consultationPerHour} (${(
            (consultationPerHour / c.length) *
            100
          ).toFixed(2)}%)`;
        });
        obj['hour'] = h;
        return obj;
      });
    });
  }

  public filterBySelectOption = (data: IVideoConsultation[], value: string) => {
    return !isNaN(+value) ? this.filterByYear(data, Number(value)) : data;
  };

  public filterByYear = (data: IVideoConsultation[], year: number) => {
    return data.filter((vc) => moment(vc.endTime).year() === year);
  };

  public groupBy = (
    data: IVideoConsultation[],
    format: 'yyyy' | 'M' | 'MMMM' | 'ww' | 'dd' | 'dddd' | 'e' | 'H'
  ) => {
    const dataOutput = {};
    data.forEach((vc) => {
      dataOutput[moment(vc.endTime).format(format)] = [
        ...(dataOutput[moment(vc.endTime).format(format)] ?? []),
        vc,
      ];
    });

    return dataOutput;
  };

  public groupByMidwife = (data: IVideoConsultation[]) => {
    const dataOutput = {};
    const midWifes = this.userService.getAllUsersOrMidwifes(true);

    data
      .filter((vc) => midWifes.findIndex((mw) => mw.id === vc.midwifeId) > -1)
      .forEach((vc) => {
        const midWife = midWifes.find((mw) => mw.id === vc.midwifeId);
        const midWifeName = `${midWife.name} ${midWife.surname}`.trim();
        dataOutput[midWifeName] = [...(dataOutput[midWifeName] ?? []), vc];
      });

    return dataOutput;
  };

  public groupByMidwifeAndDateFormat = (
    data: IVideoConsultation[],
    format: 'yyyy' | 'M' | 'MMMM' | 'ww' | 'dd' | 'dddd' | 'e' | 'H'
  ) => {
    const dataOutput = {};
    const midwifeChats = this.groupByMidwife(data);

    Object.keys(midwifeChats).forEach((key) => {
      dataOutput[key] = this.groupBy(midwifeChats[key], format);
    });

    dataOutput['Total'] = this.groupBy(data, format);

    return dataOutput;
  };

  public yearChange = (value: string) => {
    this.midwifeByMonths = this.groupByMidwifeAndDateFormat(
      this.filterBySelectOption(this.consultations, value),
      'MMMM'
    );
  };
}
