import { Component, OnInit, ViewChild } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { Observable } from 'rxjs';
import { IUserData } from '../../../interfaces/user/IUser';

@Component({
  selector: 'users-list',
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class UserListComponent implements OnInit {
  public users$: Observable<IUserData[]>;
  public users: IUserData[];

  constructor(private db: AngularFireDatabase) {
    this.users$ = db.list<IUserData>('users').valueChanges();
  }

  public ngOnInit() {
    this.users$.subscribe((data) => {
      this.users = data;
    });
  }
}
