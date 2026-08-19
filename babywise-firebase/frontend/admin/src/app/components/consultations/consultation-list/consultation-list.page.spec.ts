import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultationListPage } from './consultation-list.page';

describe('ConsultationListComponent', () => {
  let component: ConsultationListPage;
  let fixture: ComponentFixture<ConsultationListPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsultationListPage ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsultationListPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
