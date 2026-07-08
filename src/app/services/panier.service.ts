import { Injectable, inject, Injector } from '@angular/core';
import { ServiceAuthentification } from './auth.service';
import { ConfigService } from './config.service';

export interface PanierItem {
  id: number;
  produitId: number;
  produitNom: string;
  prix: number;
  quantite: number;
  sousTotal: number;
}

export interface PanierResponse {
  success: boolean;
  items: PanierItem[];
  total: number;
  nombreArticles: number;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ServicePanier {
  private configService = inject(ConfigService);
  private apiUrl = `${this.configService.getClientUrl()}/panier`;
  private injector = inject(Injector);
  private _authService: ServiceAuthentification | null = null;

  private get authService(): ServiceAuthentification {
    if (!this._authService) {
      this._authService = this.injector.get(ServiceAuthentification);
    }
    return this._authService;
  }

  private async getToken(): Promise<string> {
    const user = this.authService.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getPanier(): Promise<PanierResponse> {
    const token = await this.getToken();
    try {
      const reponse = await fetch(this.apiUrl, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await reponse.json();
      return {
        success: data.success !== false,
        items: data.items || [],
        total: data.total || 0,
        nombreArticles: data.nombreArticles || 0
      };
    } catch (error) {
      return { success: false, items: [], total: 0, nombreArticles: 0 };
    }
  }

  async ajouterProduit(produitId: number, quantite: number): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/ajouter`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ produitId, quantite })
    });
    return reponse.json();
  }

  async modifierQuantite(itemId: number, quantite: number): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/item/${itemId}?quantite=${quantite}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async supprimerArticle(itemId: number): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/item/${itemId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }
}