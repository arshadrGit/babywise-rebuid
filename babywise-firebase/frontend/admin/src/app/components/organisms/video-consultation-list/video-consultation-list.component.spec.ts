import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoConsultationListComponent } from './video-consultation-list.component';

describe('ConsultationListComponent', () => {
  let component: VideoConsultationListComponent;
  let fixture: ComponentFixture<VideoConsultationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VideoConsultationListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoConsultationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
