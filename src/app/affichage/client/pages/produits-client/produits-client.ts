import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceProduit,Produit } from '../../../../services/produit.service';
import { ServicePanier } from '../../../../services/panier.service';
import { ServiceAuthentification } from '../../../../services/auth.service';

// interface Produit {
//   id: number;
//   nom: string;
//   description: string;
//   prix: number;
//   imageUrl: string;
//   categorie: string;
//   unite: string;
//   stock: number;
// }

@Component({
  selector: 'app-produits-client',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './produits-client.html'
})
export class ProduitsClient implements OnInit {
  
  private serviceProduit = inject(ServiceProduit);
  private servicePanier = inject(ServicePanier);
  private serviceAuth = inject(ServiceAuthentification);
  
  produits: Produit[] = [];
  produitsFiltres: Produit[] = [];
  termeRecherche = '';
  chargement = true;
  
  // Modal détail produit
  modalVisible = false;
  produitSelectionne: Produit | null = null;

  ngOnInit(): void {
    this.chargerProduits();
  }

  async chargerProduits() {
    this.chargement = true;
    this.produits = await this.serviceProduit.getProduits();
    this.produitsFiltres = [...this.produits];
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
    this.modalVisible = true;
  }

  fermerModal() {
    this.modalVisible = false;
    this.produitSelectionne = null;
  }

  async ajouterPanier(produit: Produit) {
    const resultat = await this.servicePanier.ajouterProduit(produit.id, 1);
    if (resultat.success) {
      console.log(`✅ ${produit.nom} ajouté au panier !`);
    } else {
      console.log('❌ Erreur lors de l\'ajout');
    }
  }
}