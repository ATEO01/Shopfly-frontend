import { Component, OnInit, effect, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule , isPlatformBrowser} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PanierVisiteurService, PanierItem, PanierVisiteur } from '../../../../services/panier-visiteur.service';
import { ModalConnexionComponent } from '../../composants/partages/modal-connexion/modal-connexion';


@Component({
  selector: 'app-panier-visiteur',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ModalConnexionComponent],
  templateUrl: './panier-visiteur.html',
  styleUrl: 'panier-visiteur.css'
})
export class PanierVisiteurComponent implements OnInit {
  
  private platformId = inject(PLATFORM_ID);
  private panierService = inject(PanierVisiteurService);
  
  panier: PanierVisiteur = { items: [], total: 0, nombreArticles: 0 };
  modalVisible = false;
  messageModal = '';
  isBrowser = false;
  erreurMessage = '';

  ngOnInit(): void {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      this.chargerPanier();
    }
  }

  chargerPanier() {
    this.panier = this.panierService.getPanier()();
  }

modifierQuantite(item: PanierItem, nouvelleQuantite: number) {
  this.erreurMessage = '';
  
  if (nouvelleQuantite < 1) {
    nouvelleQuantite = 1;
  }
  
  // Vérification du stock
  if (nouvelleQuantite > item.stock) {
    this.erreurMessage = `Stock insuffisant. Maximum: ${item.stock}`;
    console.log('Stock dépassé!');
    this.chargerPanier(); // Recharger pour annuler
    return;
  }
  
  // Modification
  this.panierService.modifierQuantite(item.id, nouvelleQuantite);
  this.chargerPanier();
}

augmenter(item: PanierItem) {
  const nouvelleQuantite = item.quantite + 1;
  
  // Vérifier avant d'augmenter
  if (nouvelleQuantite > item.stock) {
    this.erreurMessage = `Stock maximum atteint (${item.stock})`;
    return;
  }
  
  this.modifierQuantite(item, nouvelleQuantite);
}

diminuer(item: PanierItem) {
  const nouvelleQuantite = item.quantite - 1;
  if (nouvelleQuantite <= 0) {
    this.supprimerArticle(item);
  } else {
    this.modifierQuantite(item, nouvelleQuantite);
  }
}

changerQuantite(item: PanierItem, event: any) {
  let nouvelleQuantite = parseInt(event.target.value, 10);
  
  if (isNaN(nouvelleQuantite)) {
    nouvelleQuantite = 1;
  }
  
  // Vérifier la limite avant de modifier
  if (nouvelleQuantite > item.stock) {
    nouvelleQuantite = item.stock;
    // Remettre l'ancienne valeur
    this.chargerPanier();
    return;
  }
  
  if (nouvelleQuantite < 1) {
    nouvelleQuantite = 1;
  }
  
  this.panierService.modifierQuantite(item.id, nouvelleQuantite);
  this.chargerPanier();
}

  supprimerArticle(item: PanierItem) {
    console.log(`Suppression du produit "${item.produitNom}" ?`);
    this.panierService.supprimerArticle(item.id);
  }

  viderPanier() {
    console.log('panier est vide !!!');
    this.panierService.viderPanier();
    this.chargerPanier();
  }

  ouvrirModalConnexion() {
    this.messageModal = 'Connectez-vous pour finaliser votre commande et retrouver votre panier sur tous vos appareils.';
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
  }
}