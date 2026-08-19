import { TestBed } from '@angular/core/testing';

import { VideoConsultationService } from './video-consultation.service';

describe('VideoConsultationService', () => {
  let service: VideoConsultationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VideoConsultationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
