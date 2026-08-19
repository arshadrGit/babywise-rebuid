import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IGiftCode } from 'src/app/interfaces/giftcode/IGiftcode.interface';

@Component({
  selector: 'bby-giftcode-card',
  templateUrl: './giftcode-card.component.html',
  styleUrls: ['./giftcode-card.component.scss'],
})
export class GiftcodeCardComponent implements OnInit {
  constructor(
    public dialogRef: MatDialogRef<IGiftCode>,
    @Inject(MAT_DIALOG_DATA) public data: IGiftCode
  ) {}

  ngOnInit(): void {
    console.log('giftcode data', this.data);
  }
}
