import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnteteAdmin } from './composants/entete-admin/entete-admin';
import { PiedPageAdmin } from './composants/pied-page-admin/pied-page-admin';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterOutlet, EnteteAdmin, PiedPageAdmin],
  templateUrl: './admin.html'
})
export class AdminComponent {}