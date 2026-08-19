import { Injectable } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { Subject } from 'rxjs';
import { IChat } from 'src/app/interfaces/chat/IChat';
import { IChatMessage } from 'src/app/interfaces/chat/IChatMessage';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  public chats: IChat[];
  public chatMessages$: Subject<IChatMessage[]> = new Subject();

  constructor(
    private db: AngularFireDatabase,
    private fireFunctions: AngularFireFunctions
  ) {
    if (!environment.production) {
      fireFunctions.useFunctionsEmulator('http://localhost:5001');
    }

    this.db
      .list<IChat>('chatHistories')
      .valueChanges()
      .subscribe((chats) => (this.chats = chats));

    this.db
      .list<Object>('chat')
      .snapshotChanges()
      .subscribe({
        next: (snap) => {
          const chatMessages: IChatMessage[] = [];
          snap.map((a) => {
            const obj = a.payload.val();
            const data = Object.values(obj) as IChatMessage[];
            chatMessages.push(...data)
          });
          this.chatMessages$.next(chatMessages);
        },
      });
  }

  getChatMessages = (chatId: string) => {
    return this.db.list<IChatMessage>(`chat/${chatId}`).valueChanges();
  };

  CreateChat = (recieverUserId: string, message: string, title: string) => {
    const callable = this.fireFunctions.httpsCallable('createChatThread');
    return callable({
      recieptentUid: recieverUserId,
      message: message,
      title: title,
    });
  };

  sendNewMessage = (chatId: string, message: string) => {
    const callable = this.fireFunctions.httpsCallable('sendChatMessage');
    return callable({
      chatId: chatId,
      message: message,
    });
  };

  deleteChatHistory = (chatId: string) => {
    const callable = this.fireFunctions.httpsCallable('deleteChatHistory');
    return callable(chatId);
  };
}
