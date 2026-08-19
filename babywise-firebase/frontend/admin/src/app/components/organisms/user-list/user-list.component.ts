import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { IUserData } from '../../../interfaces/user/IUser';
import { SpecializationService } from '../../../services/specialization/specialization.service';
import { ProfileComponent } from '../profile/profile.component';
import { SelectionModel } from '@angular/cdk/collections';
import { SubscriptionStatus } from '../../../interfaces/subscription/subscription.interface';
import * as moment from 'moment';

@Component({
  selector: 'user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UsersListComponent implements OnInit {
  public dataSource: MatTableDataSource<IUserData>;
  public selection = new SelectionModel<IUserData>(true, []);
  @Input() public users: IUserData[];

  public displayedColumns: string[] = [
    'select',
    'name',
    'surname',
    'email',
    'status',
    'userType',
    'subscription',
    'details',
  ];

  @ViewChild(MatPaginator, { static: true }) public paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) public sort: MatSort;

  constructor(
    private db: AngularFireDatabase,
    private specializationService: SpecializationService,
    public dialog: MatDialog
  ) {
    // Assign the data to the data source for the table to render
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    console.log('users', this.users);
    this.dataSource.data = this.users;
  }

  public applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public subscriptionStatus = (user: IUserData) => {
    const subscriptionData = user.subscription;

    if (!subscriptionData) {
      return SubscriptionStatus.inactive;
    }

    if (moment(subscriptionData.cancellation_date_ms).isBefore()) {
      return SubscriptionStatus.cancelled;
    }

    return subscriptionData.is_trial_period
      ? SubscriptionStatus.trial
      : SubscriptionStatus.active;
  };

  public subscriptionStatusColor = (user: IUserData) => {
    switch (this.subscriptionStatus(user)) {
      case SubscriptionStatus.trial:
        return 'accent';
      case SubscriptionStatus.active:
        return 'primary';
      default:
        return 'default';
    }
  };

  public showDetails(data: IUserData): void {
    const dialogRef = this.dialog.open(ProfileComponent, {
      data,
      maxHeight: '95vh',
      minWidth: '95vw',
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log('The dialog was closed', result);
    });
  }

  public covertSpecializationIdToName = (specializationId: string) => {
    return this.specializationService.convertIdToName(specializationId);
  };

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
  public checkboxLabel(row?: IUserData): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} ${
      row.name
    }`;
  }
}
