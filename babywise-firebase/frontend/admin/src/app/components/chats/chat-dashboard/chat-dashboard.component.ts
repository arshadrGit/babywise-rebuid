import { Component, OnInit } from '@angular/core';
import * as moment from 'moment';
import { IChatMessage } from 'src/app/interfaces/chat/IChatMessage';
import { ChatService } from 'src/app/services/chat/chat.service';
import { UserService } from 'src/app/services/user/user.service';

@Component({
  selector: 'bby-chat-dashboard',
  templateUrl: './chat-dashboard.component.html',
  styleUrls: ['./chat-dashboard.component.scss'],
})
export class ChatDashboardComponent implements OnInit {
  public chatMessages: IChatMessage[] = [];
  public chatMatrix = [];
  public columnHeaders = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24,
  ];
  public rowHeaders = [];
  public days = {};
  public hours = {};
  public midwifeByMonths = {};
  public monthsLabels = Array.apply(0, Array(12)).map((_, i): string => {
    return moment().month(i).format('MMMM');
  });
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
    private chatService: ChatService,
    private userService: UserService,
  ) {}

  public ngOnInit(): void {
    this.chatService.chatMessages$.subscribe((cm) => {
      this.chatMessages = cm;
      this.days = this.groupBy(cm, 'dddd');
      this.hours = this.groupBy(cm, 'H');
      this.midwifeByMonths = this.groupByMidwifeAndDateFormat(cm, 'MMMM');
      this.rowHeaders = ['hour', ...Object.keys(this.days)];
      this.chatMatrix = this.columnHeaders.map((h) => {
        const obj = {};
        const hourPerDay = this.groupBy(this.hours[h] ?? [], 'dddd');
        this.rowHeaders.map((day) => {
          const consultationPerHour = (hourPerDay[day] ?? []).length;
          obj[day] = `${consultationPerHour} (${(
            (consultationPerHour / cm.length) *
            100
          ).toFixed(2)}%)`;
        });
        obj['hour'] = h;
        return obj;
      });
    });
  }

  public filterBySelectOption = (data: IChatMessage[], value: string) => {
    return !isNaN(+value) ? this.filterByYear(data, Number(value)) : data;
  }

  public filterByYear = (data: IChatMessage[], year: number) => {
    return data.filter((c) => moment(c.ct).year() === year);
  }

  public groupBy = (
    data: IChatMessage[],
    format: 'yyyy' | 'M' | 'MMMM' | 'ww' | 'dd' | 'dddd' | 'e' | 'H'
  ) => {
    const dataOutput = {};
    data.forEach((chat) => {
      dataOutput[moment(chat.ct).format(format)] = [
        ...(dataOutput[moment(chat.ct).format(format)] ?? []),
        chat,
      ];
    });

    return dataOutput;
  }

  public groupByMidwife = (data: IChatMessage[]) => {
    const dataOutput = {};
    const midWifes = this.userService.getAllUsersOrMidwifes(true);

    data
      .filter((chat) => midWifes.findIndex((mw) => mw.id === chat.sid) > -1)
      .forEach((chat) => {
        const midWife = midWifes.find((mw) => mw.id === chat.sid);
        const midWifeName = `${midWife.name} ${midWife.surname}`.trim();
        dataOutput[midWifeName] = [...(dataOutput[midWifeName] ?? []), chat];
      });

    return dataOutput;
  }

  public groupByMidwifeAndDateFormat = (
    data: IChatMessage[],
    format: 'yyyy' | 'M' | 'MMMM' | 'ww' | 'dd' | 'dddd' | 'e' | 'H'
  ) => {
    const dataOutput = {};
    const midwifeChats = this.groupByMidwife(data);

    Object.keys(midwifeChats).forEach((key) => {
      dataOutput[key] = this.groupBy(midwifeChats[key], format);
    });

    const midWifes = this.userService.getAllUsersOrMidwifes(true);
    const totalMidwifeData = data.filter(
      (chat) => midWifes.findIndex((mw) => mw.id === chat.sid) > -1,
    );
    dataOutput['Total'] = this.groupBy(totalMidwifeData, format);

    return dataOutput;
  };

  public yearChange = (value: string) => {
    this.midwifeByMonths = this.groupByMidwifeAndDateFormat(
      this.filterBySelectOption(this.chatMessages, value),
      'MMMM',
    );
  };
}
