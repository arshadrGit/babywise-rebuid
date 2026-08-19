import { SelectionModel } from '@angular/cdk/collections';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { IVideo } from 'src/app/interfaces/video/video.interface';
import { VideoService } from 'src/app/services/video/video.service';
import { VideoCardComponent } from '../organisms/video-card/video-card.component';

@Component({
  selector: 'bby-video',
  templateUrl: './video.component.html',
  styleUrls: ['./video.component.scss'],
})
export class VideoComponent implements OnInit {
  public dataSource: MatTableDataSource<IVideo>;
  public displayedColumns: string[] = [
    'select',
    'number',
    'title',
    'categories',
    'details',
    'delete',
  ];
  public selection = new SelectionModel<IVideo>(true, []);

  @ViewChild(MatPaginator, { static: true }) public paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) public sort: MatSort;

  constructor(private videoService: VideoService, public dialog: MatDialog) {
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.videoService.videos$.subscribe((data) => {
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
  public checkboxLabel(row?: IVideo): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} ${
      row.title
    }`;
  }

  public showDetails(data: IVideo = undefined): void {
    const dialogRef = this.dialog.open(VideoCardComponent, {
      data,
      maxHeight: '95vh',
      minWidth: '95wh',
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log('The dialog was closed', result);
    });
  }

  public deleteVideo = (data: IVideo) => {
    if (!data?.id) {
      console.error(`No id for video`, data);
      return;
    }

    this.videoService.delete(data.id).catch((error) => {
      console.error(`deleted video`, error);
    });
  };
}
