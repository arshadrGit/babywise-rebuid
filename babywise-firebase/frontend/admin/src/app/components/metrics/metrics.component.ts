import { Component, OnInit } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import * as moment from 'moment';
import { IUserData } from 'src/app/interfaces/user/IUser';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'bby-metrics',
  templateUrl: './metrics.component.html',
  styleUrls: ['./metrics.component.scss'],
})
export class MetricsComponent implements OnInit {
  public subscribedUsers: IUserData[];
  public displayedColumns: string[] = ['name', 'count'];
  public dataSource: MatTableDataSource<{ name: string; count: number }>;
  public subscriptionLists: {
    active: IUserData[];
    trial: IUserData[];
    cancelled: IUserData[];
  };

  constructor(private db: AngularFireDatabase) {
    // Assign the data to the data source for the table to render
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit(): void {
    const data = this.db.list<IUserData>('/users').valueChanges();
    data.subscribe((x) => {
      this.subscriptionLists = {
        active: [],
        trial: [],
        cancelled: [],
      };
      this.subscribedUsers = x.filter((y) => !!y.subscription);
      console.log('users', x);
      console.log('subscribedUsers', this.subscribedUsers);
      this.subscribedUsers.forEach((x) => {
        const {
          cancellation_date_ms,
          expiration_date_ms,
          original_purchase_date_ms,
          last_renewal_date_ms,
          is_trial_period,
        } = x.subscription;

        // TRIAL
        if (
          moment(original_purchase_date_ms).add(7, 'days').isBefore() ||
          is_trial_period
        ) {
          this.subscriptionLists.trial.push(x);
        }
        // ACTIVE
        else if (
          moment(last_renewal_date_ms).add(30, 'days').isBefore() ||
          moment(expiration_date_ms).isBefore()
        ) {
          this.subscriptionLists.active.push(x);
        }
        // CANCELLED
        else if (
          moment(cancellation_date_ms).isBefore() ||
          moment(last_renewal_date_ms).add(30, 'days').isAfter() ||
          moment(expiration_date_ms).isAfter()
        ) {
          this.subscriptionLists.cancelled.push(x);
        }
      });
      this.dataSource.data = [
        {
          count: this.subscribedUsers.length,
          name: 'Total abonnenter',
        },
        {
          count: this.subscriptionLists.active.length,
          name: 'Aktive abonnenter',
        },
        {
          count: this.subscriptionLists.trial.length,
          name: 'Abonnenter i prøve-periode',
        },
        {
          count: this.subscriptionLists.cancelled.length,
          name: 'Annulleret abonnenter',
        },
      ];
    });
  }

  public getSubscriptionData = (user: IUserData) => {
    return user.subscription;
  };

  public getActiveSubscriptions = () => {
    return this.subscriptionLists.active;
  };

  public getTrialSubscriptions = () => {
    return this.subscriptionLists.trial;
  };

  public getCancelledSubscriptions = () => {
    return this.subscriptionLists.cancelled;
  };
}
