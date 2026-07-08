import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnteteClient } from './composants/entete-client/entete-client';
import { PiedPageClient } from './composants/pied-page-client/pied-page-client';

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [RouterOutlet, EnteteClient, PiedPageClient],
  templateUrl: './client.html'
})
export class ClientComponent {}