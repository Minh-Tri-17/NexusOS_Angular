import { Component, input } from '@angular/core';

@Component({
  selector: 'app-summary',
  imports: [],
  templateUrl: './summary.html',
  styleUrl: './summary.scss',
})
export class Summary {
  readonly showHeader = input(true);
  readonly showCards = input(true);
}
