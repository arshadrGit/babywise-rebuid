import { Injectable } from '@angular/core';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TokenService {
  constructor(private fireFunctions: AngularFireFunctions) {
    if (!environment.production) {
      fireFunctions.useFunctionsEmulator('http://localhost:5001');
    }
  }

  public addVideoToken = (userId: string) => {
    const callable = this.fireFunctions.httpsCallable('addVideoTokenByUserID');
    return callable(userId);
  }

  public addChatToken = (userId: string) => {
    const callable = this.fireFunctions.httpsCallable('addChatTokenByUserID');
    return callable(userId);
  }

  availableTokens = (userid: string) => {
    const callable = this.fireFunctions.httpsCallable('availableTokensByUserID');
    return callable(userid);
  }
}
