import { Component, Input, OnInit } from '@angular/core';
import { ChartDataSets, ChartOptions, ChartType } from 'chart.js';
import { Label } from 'ng2-charts';

@Component({
  selector: 'bby-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss'],
})
export class BarChartComponent implements OnInit {
  public barChartOptions: ChartOptions = {
    responsive: true,
  };
  public barChartLabels: Label[] = [];
  public barChartType: ChartType = 'bar';
  public barChartLegend = true;
  public barChartPlugins = [];
  public barChartData: ChartDataSets[] = [];

  private _data: { [key: string]: [] };
  @Input() public data: { [key: string]: [] };
  @Input() public title: string = 'Bar chart';
  @Input() public label: string = 'Consultation';

  constructor() {}

  ngOnInit() {}

  ngAfterViewChecked() {
    if (this.data != this._data) {
      this._data = this.data;
      this.barChartLabels = Object.keys(this._data);
      this.barChartData = [
        {
          data: Object.values(this._data).map((d) => d.length),
          label: this.label ?? "Consultation"
        },
      ];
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
