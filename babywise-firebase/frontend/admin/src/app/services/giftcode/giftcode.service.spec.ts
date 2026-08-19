import { TestBed } from '@angular/core/testing';

import { GiftcodeService } from './giftcode.service';

describe('GiftcodeService', () => {
  let service: GiftcodeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GiftcodeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
