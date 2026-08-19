import { SelectionModel } from '@angular/cdk/collections';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import * as moment from 'moment';
import { IVideoConsultation } from 'src/app/interfaces/consultation/IVideoConsultation.interface';
import { VideoConsultationService } from 'src/app/services/consultations/video-consultation.service';

@Component({
  selector: 'video-consultation-list',
  styleUrls: ['./video-consultation-list.component.scss'],
  templateUrl: './video-consultation-list.component.html',
})
export class VideoConsultationListComponent implements OnInit {
  public dataSource: MatTableDataSource<IVideoConsultation>;
  public selection = new SelectionModel<IVideoConsultation>(true, []);

  public displayedColumns: string[] = [
    'hcpName',
    'hcpEmail',
    'patientName',
    'patientEmail',
    'startTime',
    'endTime',
    'delete',
  ];

  @Input() public consultations: IVideoConsultation[] = [];
  @ViewChild(MatPaginator, { static: true }) public paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) public sort: MatSort;

  constructor(private VideoConsultationService: VideoConsultationService) {
    // Assign the data to the data source for the table to render
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.VideoConsultationService.videoConsultation$.subscribe((data) => {
      this.dataSource.data = data;
    });
  }

  public applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  /** Whether the number of selected elements matches the total number of rows. */
  public isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  public masterToggle() {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.data.forEach((row) => this.selection.select(row));
  }

  /** The label for the checkbox on the passed row */
  public checkboxLabel(row?: IVideoConsultation): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} ${
      row.id
    }`;
  }

  public convertTimestamp = (timestamp: string) => {
    const momentTime = moment(timestamp);
    return momentTime.isValid()
      ? momentTime.format('YYYY-MM/DD HH:MM')
      : timestamp;
  };

  public deleteConsultation = (row: IVideoConsultation) => {
    this.VideoConsultationService.deleteConsultations(row.id).subscribe({
      next: (x) => {
        console.log('deleteConsultation completed', x);
      },
    });
  };
}
