import { Injectable } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { BehaviorSubject } from 'rxjs';
import { ISpecialization } from 'src/app/interfaces/specialization/ISpecialization';

@Injectable({
  providedIn: 'root'
})
export class SpecializationService {

  private _specializations: BehaviorSubject<object> = new BehaviorSubject<object>(null);

  constructor(private db: AngularFireDatabase) { 
    this.db.database.ref('specialization').once('value')
    .then(snapshot =>  {
      this._specializations.next(snapshot.val());
    });
  }

  specializations$ = this._specializations;

  get = (id: string = null): ISpecialization[] => {   
    return Object.values(this._specializations.value);
  }

  set = (data: ISpecialization, id: string = null): Promise<void> => {    
    return this.db.database.ref(`specialization${id ? '/' + id : ''}`).set(data);
  }

  convertIdToName = (specializationId: string, lang: "da" | "en" = "da"): string => {
    const specializations = this.specializations$.value;
    if(!specializations || !specializations[specializationId]) {
      console.warn('no specialization with id', specializationId);
      return specializationId;
    }

    return specializations[specializationId]?.[`title_${lang}`] || specializationId;
  }

  isSpecializationActive = (specializationId: string): boolean => {
    const specializations = this.specializations$.value;
    if(!specializations || !specializations[specializationId]) {
      console.warn('no specialization with id', specializationId);
      return false;
    }

    return specializations[specializationId]?.["is_enabled"] || false;
  }
}
