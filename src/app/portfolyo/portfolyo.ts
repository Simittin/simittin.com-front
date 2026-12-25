import { afterNextRender, Component } from '@angular/core';
import { ICERIK } from './icerik';
import { LOGOLAR } from './logolar';

// src/js/portfolyo.js, angular.json içindeki "scripts" ile yüklenir
declare const Portfolyo: { baslat(): void };

@Component({
  selector: 'app-portfolyo',
  templateUrl: './portfolyo.html',
})
export class PortfolyoSayfasi {
  protected readonly icerik = ICERIK;
  protected readonly logolar = LOGOLAR;

  constructor() {
    afterNextRender(() => Portfolyo.baslat());
  }
}
