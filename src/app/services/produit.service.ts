import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from './auth.service';
import { ConfigService } from './config.service';

export interface Produit {
  id: number;
  nom: string;
  description: string;
  prix: number;
  imageUrl: string;
  categorie: string;
  unite: string;
  stock: number;
}

@Injectable({ providedIn: 'root' })
export class ServiceProduit {
   private configService = inject(ConfigService);
  private apiUrl = `${this.configService.getAdminUrl()}/produits`;
  //private backendUrl = `${this.configService.getBackendUrl}`;
  private serviceAuth = inject(ServiceAuthentification);

  async getProduits(): Promise<Produit[]> {
    try {
      const token = await this.getToken();
      const reponse = await fetch(this.apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!reponse.ok) {
        throw new Error(`HTTP ${reponse.status}`);
      }
      
      const produits = await reponse.json();
      
      // Ajouter l'URL complète pour les images
      return produits.map((p: any) => ({
        ...p,
        imageUrl: this.configService.getImageUrl(p.imageUrl)
      }));
      
    } catch (error) {
      console.error('Erreur chargement produits:', error);
      return [];
    }
  }

  private async getToken(): Promise<string> {
    const user = this.serviceAuth.utilisateurCourant();
    if (user) {
      return await user.getIdToken();
    }
    return '';
  }
}