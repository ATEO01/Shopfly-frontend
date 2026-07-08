import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-pied-page-client',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './pied-page-client.html'
})
export class PiedPageClient {
  menus = [
    { route: '/client/produits', icone: 'fas fa-box', label: 'Produits' },
    { route: '/client/panier', icone: 'fas fa-shopping-cart', label: 'Panier' },
    { route: '/client/commandes', icone: 'fas fa-truck', label: 'Commandes' }
  ];
}