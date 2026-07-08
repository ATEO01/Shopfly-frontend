import { Component, inject} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ServiceAuthentification } from '../../../../services/auth.service';
@Component({
  selector: 'app-pied-page-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './pied-page-admin.html'
})
export class PiedPageAdmin {
  menus = [
    { route: '/admin/produits', icone: 'fas fa-box', label: 'Produits' },
    { route: '/admin/commande', icone: 'fas fa-truck', label: 'Commandes' },
    { route: '/admin/livraisons', icone: 'fas fa-truck-fast' , label: 'Livraisons'}
  //  { route: '/admin/notifications', icone: 'fas fa-bell', label: 'Notifications' },
  //  { route: '/admin/gestion-client', icone: 'fas fa-user', label: 'Clients' }
  ];

  private serviceAuth = inject(ServiceAuthentification);

  //on expose le signal du service
  getRole(): String {
    //this.role = this.serviceAuth.role();
    //console.log('Role dans le pied-page-admin: ', this.role);
    //exposer le signal comme propriete publique
    return this.serviceAuth.getRole();
  }
}