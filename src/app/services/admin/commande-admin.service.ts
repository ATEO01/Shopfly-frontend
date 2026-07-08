import { Injectable, inject } from '@angular/core';
import { ServiceAuthentification } from '../auth.service';
import { ConfigService } from '../config.service';

export interface CommandeItem {
  id: number;
  produitNom: string;
  prix: number;
  quantite: number;
  sousTotal: number;
}

export interface Commande {
  id: number;
  utilisateurId: number;
  utilisateurNom: string;
  utilisateurEmail: string;
  montantTotal: number;
  statut: string;
  modePaiement: string;
  dateCommande: string;
  adresseLivraison: string;
  items: CommandeItem[];
}

export interface UpdateStatutRequest {
  statut: string;
}

@Injectable({ providedIn: 'root' })
export class ServiceCommandeAdmin {
  private ConfigService = inject(ConfigService);
  private apiUrl = `${this.ConfigService.getAdminUrl()}/commandes`;
  private serviceAuth = inject(ServiceAuthentification);

  private async getToken(): Promise<string> {
    const user = this.serviceAuth.utilisateurCourant();
    return user ? await user.getIdToken() : '';
  }

  async getCommandes(): Promise<Commande[]> {
    const token = await this.getToken();
    const reponse = await fetch(this.apiUrl, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return reponse.json();
  }

  async updateStatut(commandeId: number, statut: string): Promise<any> {
    const token = await this.getToken();
    const reponse = await fetch(`${this.apiUrl}/${commandeId}/statut`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ statut })
    });
    return reponse.json();
  }
}