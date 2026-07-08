import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnteteComponent } from '../../composants/entete/entete';
import { PiedDePageComponent } from '../../composants/pied-de-page/pied-de-page';

@Component({
  selector: 'app-accueil-visiteur',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './accueil-visiteur.html'
})
export class AccueilVisiteur {
  categories = [
    { nom: 'Fruits & Légumes', icone: '🍎' },
    { nom: 'Boucherie', icone: '🥩' },
    { nom: 'Epicerie', icone: '🥫' },
    { nom: 'Crémerie', icone: '🧀' },
    { nom: 'Boissons', icone: '🥤' },
    { nom: 'Patisseries', icone: '🥖' },
    { nom: 'Vetements', icone: '👔'},
    { nom: 'Chaussures', icone: '👟'},
    { nom: 'Ustensils', icone: '🍽️'},
  ];

  avantages = [
    { icone: '🥗', titre: 'Produits frais', description: 'Sélectionnés chaque jour' },
    { icone: '🚚', titre: 'Livraison rapide', description: '48h chrono' },
    { icone: '💰', titre: 'Prix bas', description: 'Direct producteurs' },
    { icone: '⭐', titre: 'Qualité', description: 'Satisfait ou remboursé' }
  ];
}