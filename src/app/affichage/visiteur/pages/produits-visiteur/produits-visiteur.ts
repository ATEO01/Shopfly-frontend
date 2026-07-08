import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceProduit, Produit } from '../../../../services/produit.service';
import { ServiceAuthentification } from '../../../../services/auth.service';
import { ModalConnexionComponent } from '../../composants/partages/modal-connexion/modal-connexion';
import { PanierVisiteurService } from '../../../../services/panier-visiteur.service';

@Component({
  selector: 'app-produits-visiteur',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalConnexionComponent],
  templateUrl: './produits-visiteur.html'
})
export class ProduitsVisiteur implements OnInit {
  
  private serviceProduit = inject(ServiceProduit);
  private serviceAuth = inject(ServiceAuthentification);
  private panierVisiteurService = inject(PanierVisiteurService);
  
  produits: Produit[] = [];
  produitsFiltres: Produit[] = [];
  termeRecherche = '';
  chargement = true;
  
  // Modal connexion et voir détail
  modalVisible = false;
  messageModal = '';
  modalVoir = false;
  produitSelectionne: Produit | null = null;
  actionEnCours: 'detail' | 'panier' = 'detail';

  ngOnInit(): void {
    this.chargerProduits();
  }

  async chargerProduits() {
    this.chargement = true;
    this.produits = await this.serviceProduit.getProduits();
    this.produitsFiltres = [...this.produits];
    //console.log('produits chargés:', this.produits);
    this.chargement = false;
  }

  rechercher() {
    const terme = this.termeRecherche.toLowerCase();
    this.produitsFiltres = this.produits.filter(p => 
      p.nom.toLowerCase().includes(terme) || 
      p.categorie.toLowerCase().includes(terme)
    );
  }

  voirDetail(produit: Produit) {
    this.produitSelectionne = produit;
    this.modalVoir = true;
  }

  ajouterPanier(produit: Produit) {
    //console.log('produits chargés:', produit);
    this.panierVisiteurService.ajouterProduit(produit,1);
    console.log('${produit.nom} ajouté au panier');
  }

  fermerModal() {
    this.modalVisible = false;
    this.produitSelectionne = null;
  }

  //note aleatoire
  getNoteAleatoire(): string {
    const note = (Math.random() * (5 - 4) + 3.5).toFixed(1);
    return note;
  } 

}