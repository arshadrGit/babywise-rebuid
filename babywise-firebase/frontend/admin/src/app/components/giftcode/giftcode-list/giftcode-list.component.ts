import { Component, OnInit } from '@angular/core';
import { GiftcodeService } from '../../../services/giftcode/giftcode.service';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { GiftcodeCardComponent } from '../giftcode-card/giftcode-card.component';
import { MatTableDataSource } from '@angular/material/table';
import { IGiftCode } from 'src/app/interfaces/giftcode/IGiftcode.interface';
import { IProduct } from 'src/app/interfaces/shop/IProduct.interface';
import { BehaviorSubject, from, Observable } from 'rxjs';

@Component({
  selector: 'bby-giftcode-list',
  templateUrl: './giftcode-list.component.html',
  styleUrls: ['./giftcode-list.component.scss'],
})
export class GiftcodeListComponent implements OnInit {
  giftcodeForm = new FormGroup({
    giftcode: new FormControl('', [Validators.required]),
  });

  validateGiftcodeForm = new FormGroup({
    giftcode: new FormControl('', [Validators.required]),
  });

  generateGiftcodeForm = new FormGroup({
    email: new FormControl('', [Validators.required]),
    name: new FormControl('', [Validators.required]),
    code: new FormControl(''),
    months: new FormControl(''),
  });

  public products: IProduct[] = [];

  public dataSource: MatTableDataSource<IGiftCode> = new MatTableDataSource();
  public displayedColumns: string[] = [
    'code',
    'videoTokenAmount',
    'chatTokenAmount',
    'usages',
    'tokenExpiration',
    'codeExpiration',
    'creationDate',
    'details',
  ];

  constructor(
    private giftcodeService: GiftcodeService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.giftcodeService.giftcodes$.subscribe((data) => {
      this.dataSource.data = data;
    });
    this.giftcodeService.products.then((p) => {
      this.products = Object.values(p) as IProduct[];
    });
  }

  useGiftCode = () => {
    const { giftcode } = this.giftcodeForm.value;
    if (giftcode) {
      console.log('giftcode', giftcode);
      this.giftcodeService
        .useGiftCode(giftcode)
        .toPromise()
        .then((data) => console.log('giftcode success', data))
        .catch((err) => console.error('giftcode error', err));
    }
  };

  validate = () => {
    const { giftcode } = this.validateGiftcodeForm.value;
    if (giftcode) {
      console.log('validating giftcode', giftcode);
      this.giftcodeService
        .validateGiftCode(giftcode)
        .toPromise()
        .then((data) => {
          console.log('giftcode success', data);
        })
        .catch((err) => {
          console.error('giftcode error', err);
          this.validateGiftcodeForm.controls['giftcode'].setErrors({
            'Valid giftcode': false,
          });
        });
    }
  };

  public displayUsages = (gc: IGiftCode) => {
    const used =
      gc.redeemedTokenIds?.length > 0 ? `[${gc.redeemedTokenIds.length}]` : '';
    const unused = gc.maxUsages - (gc.redeemedTokenIds?.length ?? 0);
    return `${unused} ${used} (${gc.maxUsages})`;
  };

  public displayExipration = (expiration: {
    amount: number;
    unit: moment.DurationInputArg2;
  }) => {
    return expiration ? `${expiration.amount} ${expiration.unit}` : '';
  };

  public showDetails(data: any): void {
    const dialogRef = this.dialog.open(GiftcodeCardComponent, {
      data,
      maxHeight: '95vh',
      minWidth: '95vw',
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log('The dialog was closed', result);
    });
  }

  generate = () => {
    console.log('generate giftcode', this.generateGiftcodeForm.getRawValue());
    const { email, name, months } = this.generateGiftcodeForm.getRawValue();
    this.giftcodeService
      .generateGiftCode(email, name, months)
      .subscribe((x) => console.log(x));
  };
}
