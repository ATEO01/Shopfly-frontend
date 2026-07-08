import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ConfigService } from './config.service';

export interface PanierItem {
  id: number;
  produitId: number;
  produitNom: string;
  prix: number;
  quantite: number;
  imageUrl: string;
  sousTotal: number;
  stock: number;
}

export interface PanierVisiteur {
  items: PanierItem[];
  total: number;
  nombreArticles: number;
}

@Injectable({ providedIn: 'root' })
export class PanierVisiteurService {
  
  private configService = inject(ConfigService);
  private platformId = inject(PLATFORM_ID);
  private panier = signal<PanierVisiteur>({ items: [], total: 0, nombreArticles: 0 });
  private storageKey = 'panier_visiteur';

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.chargerPanierDepuisLocalStorage();
    }
  }

  private chargerPanierDepuisLocalStorage() {
    if (isPlatformBrowser(this.platformId)) {
      const panierStocke = localStorage.getItem(this.storageKey);
      if (panierStocke) {
        const panier = JSON.parse(panierStocke);
        this.panier.set(panier);
      }
    }
  }

  private sauvegarderDansLocalStorage() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.panier()));
    }
  }

  getPanier() {
    return this.panier;
  }

  ajouterProduit(produit: any, quantite: number = 1) {
    const panierActuel = this.panier();
    const existingItem = panierActuel.items.find(item => item.produitId === produit.id);

    if (existingItem) {
      existingItem.quantite += quantite;
      existingItem.sousTotal = existingItem.prix * existingItem.quantite;
    } else {
      const newItem: PanierItem = {
        id: Date.now(),
        produitId: produit.id,
        produitNom: produit.nom,
        prix: produit.prix,
        quantite: quantite,
        imageUrl: produit.imageUrl,
        sousTotal: produit.prix * quantite,
        stock: produit.stock
      };
      panierActuel.items.push(newItem);
      console.log('produits chargés:', produit);
    }

    this.mettreAJourTotaux();
    this.sauvegarderDansLocalStorage();
    //Forcer la mise à jour du signal
    this.panier.set({ ...panierActuel });
  }

  modifierQuantite(itemId: number, nouvelleQuantite: number) {
    const panierActuel = this.panier();
    const item = panierActuel.items.find(i => i.id === itemId);
    
    if (item) {
      if (nouvelleQuantite <= 0) {
        this.supprimerArticle(itemId);
      } else {
        item.quantite = nouvelleQuantite;
        item.sousTotal = item.prix * nouvelleQuantite;
        this.mettreAJourTotaux();
        this.sauvegarderDansLocalStorage();
        // forcer la mise à jour du signal
        this.panier.set({ ...panierActuel });
      }
    }
  }

  supprimerArticle(itemId: number) {
    const panierActuel = this.panier();
    panierActuel.items = panierActuel.items.filter(item => item.id !== itemId);
    this.mettreAJourTotaux();
    this.sauvegarderDansLocalStorage();
    //Forcer la mise à jour du signal
    this.panier.set({ ...panierActuel });
  }

  viderPanier() {
    this.panier.set({ items: [], total: 0, nombreArticles: 0 });
    this.sauvegarderDansLocalStorage();
  }

  private mettreAJourTotaux() {
    const panierActuel = this.panier();
    const total = panierActuel.items.reduce((sum, item) => sum + item.sousTotal, 0);
    const nombreArticles = panierActuel.items.reduce((sum, item) => sum + item.quantite, 0);
    
    panierActuel.total = total;
    panierActuel.nombreArticles = nombreArticles;
  }

  async synchroniserAvecBackend(servicePanierClient: any, authService: any): Promise<boolean> {
    const panierLocal = this.panier();
    
    if (panierLocal.items.length === 0) {
      return true;
    }

    try {
      const token = await authService.getToken();
      
      for (const item of panierLocal.items) {
        await fetch(`${this.configService.getClientUrl()}/panier/ajouter`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            produitId: item.produitId,
            quantite: item.quantite
          })
        });
      }
      
      this.viderPanier();
      console.log('✅ Panier visiteur synchronisé avec la BDD');
      return true;
      
    } catch (error) {
      console.error('❌ Erreur lors de la synchronisation du panier:', error);
      return false;
    }
  }
}