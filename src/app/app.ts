import { Component } from '@angular/core';
import { PortfolyoSayfasi } from './portfolyo/portfolyo';

@Component({
  selector: 'app-root',
  imports: [PortfolyoSayfasi],
  template: '<app-portfolyo />',
})
export class App {}
