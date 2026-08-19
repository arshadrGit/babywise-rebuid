import { Injectable } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { Observable, Subject } from 'rxjs';
import { IVideoConsultation } from 'src/app/interfaces/consultation/IVideoConsultation.interface';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class VideoConsultationService {
  public videoConsultation$: Subject<
    IVideoConsultation[]
  > = new Subject();

  constructor(
    private db: AngularFireDatabase,
    private fireFunctions: AngularFireFunctions
  ) {
    if (!environment.production) {
      this.fireFunctions.useFunctionsEmulator('http://localhost:5001');
    }

    this.db
      .list<IVideoConsultation>('consultations')
      .snapshotChanges()
      .subscribe({
        next: (snap) => {
          const consultations = snap.map((a) => {
            const data = a.payload.val();
            const id = a.payload.key;
            return { id, ...data };
          });
          this.videoConsultation$.next(consultations);
        },
      });
  }

  public deleteConsultations = (id: string | string[]) => {
    if (typeof id !== 'string' || Array.isArray(id)) {
      console.error(
        'invalid-argument',
        `Argument is not string, but typeof ${typeof id}`
      );
      return;
    }

    const callable = this.fireFunctions.httpsCallable('deleteConsultation');
    return callable(id);
  };
}
