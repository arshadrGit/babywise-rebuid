import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Observable } from 'rxjs';
import { IToken } from 'src/app/interfaces/token/IToken';

@Component({
  selector: 'bby-token-list',
  templateUrl: './token-list.component.html',
  styleUrls: ['./token-list.component.scss'],
})
export class TokenListComponent implements OnInit {
  public displayedColumns: string[] = [
    'create_datetime',
    'expiration_datetime',
    'consumed_datetime',
    'subscription_type',
    'tokenType',
  ];
  public dataSource: MatTableDataSource<IToken>;
  public tokens: Observable<IToken[]>;
  @Input() public uid: string;

  @ViewChild(MatPaginator, { static: true }) public paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) public sort: MatSort;

  constructor(private db: AngularFireDatabase, public dialog: MatDialog) {
    // Assign the data to the data source for the table to render
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    if (this.uid) {
      this.tokens = this.db
        .list<IToken>('tokens', (ref) =>
          ref.orderByChild('userId').equalTo(this.uid)
        )
        .valueChanges();
    }
    if (this.tokens) { 
      this.tokens.subscribe((data) => {
        this.dataSource.data = data;
      });
    }
  }

  public applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
