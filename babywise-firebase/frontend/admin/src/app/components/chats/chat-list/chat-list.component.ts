import { SelectionModel } from '@angular/cdk/collections';
import { Component, OnInit, ViewChild } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import * as moment from 'moment';
import { Observable } from 'rxjs';
import { IChat } from 'src/app/interfaces/chat/IChat';
import { ChatService } from 'src/app/services/chat/chat.service';
import { UserService } from 'src/app/services/user/user.service';
import { ChatCardComponent } from '../chat-card/chat-card.component';

@Component({
  selector: 'bby-chat-list',
  styleUrls: ['./chat-list.component.scss'],
  templateUrl: './chat-list.component.html',
})
export class ChatListComponent implements OnInit {
  public dataSource: MatTableDataSource<IChat>;
  public chats: Observable<IChat[]>;
  public selection = new SelectionModel<IChat>(true, []);

  @ViewChild(MatPaginator, { static: true }) public paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) public sort: MatSort;

  public displayedColumns: string[] = [
    'select',
    'id',
    'date',
    'title',
    'sender',
    'responder',
    'active',
    'details',
    'delete',
  ];

  constructor(
    private db: AngularFireDatabase,
    private userService: UserService,
    private chatService: ChatService,
    public dialog: MatDialog
  ) {
    this.chats = this.db.list<IChat>('chatHistories').valueChanges();
    // Assign the data to the data source for the table to render
    this.dataSource = new MatTableDataSource();
  }

  public ngOnInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.chats.subscribe((data) => {
      this.dataSource.data = data.filter((x) => x.msg?.ct);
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
  public checkboxLabel(row?: IChat): string {
    if (!row) {
      return `${this.isAllSelected() ? 'select' : 'deselect'} all`;
    }
    return `${this.selection.isSelected(row) ? 'deselect' : 'select'} ${
      row.id
    }`;
  }

  public getUserName = (userId: string) => {
    const user = this.userService.getUser(userId);
    const name = user?.name ? `${user.name} ${user.surname}` : userId;
    return name;
  };

  public getResponder = (userId: string) => {
    if (!userId) {
      return '';
    }
    return this.getUserName(userId);
  };

  public getDate = (timestamp: string) => {
    const date = moment
      .unix(parseInt(timestamp, 10) / 1000)
      .format('YYYY-MM/DD HH:MM');
    return date;
  };

  public showDetails(data: IChat): void {
    const dialogRef = this.dialog.open(ChatCardComponent, {
      data,
      maxHeight: '95vh',
      minWidth: '95vh',
    });

    dialogRef.afterClosed().subscribe({
      complete: () => {
        console.log('The dialog was closed');
      }, // completeHandler
      error: () => {
        console.log('The dialog was closed with error');
      }, // errorHandler
      next: () => {
        console.log('The dialog was closed, next');
      }, // nextHandler
    });
  }

  public deleteChatHistory = (chatId: string) => {
    this.chatService
      .deleteChatHistory(chatId)
      .subscribe({ next: (x) => console.log('deleted chat', x) });
  };
}
