import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ChatService } from 'src/app/services/chat/chat.service';
import { SubscriptionService } from 'src/app/services/subscription/subscription.service';
import { SubscriptionStatus } from '../../../interfaces/subscription/subscription.interface';
import { IToken } from '../../../interfaces/token/IToken';
import { IUserData } from '../../../interfaces/user/IUser';
import { SpecializationService } from '../../../services/specialization/specialization.service';
import { TokenService } from '../../../services/token/token.service';
import { UserService } from '../../../services/user/user.service';

@Component({
  selector: 'app-profile',
  styleUrls: ['./profile.component.scss'],
  templateUrl: './profile.component.html',
})
export class ProfileComponent implements OnInit {
  public availableTokens: any;
  public profileImageUrl: string;
  public tokens: IToken[];
  public user: IUserData;
  public chatMessage: string = '';
  public chatTitle: string = '';
  public chatLoading = false;
  public chatDisabled = true;

  constructor(
    private specializationService: SpecializationService,
    private subscriptionService: SubscriptionService,
    private tokenService: TokenService,
    private userService: UserService,
    private chatService: ChatService,
    public dialogRef: MatDialogRef<ProfileComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IUserData
  ) {
    this.user = data;

    this.profileImageUrl =
      this.user.photoUrl || 'assets/img/user/profile_image_placeholder.png';
  }

  ngOnInit(): void {
    this.chatDisabled = false;
  }

  public onNoClick = (): void => {
    this.dialogRef.close();
  };

  public addVideoToken = () => {
    const videoToken$ = this.tokenService.addVideoToken(this.user.id);
    videoToken$.toPromise().then();
  };

  public addChatToken = () => {
    const chatToken$ = this.tokenService.addChatToken(this.user.id);
    chatToken$.toPromise().then();
  };

  public deleteUser = () => {
    const user$ = this.userService.deleteUser(this.user.id);
    user$
      .toPromise()
      .then((data) => {
        console.log('delete user', data);
        this.dialogRef.close();
      })
      .catch((error) => console.warn('delete user', error));
  };

  public makeAdmin = () => {
    const user$ = this.userService.makeAdmin(this.user.id);
    user$
      .toPromise()
      .then((data) => {
        console.log('makeAdmin user', data);
        this.dialogRef.close();
      })
      .catch((error) => console.warn('makeAdmin user', error));
  };

  public toggleOnlineStatus = () => {
    const user$ = this.userService.toggleOnlineStatus(this.user.id);
    user$
      .toPromise()
      .then((data) => {
        console.log('toggleOnlineStatus', data);
      })
      .catch((error) => console.warn('toggleOnlineStatus', error));
  };

  public covertSpecializationIdToName = (specializationId: string) => {
    return this.specializationService.convertIdToName(specializationId);
  };

  public subscriptionStatus = (user: IUserData) => {
    return this.subscriptionService.subscriptionStatus(user);
  };

  public subscriptionStatusColor = (user: IUserData) => {
    return this.subscriptionService.subscriptionStatusColor(user);
  };

  public updateSubscriptionData = () => {
    if (!this.user?.id) {
      console.error(`No user id found`);
      return;
    }
    console.log(this.user?.id);
    const user$ = this.subscriptionService.updateUserSubscriptionData(
      this.user.id
    );

    user$
      .toPromise()
      .then((data) => {
        console.log('updateSubscriptionDatar', data);
      })
      .catch((error) => console.warn('updateSubscriptionData', error));
  };

  public sendChat = () => {
    if (this.user.id && this.chatMessage && this.chatTitle) {
      this.chatLoading = true;
      this.chatService
        .CreateChat(this.user.id, this.chatMessage, this.chatTitle)
        .subscribe((x) => {
          console.log(x);
          this.chatMessage = '';
          this.chatTitle = '';
          this.chatLoading = false;
        });
    } else {
      console.error(
        'missing message data',
        this.user.id,
        this.chatMessage,
        this.chatTitle
      );
    }
  };

  public consoleLogAvailableTokens = () => {
    if (!this.user.id) {
      console.log(`missing user id`);
    } else {
      this.tokenService.availableTokens(this.user.id).subscribe((tokens) => {
        console.log('available tokens', tokens);
      });
    }
  };
}
