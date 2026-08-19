import { Component, Input, ViewChild } from '@angular/core';
import { ChartDataSets, ChartType } from 'chart.js';
import { BaseChartDirective, Label } from 'ng2-charts';

@Component({
  selector: 'bby-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.scss'],
})
export class LineChartComponent {
  private _data: { [key: string]: [] };
  @Input() public data: { [key: string]: [] };
  @Input() public title: string = 'Line chart';
  @Input() public labels: Label[] = [];

  public lineChartData: ChartDataSets[] = [];
  public lineChartLabels: Label[] = this.labels;
  public lineChartLegend = true;
  public lineChartType: ChartType = 'line';

  @ViewChild(BaseChartDirective, { static: true }) chart: BaseChartDirective;

  constructor() {}

  ngAfterViewChecked() {
    if (this.labels !== this.lineChartLabels) {
      this.lineChartLabels = this.labels;
    }
    if (this.data !== this._data) {
      this._data = this.data;
      this.lineChartData = [];

      Object.keys(this._data).forEach((k) => {
        const data = this.lineChartLabels.map((m) => {
          const item = this._data[k][m.toString()];
          return typeof item === 'number'
            ? item // use directly if it is a number
            : Array.isArray(item)
            ? item.length // use length if is array
            : 0;
        });        
        this.lineChartData.push({ data: data, label: k });
      });

      this.chart.update();
    }
  }
}
