import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { AngularFireFunctions } from '@angular/fire/compat/functions';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { IGiftCode } from 'src/app/interfaces/giftcode/IGiftcode.interface';
import { Observable } from 'rxjs';
import { IProduct } from 'src/app/interfaces/shop/IProduct.interface';

@Injectable({
  providedIn: 'root',
})
export class GiftcodeService {
  public giftcodes$: Observable<IGiftCode[]>;
  public products: Promise<IProduct[]>;

  constructor(
    private fireFunctions: AngularFireFunctions,
    private db: AngularFireDatabase
  ) {
    if (!environment.production) {
      fireFunctions.useFunctionsEmulator('http://localhost:5001');
    }
    this.giftcodes$ = this.db.list<IGiftCode>('giftcodes').valueChanges();
    this.products = this.db.database.ref('shop/products').once('value').then(x => x.val());
  }

  useGiftCode = (giftCode: string) => {
    const callable = this.fireFunctions.httpsCallable('useGiftCode');
    return callable(giftCode);
  };

  validateGiftCode = (giftCode: string) => {
    const callable = this.fireFunctions.httpsCallable('verifyGiftCode');
    return callable(giftCode);
  };

  generateGiftCode = (
    email: string,
    name: string,
    giftCodeSKUId: number,
    code?: string
  ) => {
    const callable = this.fireFunctions.httpsCallable('sendGiftCode');
    const object = { skuid: giftCodeSKUId, fullname: name, email: email };
    if (code) {
      object['code'] = code;
    }
    console.log(object);
    return callable(object);
  };
}
