import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// Firebase
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFireAuthGuard } from '@angular/fire/compat/auth-guard';
import { AngularFireDatabaseModule } from '@angular/fire/compat/database';
import {
  AngularFireFunctionsModule,
  REGION,
} from '@angular/fire/compat/functions';
import { AngularFireStorageModule } from '@angular/fire/compat/storage';

// Material Design
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';

// Charts
import { ChartsModule } from 'ng2-charts';

import { environment } from '../environments/environment';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// components
import { ChatCardComponent } from './components/chats/chat-card/chat-card.component';
import { ChatListComponent } from './components/chats/chat-list/chat-list.component';
import { ConsultationDetailsComponent } from './components/consultations/consultation-details/consultation-details.component';
import { ConsultationListPage } from './components/consultations/consultation-list/consultation-list.page';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { GiftcodeCardComponent } from './components/giftcode/giftcode-card/giftcode-card.component';
import { GiftcodeListComponent } from './components/giftcode/giftcode-list/giftcode-list.component';
import { LoginComponent } from './components/login/login.component';
import { MetricsComponent } from './components/metrics/metrics.component';
import { BarChartComponent } from './components/molecules/bar-chart/bar-chart.component';
import { DataTableComponent } from './components/molecules/data-table/data-table.component';
import { PieChartComponent } from './components/molecules/pie-chart/pie-chart.component';
import { TokenComponent } from './components/molecules/token/token.component';
import { ProfileComponent } from './components/organisms/profile/profile.component';
import { TokenListComponent } from './components/organisms/token-list/token-list.component';
import { ChatDashboardComponent } from './components/chats/chat-dashboard/chat-dashboard.component';
import { UsersListComponent } from './components/organisms/user-list/user-list.component';
import { VideoCardComponent } from './components/organisms/video-card/video-card.component';
import { VideoConsultationListComponent } from './components/organisms/video-consultation-list/video-consultation-list.component';
import { SpecializationCardComponent } from './components/specializations/specialization-card/specialization-card.component';
import { SpecializationsComponent } from './components/specializations/specializations/specializations.component';
import { UserListComponent } from './components/users/list/list.component';
import { VideoComponent } from './components/video/video.component';
import { FileUploadComponent } from './components/molecules/file-upload/file-upload.component';
import { LineChartComponent } from './components/molecules/line-chart/line-chart.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    ProfileComponent,
    UserListComponent,
    ConsultationDetailsComponent,
    ConsultationListPage,
    SpecializationsComponent,
    SpecializationCardComponent,
    GiftcodeListComponent,
    TokenComponent,
    TokenListComponent,
    MetricsComponent,
    ChatListComponent,
    ChatCardComponent,
    UsersListComponent,
    VideoComponent,
    VideoCardComponent,
    GiftcodeCardComponent,
    VideoConsultationListComponent,
    DataTableComponent,
    BarChartComponent,
    PieChartComponent,
    ChatDashboardComponent,
    FileUploadComponent,
    LineChartComponent,
  ],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    FormsModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireAuthModule,
    AngularFireDatabaseModule,
    AngularFireFunctionsModule,
    AngularFireStorageModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatInputModule,
    MatCardModule,
    MatSidenavModule,
    MatCheckboxModule,
    MatTableModule,
    MatPaginatorModule,
    MatDialogModule,
    MatSlideToggleModule,
    MatChipsModule,
    MatMenuModule,
    MatTabsModule,
    MatIconModule,
    MatSortModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    ChartsModule,
  ],
  providers: [
    AngularFireAuthGuard,
    { provide: REGION, useValue: 'us-central1' },
  ],
  entryComponents: [
    ProfileComponent,
    ChatCardComponent,
    VideoCardComponent,
    GiftcodeCardComponent,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
