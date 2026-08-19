import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { redirectUnauthorizedTo } from '@angular/fire/compat/auth-guard';

import { AdminGuard } from './guards/admin.guard';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserListComponent } from './components/users/list/list.component';
import { ConsultationListPage } from './components/consultations/consultation-list/consultation-list.page';
import { SpecializationsComponent } from './components/specializations/specializations/specializations.component';
import { GiftcodeListComponent } from './components/giftcode/giftcode-list/giftcode-list.component';
import { MetricsComponent } from './components/metrics/metrics.component';
import { ChatDashboardComponent } from './components/chats/chat-dashboard/chat-dashboard.component';
import { VideoComponent } from './components/video/video.component';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['login']);

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AdminGuard],
    data: { authGuardPipe: redirectUnauthorizedToLogin },
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      { path: 'users', component: UserListComponent },
      { path: 'chats', component: ChatDashboardComponent },
      { path: 'consultations', component: ConsultationListPage },
      { path: 'specialization', component: SpecializationsComponent },
      { path: 'giftcodes', component: GiftcodeListComponent },
      { path: 'metrics', component: MetricsComponent },
      { path: 'videos', component: VideoComponent },
    ],
  },
  { path: 'login', component: LoginComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
