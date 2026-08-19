import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GiftcodeListComponent } from './giftcode-list.component';

describe('GiftcodeListComponent', () => {
  let component: GiftcodeListComponent;
  let fixture: ComponentFixture<GiftcodeListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GiftcodeListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GiftcodeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
