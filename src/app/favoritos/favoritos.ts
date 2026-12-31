import { Component, inject, output } from '@angular/core';
import { Lugar, Lugares } from '../lugares';

@Component({
  imports: [],
  selector: 'app-favoritos',
  styleUrl: './favoritos.scss',
  templateUrl: './favoritos.html',
})
export class Favoritos {
  protected readonly lugares = inject(Lugares);
  readonly verEnMapa = output<Lugar>();
}
