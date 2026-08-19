import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as moment from 'moment';
import { IChat } from 'src/app/interfaces/chat/IChat';
import { IChatMessage } from 'src/app/interfaces/chat/IChatMessage';
import { ChatService } from 'src/app/services/chat/chat.service';

@Component({
  selector: 'bby-chat-card',
  templateUrl: './chat-card.component.html',
  styleUrls: ['./chat-card.component.scss'],
})
export class ChatCardComponent implements OnInit {
  public chatMessages: IChatMessage[];
  public chatDetails: IChat;
  public message: string;
  private previousUserId: string;
  public chatLoading = false;
  public chatDisabled = true;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: IChat,
    private chatService: ChatService
  ) {}

  ngOnInit(): void {
    this.chatDetails = this.data;
    this.chatService.getChatMessages(this.data.id).subscribe((messages) => {
      this.chatMessages = Object.values(messages)
        .filter((m) => m.txt || m.img)
        .sort((a, b) => {
          return moment(a.ct).diff(b.ct);
        });
    });
    this.chatDisabled = false;
  }

  getUsername = (uid: string) => {
    const user = this.chatDetails.users.filter((u) => u.id === uid)[0];
    return user ? `${user.name} ${user.surname}` : uid;
  };

  isUserHcP = (uid: string) => {
    return this.chatDetails.users.filter((u) => u.id === uid)[0].isMidwife;
  };

  isSameUsersMessage = (uid: string) => {
    const sameUser = this.previousUserId === uid;
    this.previousUserId = uid;
    return sameUser;
  };

  public sendChat = () => {
    if (this.message && this.data.id) {
      this.chatLoading = true;
      this.chatService
        .sendNewMessage(this.data.id, this.message)
        .subscribe((x) => {
          console.log(x);
          this.message = "";
          this.chatLoading = false;
        });
    }
  };
}
