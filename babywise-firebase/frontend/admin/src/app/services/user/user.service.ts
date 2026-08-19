import { Injectable } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { AdminRole } from 'src/app/enums/user.enum';
import { IUserData } from 'src/app/interfaces/user/IUser';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  public users: IUserData[];

  constructor(
    private db: AngularFireDatabase,
    private fireFunctions: AngularFireFunctions,
  ) {
    if (!environment.production) {
      fireFunctions.useFunctionsEmulator('http://localhost:5001');
    }

    db.list<IUserData>('users')
      .valueChanges()
      .subscribe((users) => (this.users = users));
  }

  public getUser = (userId: string): IUserData | undefined => {
    const user = this.users ? this.users.find((u) => u.id === userId) : undefined;
    // if (!user) {
    //   user = await this.db.database
    //     .ref(`users/${userId}`)
    //     .once('value')
    //     .then((snapshot) => snapshot.val() as IUserData);
    //     this.users.push(user);
    // }
    return user;
  }

  public getAllUsersOrMidwifes = (getMidwifes: boolean) => {
    return this.users.filter(u => u.isMidwife === getMidwifes)
  }

  public toggleOnlineStatus = (userId: string) => {
    const callable = this.fireFunctions.httpsCallable('toggleOnlineStatus');
    return callable(userId);
  }

  public deleteUser = (userId: string) => {
    const callable = this.fireFunctions.httpsCallable('deleteUser');
    return callable({ uid: userId });
  }

  public setUserAdminRole = (userId: string, userRole: AdminRole) => {
    const callable = this.fireFunctions.httpsCallable('setUserAdminRole');
    return callable({ uid: userId, role: userRole });
  }

  public makeAdmin = (userId: string) => {
    return this.setUserAdminRole(userId, AdminRole.Admin);
  }

  public isUserAdminRole = (userId: string, userRole: AdminRole) => {
    const callable = this.fireFunctions.httpsCallable('isUserRole');
    return callable({ uid: userId, role: userRole });
  }

  public isUserAdmin = (userId: string) => {
    return this.isUserAdminRole(userId, AdminRole.Admin);
  }
}
