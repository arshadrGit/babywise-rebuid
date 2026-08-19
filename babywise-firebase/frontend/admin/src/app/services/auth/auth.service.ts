import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { AdminRole } from 'src/app/enums/user.enum';
import { UserService } from '../user/user.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private auth: AngularFireAuth,
    private router: Router,
    private userService: UserService,
  ) {}

  // Sign in with email/password
  public SignIn = (email: string, password: string) => {
    return this.auth
      .signInWithEmailAndPassword(email, password)
      .then()
      .catch((error) => {
        console.error('login error', error);
      });
  };

  public SignOut = () => {
    return this.auth.signOut().then(() => {
      this.router.navigate(['login']);
    });
  };

  public isCurrentUserAdmin = () => {
    return this.auth.currentUser.then(async (u) => {
      const token = await u.getIdTokenResult();
      if (token?.claims?.role === AdminRole.Admin) return true;
      const result = !!await this.userService.isUserAdmin(u.uid).toPromise();
      return result;
    });
  };
}
