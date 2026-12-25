import { afterNextRender, Component } from '@angular/core';
import { ICERIK } from './icerik';

// src/js/portfolyo.js, angular.json içindeki "scripts" ile yüklenir
declare const Portfolyo: { baslat(): void };

@Component({
  selector: 'app-portfolyo',
  templateUrl: './portfolyo.html',
})
export class PortfolyoSayfasi {
  protected readonly icerik = ICERIK;

  constructor() {
    afterNextRender(() => Portfolyo.baslat());
  }
}
