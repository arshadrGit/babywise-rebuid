import { Component, Input, OnInit } from '@angular/core';
import { ChartOptions, ChartType } from 'chart.js';
import { Label, SingleDataSet } from 'ng2-charts';

@Component({
  selector: 'bby-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
})
export class PieChartComponent implements OnInit {
  public pieChartOptions: ChartOptions = {
    responsive: true,
  };
  public pieChartLabels: Label[] = [];
  public pieChartData: SingleDataSet = [];
  public pieChartType: ChartType = 'pie';
  public pieChartLegend = true;
  public pieChartPlugins = [];
  public pieChartColors: [{ backgroundColor: string[] }] = [
    {
      backgroundColor: [],
    },
  ];
  private _data: { [key: string]: [] };
  @Input() public data: { [key: string]: [] };
  @Input() public title: string = 'Pie chart';

  constructor() {}

  ngOnInit() {}

  ngAfterViewChecked() {
    if (this.data != this._data) {
      this._data = this.data;
      this.pieChartLabels = Object.keys(this._data);
      this.pieChartData = Object.values(this._data).map((d) => d.length);
      if (
        this.pieChartColors[0].backgroundColor.length !=
        this.pieChartData.length
      ) {
        this.pieChartColors = [
          {
            backgroundColor: this.pieChartData.map(() => this.getRandomColor()),
          },
        ];
      }
    }
  }

  getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (var i = 0; i < 3; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };
}
