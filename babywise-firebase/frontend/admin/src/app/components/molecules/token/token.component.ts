import { Component, OnInit, Input } from '@angular/core';
import { IToken } from 'src/app/interfaces/token/IToken';

@Component({
  selector: 'bby-token',
  templateUrl: './token.component.html',
  styleUrls: ['./token.component.scss']
})
export class TokenComponent implements OnInit {

  @Input()
  token: IToken;

  constructor() { }

  ngOnInit(): void {
  }

}
