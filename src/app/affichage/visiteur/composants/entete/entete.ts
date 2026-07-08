import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { NotificationComponent } from '../notifications/notifications';

@Component({
  selector: 'app-entete',
  standalone: true,
  imports: [CommonModule, RouterLink, NotificationComponent],
  templateUrl: './entete.html'
})
export class EnteteComponent {
  nomSite = 'Shopfly';

  constructor(public serviceAuth: ServiceAuthentification) {}
}