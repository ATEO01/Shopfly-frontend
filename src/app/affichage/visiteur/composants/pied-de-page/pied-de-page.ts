import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
//import { routes } from '../../../../app.routes';

@Component({
  selector: 'app-pied-de-page',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './pied-de-page.html'
})
export class PiedDePageComponent {
  menus = [
    { route: '/visiteur/accueil-visiteur', icone: 'fas fa-home', label: 'Accueil' },
    { route: '/visiteur/produits-visiteur', icone: 'fas fa-box', label: 'Produits' },
    { route: '/visiteur/panier-visiteur', icone : 'fas fa-shopping-cart', label: 'Panier'},
    { route: '/visiteur/commande-visiteur', icone: 'fas fa-truck', label: 'Commandes' }
  ];
}