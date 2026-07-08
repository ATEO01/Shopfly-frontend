import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnteteComponent } from './composants/entete/entete';
import { PiedDePageComponent } from './composants/pied-de-page/pied-de-page';

@Component({
  selector: 'app-visiteur',
  standalone: true,
  imports: [RouterOutlet, EnteteComponent, PiedDePageComponent],
  templateUrl: './visiteur.html'
})
export class VisiteurComponent {}