import { Component, OnInit, Input } from '@angular/core';
import { ISpecialization } from 'src/app/interfaces/specialization/ISpecialization';

@Component({
  selector: 'specialization-card',
  templateUrl: './specialization-card.component.html',
  styleUrls: ['./specialization-card.component.scss']
})
export class SpecializationCardComponent implements OnInit {
  
  @Input() data: ISpecialization;

  constructor() { }

  ngOnInit() {
  }

}
