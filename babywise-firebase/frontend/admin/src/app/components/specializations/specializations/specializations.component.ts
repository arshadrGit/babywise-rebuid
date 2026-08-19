import { Component, OnInit, DebugElement } from '@angular/core';
import { SpecializationService } from 'src/app/services/specialization/specialization.service';
import { ISpecialization } from 'src/app/interfaces/specialization/ISpecialization';

@Component({
  selector: 'app-specializations',
  templateUrl: './specializations.component.html',
  styleUrls: ['./specializations.component.scss']
})
export class SpecializationsComponent implements OnInit {

  specializations: ISpecialization[];

  constructor(public specializationService: SpecializationService) { }

  ngOnInit() {
    this.specializationService.specializations$.subscribe(x => this.specializations = x ? Object.values(x) : []);
  }

}
