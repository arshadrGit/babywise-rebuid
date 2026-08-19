import { Component } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  events: string[] = [];
  opened: boolean = true;

  constructor(public authSerivce: AuthService) { }

  signOut = () => this.authSerivce.SignOut();

}
