import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GiftcodeCardComponent } from './giftcode-card.component';

describe('GiftcodeCardComponent', () => {
  let component: GiftcodeCardComponent;
  let fixture: ComponentFixture<GiftcodeCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GiftcodeCardComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GiftcodeCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
