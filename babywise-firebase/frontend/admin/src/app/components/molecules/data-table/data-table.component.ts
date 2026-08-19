import { Component, Input } from '@angular/core';

@Component({
  selector: 'bby-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
})
export class DataTableComponent {
  displayedColumns: string[] = [];
  columnsToDisplay: string[] = this.displayedColumns.slice();
  dataSource = [];

  @Input() displayedRowHeaders: [] = [];
  @Input() displayedColumnHeaders: [] = [];
  @Input() public data: object[];
  @Input() public title: string = 'Tabel';

  constructor() {}

  ngAfterViewChecked(): void {
    this.displayedColumns = Object.keys(
      this.data.length > 0 ? this.data[0] : []
    );
    this.columnsToDisplay = this.displayedColumns.slice();
    this.dataSource = this.data;
  }

  headingUpperCase = (heading: string) => {
    return heading[0].toUpperCase() + heading.slice(1);
  };
}
