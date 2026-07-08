import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ServicePanier, PanierItem, PanierResponse } from '../../../../services/panier.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-panier-client',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './panier-client.html',
  styleUrl: './panier-client.css'
})
export class PanierClient implements OnInit {
  
  private servicePanier = inject(ServicePanier);
    private routeur = inject(Router);

  panier: PanierResponse = {  
    items: [], 
    total: 0, 
    nombreArticles: 0, 
    success: true 
  };
  
  chargement = true;
  erreurMessage = '';

  ngOnInit(): void {
    this.chargerPanier();
  }

  async chargerPanier() {
    this.chargement = true;
    this.erreurMessage = '';
    
    try {
      const resultat = await this.servicePanier.getPanier();
      if (resultat && resultat.success) {
        this.panier = resultat;
      } else {
        this.erreurMessage = resultat?.message || 'Erreur lors du chargement du panier';
      }
    } catch (error) {
      console.error('Erreur chargement panier:', error);
      this.erreurMessage = 'Impossible de charger le panier';
    } finally {
      this.chargement = false;
    }
  }

  async diminuer(item: PanierItem) {
    const nouvelleQuantite = item.quantite - 1;
    if (nouvelleQuantite <= 0) {
      await this.supprimerArticle(item);
    } else {
      await this.modifierQuantite(item, nouvelleQuantite);
    }
  }

  async augmenter(item: PanierItem) {
    const nouvelleQuantite = item.quantite + 1;
    await this.modifierQuantite(item, nouvelleQuantite);
  }

  async modifierQuantite(item: PanierItem, nouvelleQuantite: number) {
    this.erreurMessage = '';
    
    if (nouvelleQuantite < 1) {
      nouvelleQuantite = 1;
    }
    
    try {
      const resultat = await this.servicePanier.modifierQuantite(item.id, nouvelleQuantite);
      
      if (resultat && resultat.success) {
        await this.chargerPanier();
      } else {
        this.erreurMessage = resultat?.message || 'Erreur lors de la modification';
        console.log('Message erreur:', this.erreurMessage);
        await this.chargerPanier();
      }
    } catch (error) {
      console.error('Erreur modification quantité:', error);
      this.erreurMessage = 'Erreur lors de la modification';
      await this.chargerPanier();
    }
  }

  async changerQuantite(item: PanierItem, event: any) {
    let nouvelleQuantite = parseInt(event.target.value, 10);
    if (isNaN(nouvelleQuantite)) nouvelleQuantite = 1;
    if (nouvelleQuantite < 1) nouvelleQuantite = 1;
    await this.modifierQuantite(item, nouvelleQuantite);
  }

  async supprimerArticle(item: PanierItem) {
      this.erreurMessage = '';
      try {
        const resultat = await this.servicePanier.supprimerArticle(item.id);
        if (resultat && resultat.success) {
          await this.chargerPanier();
        } else {
          this.erreurMessage = resultat?.message || 'Erreur lors de la suppression';
        }
      } catch (error) {
        console.error('Erreur suppression:', error);
        this.erreurMessage = 'Erreur lors de la suppression';
      }
  }

  async viderPanier() {
      this.erreurMessage = '';
      try {
        for (const item of this.panier.items) {
          await this.servicePanier.supprimerArticle(item.id);
        }
        await this.chargerPanier();
      } catch (error) {
        console.error('Erreur vidage panier:', error);
        this.erreurMessage = 'Erreur lors du vidage du panier';
      }
  }

  getTotal(): number {
    return this.panier.total || 0;
  }

  getNombreArticles(): number {
    return this.panier.nombreArticles || 0;
  }

  passerCommande(){
    this.routeur.navigate(['/client/paiement']);
  }
}